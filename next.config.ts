/** @type {import('next').NextConfig} */

const nextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'prisma'],
  },
  // Tambahan untuk CPanel (optional):
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  // Jika ada issue dengan images
  images: {
    formats: ['image/avif', 'image/webp'],
    unoptimized: process.env.NODE_ENV === 'development', // CPanel butuh unoptimized
  },
};

module.exports = nextConfig;
