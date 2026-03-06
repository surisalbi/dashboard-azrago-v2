// app/api/consultant/rundown/pdf/route.ts

import { NextResponse } from 'next/server';
import { getFullRundown } from '@/lib/rundown-helper';
import {
  generatePdfFromHtml,
  escapeHtml,
  formatDate,
  sanitizeFilename,
} from '@/lib/puppeteer-helper';

export const maxDuration = 60; // Max duration for Vercel Pro (60 seconds)
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rundownId = searchParams.get('id');

    if (!rundownId) {
      return NextResponse.json({ message: 'Rundown ID wajib diisi' }, { status: 400 });
    }

    // Get rundown with all data
    const rundown = await getFullRundown(rundownId);

    if (!rundown) {
      return NextResponse.json({ message: 'Rundown tidak ditemukan' }, { status: 404 });
    }

    if (!rundown.isLocked) {
      return NextResponse.json(
        { message: 'Rundown harus di-lock terlebih dahulu sebelum export PDF' },
        { status: 403 }
      );
    }

    // Generate HTML
    const html = generateRundownHTML(rundown);

    // Generate PDF
    const pdfBuffer = await generatePdfFromHtml(html); // Perubahan: simpan sebagai pdfBuffer

    // Generate filename
    const companyName =
      rundown.inquiry?.lead?.companyName || rundown.inquiry?.companyName || 'client';
    const sanitizedName = sanitizeFilename(companyName);
    const date = new Date().toISOString().split('T')[0];
    const filename = `rundown_${sanitizedName}_${date}.pdf`;

    // Convert Buffer to Uint8Array for NextResponse
    const pdfArray = new Uint8Array(pdfBuffer); // Perubahan: konversi ke Uint8Array

    // Return PDF
    return new NextResponse(pdfArray, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pdfArray.length.toString(), // Perubahan: gunakan pdfArray.length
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

function generateRundownHTML(rundown: any): string {
  const inquiry = rundown.inquiry;
  const lead = inquiry?.lead;

  const categoryIcons: Record<string, string> = {
    FREE_TEXT: '📝',
    HOTEL: '🏨',
    TRANSPORT: '🚌',
    RESTO: '🍽️',
    TOURIST_SPOT: '🗺️',
    ATTRACTION: '🎢',
  };

  return `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rundown - ${escapeHtml(lead?.companyName || 'Client')}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 10pt;
      line-height: 1.5;
      color: #333;
      background: #fff;
    }
    
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 3px solid #2563eb;
    }
    
    .header h1 {
      font-size: 22pt;
      color: #1e40af;
      margin-bottom: 8px;
      font-weight: 700;
    }
    
    .header .subtitle {
      font-size: 11pt;
      color: #64748b;
      font-weight: 600;
    }
    
    .info-section {
      background: #f8fafc;
      padding: 12px;
      border-radius: 6px;
      margin-bottom: 20px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      border: 1px solid #e2e8f0;
    }
    
    .info-item {
      display: flex;
      flex-direction: column;
    }
    
    .info-label {
      font-size: 8pt;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 3px;
      font-weight: 600;
    }
    
    .info-value {
      font-size: 10pt;
      font-weight: 600;
      color: #1e293b;
    }
    
    .day-section {
      margin-bottom: 25px;
      page-break-inside: avoid;
    }
    
    .day-header {
      background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
      color: white;
      padding: 10px 15px;
      border-radius: 6px 6px 0 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .day-number {
      font-size: 13pt;
      font-weight: bold;
    }
    
    .day-date {
      font-size: 9pt;
      opacity: 0.95;
    }
    
    .items-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      border: 1px solid #e2e8f0;
    }
    
    .items-table th {
      background: #f1f5f9;
      padding: 8px;
      text-align: left;
      font-size: 9pt;
      font-weight: 600;
      color: #475569;
      border-bottom: 2px solid #cbd5e1;
    }
    
    .items-table td {
      padding: 10px 8px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
      font-size: 9pt;
    }
    
    .items-table tr:last-child td {
      border-bottom: none;
    }
    
    .items-table tr:nth-child(even) {
      background: #f9fafb;
    }
    
    .time-col {
      width: 70px;
      font-weight: 600;
      color: #0f172a;
    }
    
    .category-col {
      width: 110px;
    }
    
    .category-badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 10px;
      font-size: 8pt;
      font-weight: 600;
      white-space: nowrap;
    }
    
    .cat-hotel { background: #dbeafe; color: #1e40af; border: 1px solid #bfdbfe; }
    .cat-transport { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
    .cat-resto { background: #fed7aa; color: #9a3412; border: 1px solid #fdba74; }
    .cat-touristspot { background: #e9d5ff; color: #6b21a8; border: 1px solid #d8b4fe; }
    .cat-attraction { background: #fce7f3; color: #9f1239; border: 1px solid #fbcfe8; }
    .cat-freetext { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }
    
    .title-col {
      font-weight: 600;
      color: #0f172a;
    }
    
    .notes-col {
      color: #64748b;
      font-size: 8.5pt;
      line-height: 1.4;
    }
    
    .footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 2px solid #e2e8f0;
      text-align: center;
      color: #64748b;
      font-size: 8pt;
    }
    
    .footer p {
      margin-bottom: 5px;
    }
    
    @page {
      margin: 15mm;
      size: A4;
    }
    
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .day-section {
        page-break-inside: avoid;
      }
      
      .items-table tr {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(rundown.title || 'Rundown Perjalanan')}</h1>
    <div class="subtitle">${escapeHtml(lead?.companyName || inquiry?.companyName || 'Client Name')}</div>
  </div>

  <div class="info-section">
    <div class="info-item">
      <div class="info-label">Nama PIC</div>
      <div class="info-value">${escapeHtml(lead?.picName || inquiry?.picName || '-')}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Kontak</div>
      <div class="info-value">${escapeHtml(inquiry?.contact || '-')}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Destinasi</div>
      <div class="info-value">${escapeHtml(inquiry?.destinations || lead?.destination || '-')}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Jumlah Peserta</div>
      <div class="info-value">${inquiry?.pax ? `${inquiry.pax} orang` : '-'}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Durasi</div>
      <div class="info-value">${inquiry?.durationDays ? `${inquiry.durationDays} Hari / ${inquiry.durationNights || 0} Malam` : '-'}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Tanggal Keberangkatan</div>
      <div class="info-value">${formatDate(inquiry?.departureEstimate)}</div>
    </div>
  </div>

  ${rundown.days
    .map(
      (day: any) => `
    <div class="day-section">
      <div class="day-header">
        <div class="day-number">
          ${escapeHtml(day.title || `Hari ${day.dayNumber}`)}
        </div>
        ${day.date ? `<div class="day-date">${formatDate(day.date, true)}</div>` : ''}
      </div>
      
      <table class="items-table">
        <thead>
          <tr>
            <th class="time-col">Waktu</th>
            <th class="category-col">Kategori</th>
            <th class="title-col">Aktivitas</th>
            <th class="notes-col">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          ${
            day.items?.length > 0
              ? day.items
                  .map(
                    (item: any) => `
              <tr>
                <td class="time-col">${escapeHtml(item.time) || '-'}</td>
                <td class="category-col">
                  <span class="category-badge cat-${item.category.toLowerCase().replace('_', '')}">
                    ${categoryIcons[item.category] || ''} ${getCategoryLabel(item.category)}
                  </span>
                </td>
                <td class="title-col">${escapeHtml(item.title)}</td>
                <td class="notes-col">${escapeHtml(item.notes) || '-'}</td>
              </tr>
            `
                  )
                  .join('')
              : '<tr><td colspan="4" style="text-align: center; color: #94a3b8; padding: 20px;">Tidak ada aktivitas</td></tr>'
          }
        </tbody>
      </table>
    </div>
  `
    )
    .join('')}

  <div class="footer">
    <p><strong>Dokumen ini dibuat secara otomatis pada ${formatDate(new Date(), true)}</strong></p>
    <p>© ${new Date().getFullYear()} Travel Management System</p>
  </div>
</body>
</html>
  `;
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    FREE_TEXT: 'Free Text',
    HOTEL: 'Hotel',
    TRANSPORT: 'Transport',
    RESTO: 'Restaurant',
    TOURIST_SPOT: 'Wisata',
    ATTRACTION: 'Atraksi',
  };
  return labels[category] || category;
}
