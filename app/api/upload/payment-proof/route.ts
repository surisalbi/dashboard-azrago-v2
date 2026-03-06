import { NextResponse, NextRequest } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  // Tambahkan tipe NextRequest
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File; // Tambahkan tipe casting
    const inquiryId = formData.get('inquiryId') as string;
    const paymentType = formData.get('paymentType') as string | null;

    if (!file || !inquiryId) {
      return NextResponse.json({ error: 'File dan inquiryId diperlukan' }, { status: 400 });
    }

    // Validasi file
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Format file tidak didukung. Gunakan JPG, PNG, atau PDF' },
        { status: 400 }
      );
    }

    // Validasi ukuran (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.length > maxSize) {
      return NextResponse.json({ error: 'Ukuran file maksimal 5MB' }, { status: 400 });
    }

    // Generate unique filename
    const fileExtension = path.extname(file.name);
    const uniqueFileName = `${uuidv4()}${fileExtension}`;

    // Tentukan folder penyimpanan berdasarkan inquiryId
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'payment-proofs', inquiryId);

    // Buat folder jika belum ada
    const fs = await import('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Path untuk penyimpanan
    const filePath = path.join(uploadDir, uniqueFileName);

    // Simpan file
    await writeFile(filePath, buffer);

    // Generate URL yang dapat diakses
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const fileUrl = `${baseUrl}/uploads/payment-proofs/${inquiryId}/${uniqueFileName}`;
    const relativePath = `/uploads/payment-proofs/${inquiryId}/${uniqueFileName}`;

    console.log('✅ File berhasil diupload:', {
      originalName: file.name,
      savedAs: uniqueFileName,
      path: relativePath,
      url: fileUrl,
      size: buffer.length,
      type: file.type,
      inquiryId,
    });

    // Jika ada paymentId (untuk edit), update payment di database
    const paymentId = formData.get('paymentId') as string | null;
    if (paymentId) {
      await prisma.payment.update({
        where: { id: paymentId },
        data: {
          proofUrl: fileUrl,
          status: 'UPLOADED',
          updatedAt: new Date(),
        },
      });
      console.log('📝 Payment updated in database:', paymentId);
    }

    return NextResponse.json({
      success: true,
      message: 'File berhasil diupload',
      fileName: uniqueFileName,
      originalName: file.name,
      url: fileUrl, // URL lengkap untuk disimpan di proofUrl
      path: relativePath, // Path relatif
      fileType: file.type,
      fileSize: buffer.length,
      inquiryId,
      paymentType,
      paymentId,
    });
  } catch (error) {
    console.error('❌ Error uploading file:', error);
    return NextResponse.json(
      {
        error: 'Gagal mengupload file',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// GET untuk melihat file
export async function GET(request: NextRequest) {
  // Tambahkan tipe NextRequest
  const { searchParams } = new URL(request.url);
  const filePath = searchParams.get('path');

  if (!filePath) {
    return NextResponse.json({ error: 'Path diperlukan' }, { status: 400 });
  }

  try {
    const fs = await import('fs');
    const path = await import('path');

    const fullPath = path.join(process.cwd(), 'public', filePath);

    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(fullPath);
    const stats = fs.statSync(fullPath);

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': getContentType(fullPath),
        'Content-Length': stats.size.toString(),
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Gagal membaca file',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

function getContentType(filePath: string): string {
  // Tambahkan tipe parameter
  const ext = path.extname(filePath).toLowerCase();
  const types: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.pdf': 'application/pdf',
  };
  return types[ext] || 'application/octet-stream';
}
