// app/api/sales/commission/export-pdf/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import {
  generatePdfFromHtml,
  escapeHtml,
  formatDate,
  sanitizeFilename,
} from '@/lib/puppeteer-helper';

interface CommissionItem {
  id: string;
  companyName: string | null;
  picName: string;
  createdAt: Date;
  pax: number | null;
  commissionRate: number;
  commissionAmount: number;
  commissionStatus: string;
  paidAt: Date | null;
  totalTransaction: number;
  profit: number;
}

/**
 * POST /api/sales/commission/export-pdf
 * Generate PDF report of commission data for authenticated sales user
 *
 * Request Body:
 * - status: Filter by commission status (PAID, PENDING, WAITING, all)
 * - period: Filter by period (month, quarter, year, all)
 * - searchTerm: Search term for filtering
 */
export async function POST(req: Request) {
  try {
    // Get authenticated session
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized - Please login first' }, { status: 401 });
    }

    const salesId = Number(session.user.id);
    const userRole = session.user.role;
    const salesName = session?.user?.fullname || 'Sales';

    // Check if user is sales or admin
    if (userRole !== 'sales' && userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Only sales can export commission data' },
        { status: 403 }
      );
    }

    // Parse request body for filters
    const body = await req.json();
    const { status, period, searchTerm } = body;

    // Build where clause for database query
    const whereClause: any = {
      salesId,
      statusInquiry: 'DEAL',
    };

    // Add date filter based on period
    if (period && period !== 'all') {
      const now = new Date();
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      const startOfQuarter = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      switch (period) {
        case 'year':
          whereClause.createdAt = { gte: startOfYear };
          break;
        case 'quarter':
          whereClause.createdAt = { gte: startOfQuarter };
          break;
        case 'month':
          whereClause.createdAt = { gte: startOfMonth };
          break;
      }
    }

    // Fetch inquiries with related data
    const inquiries = await prisma.inquiry.findMany({
      where: whereClause,
      include: {
        costing: true,
        financeReport: true,
        paymentStatus: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Transform and calculate commission for each inquiry
    let commissionData: CommissionItem[] = inquiries.map((inquiry: any) => {
      const commissionRate = 5; // Default 5% commission rate
      const profit = inquiry.financeReport?.profit || 0;
      const commissionAmount = (profit * commissionRate) / 100;

      // Determine commission status based on payment status
      let commissionStatus = 'WAITING';
      let paidAt: Date | null = null;

      if (inquiry.paymentStatus) {
        if (inquiry.paymentStatus.fullyPaid) {
          commissionStatus = 'PAID';
          paidAt = inquiry.paymentStatus.updatedAt;
        } else if (inquiry.paymentStatus.dpPaid) {
          commissionStatus = 'PENDING';
        }
      }

      return {
        id: inquiry.id,
        companyName: inquiry.companyName,
        picName: inquiry.picName,
        createdAt: inquiry.createdAt,
        pax: inquiry.pax,
        commissionRate,
        commissionAmount,
        commissionStatus,
        paidAt,
        totalTransaction: inquiry.costing?.total || 0,
        profit: inquiry.financeReport?.profit || 0,
      };
    });

    // Apply status filter
    if (status && status !== 'all') {
      commissionData = commissionData.filter((item) => item.commissionStatus === status);
    }

    // Apply search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      commissionData = commissionData.filter(
        (item) =>
          item.id.toLowerCase().includes(search) ||
          (item.companyName || '').toLowerCase().includes(search) ||
          item.picName.toLowerCase().includes(search)
      );
    }

    // Calculate summary totals
    const totalCommission = commissionData.reduce((sum, item) => sum + item.commissionAmount, 0);
    const paidCommission = commissionData
      .filter((item) => item.commissionStatus === 'PAID')
      .reduce((sum, item) => sum + item.commissionAmount, 0);
    const pendingCommission = commissionData
      .filter((item) => item.commissionStatus === 'PENDING')
      .reduce((sum, item) => sum + item.commissionAmount, 0);
    const waitingCommission = commissionData
      .filter((item) => item.commissionStatus === 'WAITING')
      .reduce((sum, item) => sum + item.commissionAmount, 0);

    // Format currency helper
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
      }).format(amount);
    };

    // Get period label
    const getPeriodLabel = () => {
      if (!period || period === 'all') return 'Semua Periode';
      if (period === 'month') return 'Bulan Ini';
      if (period === 'quarter') return 'Kuartal Ini';
      if (period === 'year') return 'Tahun Ini';
      return 'Semua Periode';
    };

    // Get status label
    const getStatusLabel = (statusValue: string) => {
      const labels: Record<string, string> = {
        PAID: 'Dibayar',
        PENDING: 'Menunggu Pelunasan',
        WAITING: 'Menunggu DP',
      };
      return labels[statusValue] || statusValue;
    };

    // Generate HTML for PDF
    const html = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Laporan Komisi Sales</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          font-size: 10px;
          line-height: 1.5;
          color: #1f2937;
          padding: 20px;
          background-color: #ffffff;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 20px;
        }
        
        .header h1 {
          font-size: 22px;
          color: #1e40af;
          margin-bottom: 8px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }
        
        .header .subtitle {
          font-size: 11px;
          color: #6b7280;
          margin-top: 5px;
        }
        
        .info-section {
          background-color: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 25px;
        }
        
        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }
        
        .info-item {
          display: flex;
        }
        
        .info-label {
          font-weight: 600;
          color: #374151;
          min-width: 140px;
          flex-shrink: 0;
        }
        
        .info-value {
          color: #1f2937;
          font-weight: 400;
        }
        
        .summary-section {
          margin-bottom: 25px;
        }
        
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }
        
        .summary-card {
          background: linear-gradient(135deg, #f9fafb 0%, #ffffff 100%);
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          padding: 15px;
          text-align: center;
        }
        
        .summary-card.total { border-color: #3b82f6; }
        .summary-card.paid { border-color: #10b981; }
        .summary-card.pending { border-color: #f59e0b; }
        .summary-card.waiting { border-color: #06b6d4; }
        
        .summary-card .label {
          font-size: 9px;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          font-weight: 600;
        }
        
        .summary-card .value {
          font-size: 14px;
          font-weight: 700;
          line-height: 1.2;
        }
        
        .summary-card.total .value { color: #2563eb; }
        .summary-card.paid .value { color: #059669; }
        .summary-card.pending .value { color: #d97706; }
        .summary-card.waiting .value { color: #0891b2; }
        
        .summary-card .count {
          font-size: 8px;
          color: #9ca3af;
          margin-top: 4px;
        }
        
        .table-section {
          margin-top: 20px;
        }
        
        .table-title {
          font-size: 13px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 2px solid #e5e7eb;
        }
        
        table.data-table {
          width: 100%;
          border-collapse: collapse;
          background-color: #ffffff;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        table.data-table thead {
          background: linear-gradient(135deg, #1e40af 0%, #2563eb 100%);
        }
        
        table.data-table th {
          padding: 10px 8px;
          text-align: left;
          font-size: 8.5px;
          font-weight: 700;
          color: #ffffff;
          border: 1px solid #1e40af;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        table.data-table td {
          padding: 9px 8px;
          border: 1px solid #e5e7eb;
          font-size: 9px;
          color: #374151;
        }
        
        table.data-table tbody tr:nth-child(odd) {
          background-color: #f9fafb;
        }
        
        table.data-table tbody tr:nth-child(even) {
          background-color: #ffffff;
        }
        
        table.data-table tbody tr:hover {
          background-color: #f3f4f6;
        }
        
        .text-right {
          text-align: right;
        }
        
        .text-center {
          text-align: center;
        }
        
        .font-semibold {
          font-weight: 600;
        }
        
        .font-bold {
          font-weight: 700;
        }
        
        .status-badge {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 8px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        
        .status-paid {
          background-color: #d1fae5;
          color: #065f46;
          border: 1px solid #10b981;
        }
        
        .status-pending {
          background-color: #fef3c7;
          color: #92400e;
          border: 1px solid #f59e0b;
        }
        
        .status-waiting {
          background-color: #dbeafe;
          color: #1e40af;
          border: 1px solid #3b82f6;
        }
        
        .footer {
          margin-top: 35px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
          text-align: center;
        }
        
        .footer p {
          font-size: 8px;
          color: #9ca3af;
          line-height: 1.6;
        }
        
        .footer .timestamp {
          font-size: 8px;
          color: #6b7280;
          margin-top: 8px;
          font-style: italic;
        }
        
        .no-data {
          text-align: center;
          padding: 50px 20px;
          color: #9ca3af;
          font-style: italic;
          font-size: 11px;
          background-color: #f9fafb;
          border: 2px dashed #d1d5db;
          border-radius: 8px;
          margin: 20px 0;
        }
        
        .no-data-icon {
          font-size: 32px;
          margin-bottom: 10px;
          opacity: 0.5;
        }
      </style>
    </head>
    <body>
      <!-- Header -->
      <div class="header">
        <h1>📊 LAPORAN KOMISI SALES</h1>
        <p class="subtitle">Laporan Komisi Penjualan - Periode ${escapeHtml(getPeriodLabel())}</p>
        <p class="subtitle">Dicetak pada: ${formatDate(new Date(), true)}</p>
      </div>
      
      <!-- Info Section -->
      <div class="info-section">
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Nama Sales:</div>
            <div class="info-value">${escapeHtml(salesName)}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Total Transaksi:</div>
            <div class="info-value">${commissionData.length} transaksi</div>
          </div>
          <div class="info-item">
            <div class="info-label">Periode:</div>
            <div class="info-value">${escapeHtml(getPeriodLabel())}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Filter Status:</div>
            <div class="info-value">${status && status !== 'all' ? escapeHtml(getStatusLabel(status)) : 'Semua Status'}</div>
          </div>
        </div>
      </div>
      
      <!-- Summary Section -->
      <div class="summary-section">
        <div class="summary-grid">
          <div class="summary-card total">
            <div class="label">💰 Total Komisi</div>
            <div class="value">${formatCurrency(totalCommission)}</div>
            <div class="count">${commissionData.length} transaksi</div>
          </div>
          <div class="summary-card paid">
            <div class="label">✅ Sudah Dibayar</div>
            <div class="value">${formatCurrency(paidCommission)}</div>
            <div class="count">${commissionData.filter((i) => i.commissionStatus === 'PAID').length} transaksi</div>
          </div>
          <div class="summary-card pending">
            <div class="label">⏳ Menunggu Pelunasan</div>
            <div class="value">${formatCurrency(pendingCommission)}</div>
            <div class="count">${commissionData.filter((i) => i.commissionStatus === 'PENDING').length} transaksi</div>
          </div>
          <div class="summary-card waiting">
            <div class="label">⏰ Menunggu DP</div>
            <div class="value">${formatCurrency(waitingCommission)}</div>
            <div class="count">${commissionData.filter((i) => i.commissionStatus === 'WAITING').length} transaksi</div>
          </div>
        </div>
      </div>
      
      <!-- Table Section -->
      <div class="table-section">
        <div class="table-title">📋 Detail Transaksi Komisi</div>
        
        ${
          commissionData.length > 0
            ? `
        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 10%;">No. Inquiry</th>
              <th style="width: 16%;">Perusahaan</th>
              <th style="width: 9%;">Tanggal</th>
              <th style="width: 5%;" class="text-center">Pax</th>
              <th style="width: 13%;" class="text-right">Total Transaksi</th>
              <th style="width: 12%;" class="text-right">Profit</th>
              <th style="width: 6%;" class="text-center">Rate</th>
              <th style="width: 13%;" class="text-right">Komisi</th>
              <th style="width: 11%;" class="text-center">Status</th>
              <th style="width: 10%;" class="text-center">Tgl. Bayar</th>
            </tr>
          </thead>
          <tbody>
            ${commissionData
              .map(
                (item, index) => `
              <tr>
                <td class="font-semibold">${escapeHtml(item.id)}</td>
                <td>${escapeHtml(item.companyName || '-')}</td>
                <td>${formatDate(item.createdAt)}</td>
                <td class="text-center font-semibold">${item.pax || 0}</td>
                <td class="text-right">${formatCurrency(item.totalTransaction)}</td>
                <td class="text-right font-semibold" style="color: #059669;">${formatCurrency(item.profit)}</td>
                <td class="text-center font-bold" style="color: #7c3aed;">${item.commissionRate}%</td>
                <td class="text-right font-bold" style="color: #2563eb;">${formatCurrency(item.commissionAmount)}</td>
                <td class="text-center">
                  <span class="status-badge status-${item.commissionStatus.toLowerCase()}">
                    ${escapeHtml(getStatusLabel(item.commissionStatus))}
                  </span>
                </td>
                <td class="text-center">${item.paidAt ? formatDate(item.paidAt) : '-'}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
        `
            : `
        <div class="no-data">
          <div class="no-data-icon">📭</div>
          <strong>Tidak ada data komisi yang ditemukan</strong>
          <p style="margin-top: 8px; font-size: 9px;">Silakan ubah filter atau periode untuk melihat data lainnya</p>
        </div>
        `
        }
      </div>
      
      <!-- Footer -->
      <div class="footer">
        <p><strong>Catatan:</strong> Dokumen ini dibuat secara otomatis oleh sistem dan sah tanpa tanda tangan.</p>
        <p class="timestamp">Dicetak dari sistem pada ${new Date().toLocaleString('id-ID', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}</p>
      </div>
    </body>
    </html>
    `;

    // Generate PDF from HTML using Puppeteer
    const pdfBuffer = await generatePdfFromHtml(html);

    // Convert Buffer to Uint8Array for NextResponse
    const pdfArray = new Uint8Array(pdfBuffer); // Perubahan di sini

    // Create safe filename
    const filename = sanitizeFilename(
      `laporan-komisi-${salesName}-${new Date().toISOString().split('T')[0]}`
    );

    // Return PDF as download
    return new NextResponse(pdfArray, {
      // Perubahan di sini: gunakan pdfArray
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}.pdf"`,
        'Content-Length': pdfArray.length.toString(), // Perubahan di sini: gunakan pdfArray.length
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (err: any) {
    console.error('Export PDF error:', err);
    return NextResponse.json(
      {
        error: 'Failed to generate PDF report',
        details: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      },
      { status: 500 }
    );
  }
}
