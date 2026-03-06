// lib/puppeteer-helper.ts

import type { Browser } from 'puppeteer';
import type { LaunchOptions } from 'puppeteer-core';

/**
 * Interface untuk Chromium dari @sparticuz/chromium
 */
interface SpartacusChromium {
  args: string[];
  executablePath: (() => Promise<string>) | string;
  headless: boolean | string;
  defaultViewport?: {
    width: number;
    height: number;
  };
}

/**
 * Get Puppeteer browser instance based on environment
 * Development: Uses full puppeteer
 * Production: Uses puppeteer-core with chromium
 */
export async function getBrowser(): Promise<Browser> {
  const isDevelopment = process.env.NODE_ENV === 'development';

  if (isDevelopment) {
    // Development: use full puppeteer
    const puppeteer = await import('puppeteer');

    return await puppeteer.default.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
      ],
    });
  } else {
    // Production: use puppeteer-core with chromium for serverless
    try {
      const puppeteerCore = await import('puppeteer-core');
      const chromium = await import('@sparticuz/chromium');

      const chromiumConfig = chromium.default as any; // Type assertion

      // Buat konfigurasi launch options
      const launchOptions: LaunchOptions = {
        args: chromiumConfig.args,
        executablePath:
          typeof chromiumConfig.executablePath === 'function'
            ? await chromiumConfig.executablePath()
            : chromiumConfig.executablePath,
        headless: chromiumConfig.headless === 'shell' ? 'shell' : chromiumConfig.headless === true,
      };

      // Tambahkan defaultViewport hanya jika ada
      if (chromiumConfig.defaultViewport) {
        launchOptions.defaultViewport = chromiumConfig.defaultViewport;
      }

      return await puppeteerCore.default.launch({
        args: chromiumConfig.args,
        defaultViewport: chromiumConfig.defaultViewport, // Ini sekarang akan bekerja
        executablePath: await chromiumConfig.executablePath(),
        headless: chromiumConfig.headless,
      });
    } catch (error) {
      console.error('Chromium not available, falling back to puppeteer', error);

      // Fallback to regular puppeteer if chromium is not available
      const puppeteer = await import('puppeteer');
      return await puppeteer.default.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      });
    }
  }
}

/**
 * PDF generation options
 */
export const PDF_OPTIONS = {
  format: 'A4' as const,
  printBackground: true,
  margin: {
    top: '15mm',
    right: '15mm',
    bottom: '15mm',
    left: '15mm',
  },
  displayHeaderFooter: true,
  headerTemplate: '<div></div>',
  footerTemplate: `
    <div style="font-size: 9px; text-align: center; width: 100%; color: #666; padding: 5px;">
      <span class="pageNumber"></span> / <span class="totalPages"></span>
    </div>
  `,
  timeout: 30000, // 30 seconds
};

/**
 * Generate PDF from HTML
 */
export async function generatePdfFromHtml(html: string): Promise<Buffer> {
  let browser: Browser | null = null;

  try {
    browser = await getBrowser();
    const page = await browser.newPage();

    // Set content and wait for it to load
    await page.setContent(html, {
      waitUntil: 'networkidle0',
      timeout: 30000,
    });

    // Generate PDF
    const pdf = await page.pdf(PDF_OPTIONS);

    return Buffer.from(pdf);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Escape HTML to prevent XSS
 */
export function escapeHtml(text: string | null | undefined): string {
  if (!text) return '';

  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };

  return String(text).replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Format date for Indonesian locale
 */
export function formatDate(date: Date | string | null | undefined, includeDay = false): string {
  if (!date) return '-';

  const d = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(d.getTime())) return '-';

  if (includeDay) {
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Sanitize filename for safe downloads
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-z0-9]/gi, '_')
    .toLowerCase()
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

/**
 * Format currency for Indonesian Rupiah
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Get payment type label
 */
export function getPaymentTypeLabel(type: string): string {
  const types: Record<string, string> = {
    DP: 'Down Payment',
    TERMIN: 'Pembayaran Termin',
    PELUNASAN: 'Pelunasan',
  };
  return types[type] || type;
}

/**
 * Get status label
 */
export function getStatusLabel(status: string): string {
  const statuses: Record<string, string> = {
    PENDING: 'Menunggu',
    UPLOADED: 'Bukti Dikirim',
    VERIFIED: 'Terverifikasi',
    REJECTED: 'Ditolak',
    CANCELLED: 'Dibatalkan',
  };
  return statuses[status] || status;
}
