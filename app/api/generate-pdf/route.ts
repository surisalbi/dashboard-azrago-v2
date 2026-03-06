// app/api/generate-pdf/route.ts
import { NextRequest, NextResponse } from 'next/server';
import {
  generatePdfFromHtml,
  formatDate,
  escapeHtml,
  formatCurrency,
  getPaymentTypeLabel,
  getStatusLabel,
} from '@/lib/puppeteer-helper';

export async function POST(request: NextRequest) {
  try {
    const { type, data } = await request.json();

    if (!type || !data) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    let html = '';

    if (type === 'payments') {
      html = generatePaymentHistoryHTML(data);
    } else if (type === 'invoice') {
      html = generateInvoiceDetailsHTML(data);
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    // Generate PDF
    console.log('📄 Generating PDF...');
    const pdfBuffer = await generatePdfFromHtml(html);

    // Convert Buffer to Uint8Array for NextResponse
    const pdfArray = new Uint8Array(pdfBuffer); // Perubahan di sini

    // Return PDF
    return new NextResponse(pdfArray, {
      // Perubahan di sini: gunakan pdfArray
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${type}_${data.inquiryId || 'invoice'}_${new Date().toISOString().split('T')[0]}.pdf"`,
        'Content-Length': pdfArray.length.toString(), // Perubahan di sini: gunakan pdfArray.length
      },
    });
  } catch (error: any) {
    console.error('[GENERATE PDF ERROR]', error);

    return NextResponse.json(
      {
        error: 'Failed to generate PDF',
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

// Fungsi generatePaymentHistoryHTML dan generateInvoiceDetailsHTML tetap sama...
function generatePaymentHistoryHTML(data: any): string {
  const { inquiryId, payments, summary, timestamp } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Riwayat Pembayaran - ${inquiryId}</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          margin: 0;
          padding: 20px;
          background: #fff;
        }
        .container {
          max-width: 210mm;
          margin: 0 auto;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 3px solid #2563eb;
        }
        .header h1 {
          color: #2563eb;
          margin: 0 0 5px 0;
          font-size: 24px;
        }
        .header p {
          color: #666;
          margin: 0;
          font-size: 14px;
        }
        .summary-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-bottom: 30px;
        }
        .summary-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 15px;
          text-align: center;
        }
        .summary-card h3 {
          font-size: 12px;
          color: #64748b;
          margin: 0 0 8px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .summary-card .amount {
          font-size: 20px;
          font-weight: bold;
          margin: 0;
        }
        .total-amount { color: #2563eb; }
        .paid-amount { color: #059669; }
        .outstanding-amount { color: #f59e0b; }
        .progress-bar {
          height: 8px;
          background: #e2e8f0;
          border-radius: 4px;
          margin: 20px 0;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(to right, #10b981, #059669);
          border-radius: 4px;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
          font-size: 12px;
        }
        .table th {
          background: #f1f5f9;
          padding: 12px;
          text-align: left;
          font-weight: 600;
          color: #475569;
          border-bottom: 2px solid #e2e8f0;
        }
        .table td {
          padding: 12px;
          border-bottom: 1px solid #e2e8f0;
        }
        .status-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
        }
        .status-pending { background: #f1f5f9; color: #64748b; }
        .status-uploaded { background: #dbeafe; color: #1e40af; }
        .status-verified { background: #d1fae5; color: #065f46; }
        .status-rejected { background: #fee2e2; color: #991b1b; }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
          text-align: center;
          color: #64748b;
          font-size: 11px;
        }
        .print-date {
          margin-top: 5px;
          font-style: italic;
        }
        @media print {
          body { padding: 0; }
          .summary-cards { break-inside: avoid; }
          .table { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>RIWAYAT PEMBAYARAN</h1>
          <p>Inquiry ID: ${escapeHtml(inquiryId)}</p>
          <p>Tanggal Cetak: ${formatDate(new Date())}</p>
        </div>
        
        <div class="summary-cards">
          <div class="summary-card">
            <h3>Total Invoice</h3>
            <p class="amount total-amount">${formatCurrency(summary.grandTotal)}</p>
          </div>
          <div class="summary-card">
            <h3>Terbayar</h3>
            <p class="amount paid-amount">${formatCurrency(summary.totalPaid)}</p>
          </div>
          <div class="summary-card">
            <h3>Sisa Pembayaran</h3>
            <p class="amount outstanding-amount">${formatCurrency(summary.outstanding)}</p>
          </div>
        </div>
        
        <div>
          <h3>Progress Pembayaran: ${summary.grandTotal > 0 ? ((summary.totalPaid / summary.grandTotal) * 100).toFixed(1) : 0}%</h3>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${summary.grandTotal > 0 ? Math.min((summary.totalPaid / summary.grandTotal) * 100, 100) : 0}%"></div>
          </div>
        </div>
        
        <h3>Daftar Pembayaran</h3>
        <table class="table">
          <thead>
            <tr>
              <th>No</th>
              <th>Judul</th>
              <th>Jenis</th>
              <th>Tanggal</th>
              <th>Bank</th>
              <th>Jumlah</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              payments && payments.length > 0
                ? payments
                    .map(
                      (payment: any, index: number) => `
              <tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(payment.title || payment.paymentType)}</td>
                <td>${getPaymentTypeLabel(payment.paymentType)}</td>
                <td>${formatDate(payment.date)}</td>
                <td>${escapeHtml(payment.bankName || '-')}</td>
                <td>${formatCurrency(payment.amount || 0)}</td>
                <td>
                  <span class="status-badge status-${(payment.status || '').toLowerCase()}">
                    ${getStatusLabel(payment.status || 'PENDING')}
                  </span>
                </td>
              </tr>
            `
                    )
                    .join('')
                : '<tr><td colspan="7" style="text-align: center;">Tidak ada data pembayaran</td></tr>'
            }
          </tbody>
          <tfoot>
            <tr>
              <td colspan="5" style="text-align: right; font-weight: bold;">Total Terbayar:</td>
              <td colspan="2" style="font-weight: bold;">${formatCurrency(summary.totalPaid || 0)}</td>
            </tr>
          </tfoot>
        </table>
        
        <div class="footer">
          <p>PT Azra Wisata Indonesia • www.azrawisata.com • info@azrawisata.com</p>
          <p class="print-date">Dokumen ini dicetak pada: ${formatDate(new Date())} ${new Date().toLocaleTimeString('id-ID')}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function generateInvoiceDetailsHTML(data: any): string {
  const { inquiryId, costingData, summary, invoiceInfo, payments } = data;

  // Hitung subtotal TANPA service fee dan TANPA PPN
  const subtotal = summary.packageTotal + summary.additionalItemsTotal;
  const grandTotal = subtotal; // Sama dengan subtotal karena tidak ada pajak

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invoice ${invoiceInfo?.invoiceNo || inquiryId}</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          margin: 0;
          padding: 20px;
          background: #fff;
        }
        .container {
          max-width: 210mm;
          margin: 0 auto;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 3px solid #2563eb;
        }
        .company-info {
          flex: 1;
        }
        .company-info h1 {
          color: #2563eb;
          margin: 0 0 5px 0;
          font-size: 24px;
        }
        .company-info p {
          color: #666;
          margin: 0 0 3px 0;
          font-size: 12px;
        }
        .invoice-info {
          text-align: right;
        }
        .invoice-info h2 {
          margin: 0 0 10px 0;
          color: #475569;
          font-size: 18px;
        }
        .invoice-details {
          background: #f8fafc;
          padding: 15px;
          border-radius: 8px;
          margin: 20px 0;
          font-size: 12px;
        }
        .invoice-details p {
          margin: 5px 0;
        }
        .client-info {
          background: #f0f9ff;
          padding: 15px;
          border-radius: 8px;
          margin: 20px 0;
          border-left: 4px solid #2563eb;
        }
        .client-info h3 {
          margin: 0 0 10px 0;
          color: #1e40af;
          font-size: 16px;
        }
        .client-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        .client-item {
          margin: 5px 0;
        }
        .client-label {
          font-weight: 600;
          color: #475569;
          font-size: 12px;
        }
        .client-value {
          color: #1e293b;
          font-size: 13px;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
          font-size: 11px;
        }
        .table th {
          background: #f1f5f9;
          padding: 10px;
          text-align: left;
          font-weight: 600;
          color: #475569;
          border-bottom: 2px solid #e2e8f0;
        }
        .table td {
          padding: 10px;
          border-bottom: 1px solid #e2e8f0;
        }
        .category-header {
          background: #e0f2fe !important;
          font-weight: bold;
          color: #0369a1;
        }
        .text-right {
          text-align: right;
        }
        .text-center {
          text-align: center;
        }
        .summary {
          margin-top: 30px;
          width: 100%;
          max-width: 300px;
          margin-left: auto;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #e2e8f0;
        }
        .summary-row.total {
          border-top: 2px solid #cbd5e1;
          border-bottom: none;
          font-weight: bold;
          color: #2563eb;
          font-size: 14px;
          margin-top: 10px;
          padding-top: 15px;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
          font-size: 11px;
          color: #64748b;
        }
        .notes {
          background: #fef3c7;
          padding: 15px;
          border-radius: 6px;
          margin-top: 20px;
          border-left: 4px solid #f59e0b;
        }
        .notes h4 {
          margin: 0 0 8px 0;
          color: #92400e;
        }
        .notes p {
          margin: 0;
          font-size: 11px;
        }
        .payment-info {
          background: #d1fae5;
          padding: 15px;
          border-radius: 6px;
          margin-top: 20px;
          border-left: 4px solid #10b981;
        }
        .payment-info h4 {
          margin: 0 0 8px 0;
          color: #065f46;
        }
        .payment-history {
          margin-top: 30px;
        }
        .payment-history h3 {
          color: #475569;
          margin-bottom: 15px;
          font-size: 16px;
        }
        .status-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
        }
        .status-terbayar { 
          background: #d1fae5; 
          color: #065f46; 
          border: 1px solid #a7f3d0;
        }
        .status-gagal { 
          background: #fee2e2; 
          color: #991b1b; 
          border: 1px solid #fecaca;
        }
        @media print {
          body { padding: 0; }
          .summary { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="company-info">
            <h1>PT AZRA WISATA INDONESIA</h1>
            <p>Jl. Sudirman No. 123, Jakarta Selatan 12190</p>
            <p>Telp: +62 21 1234 5678 • Email: finance@azrawisata.com</p>
            <p>Website: www.azrawisata.com</p>
          </div>
          <div class="invoice-info">
            <h2>INVOICE</h2>
            <div class="invoice-details">
              <p><strong>No. Invoice:</strong> ${escapeHtml(invoiceInfo?.invoiceNo || inquiryId)}</p>
              <p><strong>Tanggal Invoice:</strong> ${formatDate(invoiceInfo?.invoiceDate)}</p>
              <p><strong>Jatuh Tempo:</strong> ${formatDate(invoiceInfo?.dueDate)}</p>
              <p><strong>Status:</strong> ${invoiceInfo?.paymentStatus === 'PAID' ? 'LUNAS' : 'BELUM LUNAS'}</p>
            </div>
          </div>
        </div>
        
        <div class="client-info">
          <h3>Kepada:</h3>
          <div class="client-details">
            <div class="client-item">
              <div class="client-label">Perusahaan</div>
              <div class="client-value">${escapeHtml(invoiceInfo?.clientCompany || '-')}</div>
            </div>
            <div class="client-item">
              <div class="client-label">PIC</div>
              <div class="client-value">${escapeHtml(invoiceInfo?.clientPIC || '-')}</div>
            </div>
            <div class="client-item">
              <div class="client-label">Paket Tour</div>
              <div class="client-value">${escapeHtml(invoiceInfo?.packageName || '-')}</div>
            </div>
            <div class="client-item">
              <div class="client-label">Destinasi</div>
              <div class="client-value">${escapeHtml(invoiceInfo?.destination || '-')}</div>
            </div>
            <div class="client-item">
              <div class="client-label">Tanggal Keberangkatan</div>
              <div class="client-value">${formatDate(invoiceInfo?.departureDate)}</div>
            </div>
            <div class="client-item">
              <div class="client-label">Jumlah Peserta</div>
              <div class="client-value">${invoiceInfo?.estimatedParticipants || 0} Pax</div>
            </div>
          </div>
        </div>
        
        <h3>Rincian Biaya</h3>
        <table class="table">
          <thead>
            <tr>
              <th width="40%">Deskripsi</th>
              <th width="15%" class="text-center">Qty</th>
              <th width="20%" class="text-right">Harga Satuan</th>
              <th width="25%" class="text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <!-- Paket Wisata -->
            <tr class="category-header">
              <td colspan="4">PAKET WISATA</td>
            </tr>
            <tr>
              <td>Paket Wisata (per peserta)<br><small>Termasuk transportasi, akomodasi, makan, dan tiket masuk</small></td>
              <td class="text-center">${invoiceInfo?.estimatedParticipants || 0} orang</td>
              <td class="text-right">${formatCurrency(costingData?.packagePrice || 0)}</td>
              <td class="text-right">${formatCurrency(summary.packageTotal || 0)}</td>
            </tr>
            
            <!-- Item Tambahan -->
            ${
              costingData?.items && costingData.items.length > 0
                ? `
            <tr class="category-header">
              <td colspan="4">ITEM TAMBAHAN</td>
            </tr>
            ${costingData.items
              .map(
                (item: any, index: number) => `
            <tr>
              <td>${escapeHtml(item.name)}<br><small>${escapeHtml(item.description || '')}</small></td>
              <td class="text-center">${item.quantity || 1} ${item.unit || 'unit'}</td>
              <td class="text-right">${formatCurrency(item.price || 0)}</td>
              <td class="text-right">${formatCurrency(item.subtotal || 0)}</td>
            </tr>
            `
              )
              .join('')}
            `
                : ''
            }
          </tbody>
        </table>
        
        <div class="summary">
          <div class="summary-row total">
            <span>TOTAL HARGA JUAL</span>
            <span>${formatCurrency(grandTotal)}</span>
          </div>
        </div>
        
        <!-- Riwayat Pembayaran -->
        <div class="payment-history">
          <h3>Riwayat Pembayaran</h3>
          ${
            payments && payments.length > 0
              ? `
          <table class="table">
            <thead>
              <tr>
                <th width="15%">Tanggal</th>
                <th width="30%">Deskripsi</th>
                <th width="15%" class="text-center">Metode</th>
                <th width="20%" class="text-right">Jumlah</th>
                <th width="20%" class="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              ${payments
                .map(
                  (payment: any, index: number) => `
              <tr>
                <td>${formatDate(payment.date)}</td>
                <td>${escapeHtml(payment.title || payment.desc || 'Pembayaran')}</td>
                <td class="text-center">${escapeHtml(payment.method || 'Transfer')}</td>
                <td class="text-right">${formatCurrency(payment.amount || 0)}</td>
                <td class="text-center">
                  <span class="status-badge status-${payment.paymentStatus?.toLowerCase() || 'gagal'}">
                    ${payment.paymentStatus || 'GAGAL'}
                  </span>
                </td>
              </tr>
              `
                )
                .join('')}
              <tr style="font-weight: bold; background: #f8fafc;">
                <td colspan="3" class="text-right">Total Dibayar:</td>
                <td class="text-right">${formatCurrency(summary.totalPaid || 0)}</td>
                <td></td>
              </tr>
              <tr style="font-weight: bold; background: ${summary.outstanding > 0 ? '#fef3c7' : '#d1fae5'};">
                <td colspan="3" class="text-right">Sisa Pembayaran:</td>
                <td class="text-right">${formatCurrency(summary.outstanding || 0)}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
          `
              : `
          <div style="text-align: center; padding: 20px; background: #f8fafc; border-radius: 8px;">
            <p style="color: #64748b; margin: 0;">Belum ada riwayat pembayaran</p>
          </div>
          `
          }
        </div>
        
        <div class="payment-info">
          <h4>Ringkasan Pembayaran:</h4>
          <p>• Total Harga Jual: ${formatCurrency(summary.grandTotal || 0)}</p>
          <p>• Total Telah Dibayar: ${formatCurrency(summary.totalPaid || 0)}</p>
          <p>• Sisa Pembayaran: ${formatCurrency(summary.outstanding || 0)}</p>
          <p>• Status Invoice: ${summary.outstanding > 0 ? 'BELUM LUNAS' : 'LUNAS'}</p>
        </div>
        
        <div class="notes">
          <h4>Ketentuan Pembayaran:</h4>
          <p>1. DP 50% dibayarkan saat konfirmasi booking</p>
          <p>2. Termin 40% dibayarkan 7 hari sebelum keberangkatan</p>
          <p>3. Pelunasan 10% dibayarkan 3 hari sebelum keberangkatan</p>
          <p>4. Pembayaran ke Bank Mandiri No. Rek: 1234567890 a.n PT Azra Wisata Indonesia</p>
          <p>5. Mohon konfirmasi setelah melakukan transfer</p>
        </div>
        
        <div class="footer">
          <p><strong>Catatan:</strong> Invoice ini sah dan dapat digunakan sebagai bukti transaksi.</p>
          <p>Dicetak pada: ${formatDate(new Date())} ${new Date().toLocaleTimeString('id-ID')}</p>
          <p>© ${new Date().getFullYear()} PT Azra Wisata Indonesia. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
