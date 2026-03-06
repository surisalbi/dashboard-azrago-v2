import { prisma } from '../lib/prisma';

async function main() {
  try {
    console.log('Connecting to database...');
    const userCount = await prisma.user.count();
    console.log(`User count: ${userCount}`);

    const inquiryCount = await prisma.inquiry.count();
    console.log(`Inquiry count: ${inquiryCount}`);

    const ownerData = await prisma.user.findMany({
      where: { role: 'OWNER' }, // Assuming 'OWNER' role exists based on context
    });
    console.log(`Owners found: ${ownerData.length}`);
  } catch (e) {
    console.error('Error connecting to database:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
