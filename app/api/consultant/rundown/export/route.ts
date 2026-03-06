// app/api/consultant/rundown/export/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generatePdfFromHtml, escapeHtml, formatDate } from '@/lib/puppeteer-helper';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { rundownIds } = await req.json();

    if (!rundownIds || !Array.isArray(rundownIds) || rundownIds.length === 0) {
      return NextResponse.json(
        { message: 'rundownIds diperlukan dan harus berupa array' },
        { status: 400 }
      );
    }

    // Fetch data rundown dari database
    const rundowns = await prisma.rundown.findMany({
      where: {
        id: { in: rundownIds },
      },
      include: {
        inquiry: {
          include: {
            lead: true,
          },
        },
        days: {
          orderBy: { dayNumber: 'asc' },
          include: {
            items: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (rundowns.length === 0) {
      return NextResponse.json({ message: 'Tidak ada rundown ditemukan' }, { status: 404 });
    }

    // Generate HTML content
    const htmlContent = generateRekapRundownHTML(rundowns); // Perubahan di sini: simpan hasilnya

    // Generate PDF
    const pdfBuffer = await generatePdfFromHtml(htmlContent); // Perubahan di sini: gunakan htmlContent

    // Generate filename
    const date = new Date().toISOString().split('T')[0];
    const filename = `rekap_rundown_${date}.pdf`;

    // Convert Buffer to Uint8Array for NextResponse
    const pdfArray = new Uint8Array(pdfBuffer);

    // Return PDF
    return new NextResponse(pdfArray, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pdfArray.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    console.error('[PDF_EXPORT_ERROR]', error);

    return NextResponse.json(
      {
        message: 'Gagal membuat PDF',
        error: error instanceof Error ? error.message : 'Unknown error',
        details: process.env.NODE_ENV === 'development' ? error : undefined,
      },
      { status: 500 }
    );
  }
}

// Fungsi generateRekapRundownHTML tetap sama seperti sebelumnya...
function generateRekapRundownHTML(rundowns: any[]): string {
  // Definisikan tipe untuk status yang valid
  type StatusType = 'DEAL' | 'HOLD' | 'LOSS' | 'EXPIRED';

  const statusConfig: Record<
    StatusType,
    { label: string; color: string; bg: string; icon: string }
  > = {
    DEAL: { label: 'DEAL', color: '#10b981', bg: '#d1fae5', icon: '✓' },
    HOLD: { label: 'HOLD', color: '#f59e0b', bg: '#fef3c7', icon: '⏸' },
    LOSS: { label: 'LOSS', color: '#ef4444', bg: '#fee2e2', icon: '✕' },
    EXPIRED: { label: 'EXPIRED', color: '#6b7280', bg: '#f3f4f6', icon: '⌛' },
  };

  // Fungsi helper untuk mendapatkan status yang aman
  const getSafeStatus = (status: string): StatusType => {
    const validStatuses: StatusType[] = ['DEAL', 'HOLD', 'LOSS', 'EXPIRED'];
    return validStatuses.includes(status as StatusType) ? (status as StatusType) : 'HOLD';
  };

  const formatDateShort = (dateStr: string | Date) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getTimeDiff = (dateStr: string) => {
    const now = new Date();
    const past = new Date(dateStr);
    const diffMs = now.getTime() - past.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hari ini';
    if (diffDays === 1) return 'Kemarin';
    if (diffDays < 7) return `${diffDays} hari lalu`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu lalu`;
    return `${Math.floor(diffDays / 30)} bulan lalu`;
  };

  // Calculate statistics
  const totalLocked = rundowns.filter((r) => r.isLocked).length;
  const totalEditable = rundowns.filter((r) => !r.isLocked).length;
  const totalDays = rundowns.reduce((sum, r) => sum + (r.days?.length || 0), 0);
  const avgDays = rundowns.length > 0 ? (totalDays / rundowns.length).toFixed(1) : 0;

  // Group by status - gunakan getSafeStatus untuk memastikan tipe yang aman
  const byStatus = {
    DEAL: rundowns.filter((r) => getSafeStatus(r.inquiry?.statusInquiry) === 'DEAL').length,
    HOLD: rundowns.filter((r) => getSafeStatus(r.inquiry?.statusInquiry) === 'HOLD').length,
    LOSS: rundowns.filter((r) => getSafeStatus(r.inquiry?.statusInquiry) === 'LOSS').length,
    EXPIRED: rundowns.filter((r) => getSafeStatus(r.inquiry?.statusInquiry) === 'EXPIRED').length,
  };

  return `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rekap Rundown - ${rundowns.length} Data</title>
  <style>
    /* ... (kode CSS tetap sama) ... */
  </style>
</head>
<body>
  <div class="header">
    <h1>📊 Rekapitulasi Data Rundown</h1>
    <div class="subtitle">Laporan ${rundowns.length} Rundown Perjalanan</div>
    <div class="subtitle">Dicetak pada: ${formatDate(new Date(), true)}</div>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <span class="stat-number">${rundowns.length}</span>
      <span class="stat-label">Total Rundown</span>
    </div>
    <div class="stat-card green">
      <span class="stat-number">${totalLocked}</span>
      <span class="stat-label">Locked</span>
    </div>
    <div class="stat-card amber">
      <span class="stat-number">${totalEditable}</span>
      <span class="stat-label">Editable</span>
    </div>
    <div class="stat-card blue">
      <span class="stat-number">${avgDays}</span>
      <span class="stat-label">Rata-rata Hari</span>
    </div>
  </div>

  <div class="status-breakdown">
    <h3>📈 Breakdown Status Inquiry</h3>
    <div class="status-items">
      <div class="status-item" style="background: #d1fae5; border-color: #10b981; color: #065f46;">
        <span class="count">${byStatus.DEAL}</span>
        <span class="label">✓ Deal</span>
      </div>
      <div class="status-item" style="background: #fef3c7; border-color: #f59e0b; color: #92400e;">
        <span class="count">${byStatus.HOLD}</span>
        <span class="label">⏸ Hold</span>
      </div>
      <div class="status-item" style="background: #fee2e2; border-color: #ef4444; color: #991b1b;">
        <span class="count">${byStatus.LOSS}</span>
        <span class="label">✕ Loss</span>
      </div>
      <div class="status-item" style="background: #f3f4f6; border-color: #6b7280; color: #374151;">
        <span class="count">${byStatus.EXPIRED}</span>
        <span class="label">⌛ Expired</span>
      </div>
    </div>
  </div>

  ${
    rundowns.length === 0
      ? '<div class="no-data">Tidak ada data rundown untuk ditampilkan</div>'
      : `
  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 30px;">#</th>
        <th style="width: 180px;">Client / PIC</th>
        <th style="width: 150px;">Title Rundown</th>
        <th class="center" style="width: 80px;">Status</th>
        <th class="center" style="width: 70px;">Lock</th>
        <th class="center" style="width: 60px;">Hari</th>
        <th style="width: 100px;">Tanggal Dibuat</th>
        <th style="width: 100px;">Terakhir Update</th>
      </tr>
    </thead>
    <tbody>
      ${rundowns
        .map((rundown, index) => {
          const inquiry = rundown.inquiry;
          const lead = inquiry?.lead;
          const status = getSafeStatus(inquiry?.statusInquiry || 'HOLD'); // Gunakan getSafeStatus
          const statusStyle = statusConfig[status]; // Sekarang aman secara tipe

          return `
        <tr>
          <td class="center">${index + 1}</td>
          <td>
            <div class="company-cell">${escapeHtml(lead?.companyName || inquiry?.companyName || 'N/A')}</div>
            <div class="pic-cell">${escapeHtml(lead?.picName || inquiry?.picName || '-')}</div>
          </td>
          <td>
            <div class="title-cell" title="${escapeHtml(rundown.title || '')}">
              ${rundown.title ? escapeHtml(rundown.title) : '<span style="color: #cbd5e1;">-</span>'}
            </div>
          </td>
          <td class="center">
            <span class="status-badge" style="background: ${statusStyle.bg}; color: ${statusStyle.color}; border: 1px solid ${statusStyle.color};">
              ${statusStyle.icon} ${status}
            </span>
          </td>
          <td class="center">
            <span class="lock-badge ${rundown.isLocked ? 'locked' : 'editable'}">
              ${rundown.isLocked ? '🔒 Locked' : '✏️ Edit'}
            </span>
          </td>
          <td class="center">
            <span class="days-badge">
              ⏱️ ${rundown.days?.length || 0}
            </span>
          </td>
          <td>
            <div class="date-cell">${formatDateShort(rundown.createdAt)}</div>
            <div class="time-ago">${getTimeDiff(rundown.createdAt)}</div>
          </td>
          <td>
            <div class="date-cell">${formatDateShort(rundown.updatedAt)}</div>
            <div class="time-ago">${getTimeDiff(rundown.updatedAt)}</div>
          </td>
        </tr>
      `;
        })
        .join('')}
    </tbody>
  </table>
  `
  }

  <div class="footer">
    <p><strong>Rekapitulasi Data Rundown</strong></p>
    <p>Total ${rundowns.length} Rundown • ${totalLocked} Locked • ${totalEditable} Editable • Rata-rata ${avgDays} Hari</p>
    <p>Dokumen ini dibuat secara otomatis oleh sistem</p>
    <p>© ${new Date().getFullYear()} Travel Management System</p>
  </div>
</body>
</html>
  `;
}
