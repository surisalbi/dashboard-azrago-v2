// scripts/setup-chromium.js

const fs = require('fs');
const path = require('path');

console.log('Setting up Chromium for PDF generation...');

const isProduction = process.env.NODE_ENV === 'production';
const isVercel = process.env.VERCEL === '1';

if (isProduction && isVercel) {
  console.log('Production environment detected (Vercel)');
  console.log('Using @sparticuz/chromium for serverless');
} else if (isProduction) {
  console.log('Production environment detected');
  console.log('Warning: Not on Vercel, make sure Chrome/Chromium is available');
} else {
  console.log('Development environment detected');
  console.log('Using local Puppeteer Chrome');
}

// Create lib directory if doesn't exist
const libDir = path.join(process.cwd(), 'lib');
if (!fs.existsSync(libDir)) {
  fs.mkdirSync(libDir, { recursive: true });
  console.log('Created lib directory');
}

console.log('Setup complete!\n');
console.log('Next steps:');
console.log('   1. Run: npm run dev');
console.log('   2. Test PDF generation at: /api/consultant/rundown/pdf?id=YOUR_ID');
console.log('   3. Check the setup guide in the artifacts\n');
