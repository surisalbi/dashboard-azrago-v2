// prisma/seed.js

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedUsers() {
  const users = [
    { username: 'admin', fullname: 'Admin Panel', role: 'admin', password: 'admin123' },
    {
      username: 'consultant1',
      fullname: 'Tour Consultant 1',
      role: 'consultant',
      password: 'consultant123',
    },
    {
      username: 'consultant2',
      fullname: 'Tour Consultant 2',
      role: 'consultant',
      password: 'consultant123',
    },
    { username: 'sales1', fullname: 'Sales Agent 1', role: 'sales', password: 'sales123' },
    { username: 'sales2', fullname: 'Sales Agent 2', role: 'sales', password: 'sales123' },
    { username: 'owner', fullname: 'Business Owner', role: 'owner', password: 'owner123' },
  ];

  for (const user of users) {
    const hashed = await bcrypt.hash(user.password, 10);

    await prisma.user.upsert({
      where: { username: user.username },
      update: {},
      create: {
        ...user,
        password: hashed,
      },
    });
  }

  console.log('✓ Users seeded');
}

async function seedLocations() {
  const locations = [
    { name: 'Jakarta' },
    { name: 'Bandung' },
    { name: 'Yogyakarta' },
    { name: 'Bali' },
    { name: 'Surabaya' },
    { name: 'Lombok' },
    { name: 'Malang' },
    { name: 'Semarang' },
  ];

  for (const location of locations) {
    await prisma.locations.upsert({
      where: { name: location.name },
      update: {},
      create: location,
    });
  }

  console.log('✓ Locations seeded');
}

async function seedHotels() {
  const locations = await prisma.locations.findMany();

  const hotels = [
    {
      name: 'Grand Hyatt Jakarta',
      address: 'Jl. MH Thamrin No. 28-30',
      city: 'Jakarta',
      locationId: locations.find(l => l.name === 'Jakarta')?.id,
      price: 1500000,
      contact: '021-29921234',
    },
    {
      name: 'The Trans Luxury Hotel',
      address: 'Jl. Gatot Subroto No. 289',
      city: 'Bandung',
      locationId: locations.find(l => l.name === 'Bandung')?.id,
      price: 2000000,
      contact: '022-87242222',
    },
    {
      name: 'The Phoenix Hotel Yogyakarta',
      address: 'Jl. Jend. Sudirman No. 9',
      city: 'Yogyakarta',
      locationId: locations.find(l => l.name === 'Yogyakarta')?.id,
      price: 800000,
      contact: '0274-566617',
    },
    {
      name: 'The St. Regis Bali Resort',
      address: 'Kawasan Pariwisata Nusa Dua',
      city: 'Bali',
      locationId: locations.find(l => l.name === 'Bali')?.id,
      price: 3500000,
      contact: '0361-8478111',
    },
    {
      name: 'JW Marriott Surabaya',
      address: 'Jl. Embong Malang No. 85-89',
      city: 'Surabaya',
      locationId: locations.find(l => l.name === 'Surabaya')?.id,
      price: 1200000,
      contact: '031-5458888',
    },
  ];

  for (const hotel of hotels) {
    await prisma.hotel.create({ data: hotel });
  }

  console.log('✓ Hotels seeded');
}

async function seedBuses() {
  const locations = await prisma.locations.findMany();

  const buses = [
    {
      provider: 'Rosalia Indah',
      city: 'Jakarta',
      locationId: locations.find(l => l.name === 'Jakarta')?.id,
      seatCount: 45,
      pricePerDay: 3500000,
      contact: '021-5551234',
    },
    {
      provider: 'PO Haryanto',
      city: 'Yogyakarta',
      locationId: locations.find(l => l.name === 'Yogyakarta')?.id,
      seatCount: 50,
      pricePerDay: 3000000,
      contact: '0274-512345',
    },
    {
      provider: 'Pahala Kencana',
      city: 'Bandung',
      locationId: locations.find(l => l.name === 'Bandung')?.id,
      seatCount: 40,
      pricePerDay: 3200000,
      contact: '022-6123456',
    },
    {
      provider: 'Bali Paradise Transport',
      city: 'Bali',
      locationId: locations.find(l => l.name === 'Bali')?.id,
      seatCount: 35,
      pricePerDay: 2800000,
      contact: '0361-234567',
    },
  ];

  for (const bus of buses) {
    await prisma.bus.create({ data: bus });
  }

  console.log('✓ Buses seeded');
}

async function seedRentalCars() {
  const locations = await prisma.locations.findMany();

  const rentalCars = [
    {
      brand: 'Toyota',
      model: 'Innova Reborn',
      city: 'Jakarta',
      locationId: locations.find(l => l.name === 'Jakarta')?.id,
      pricePerDay: 500000,
      contact: '021-7778888',
    },
    {
      brand: 'Toyota',
      model: 'Alphard',
      city: 'Bandung',
      locationId: locations.find(l => l.name === 'Bandung')?.id,
      pricePerDay: 1500000,
      contact: '022-8889999',
    },
    {
      brand: 'Honda',
      model: 'CR-V',
      city: 'Yogyakarta',
      locationId: locations.find(l => l.name === 'Yogyakarta')?.id,
      pricePerDay: 600000,
      contact: '0274-999888',
    },
    {
      brand: 'Suzuki',
      model: 'Ertiga',
      city: 'Bali',
      locationId: locations.find(l => l.name === 'Bali')?.id,
      pricePerDay: 350000,
      contact: '0361-888777',
    },
    {
      brand: 'Mitsubishi',
      model: 'Pajero Sport',
      city: 'Surabaya',
      locationId: locations.find(l => l.name === 'Surabaya')?.id,
      pricePerDay: 800000,
      contact: '031-7776666',
    },
  ];

  for (const car of rentalCars) {
    await prisma.rentalcar.create({ data: car });
  }

  console.log('✓ Rental cars seeded');
}

async function seedRestos() {
  const locations = await prisma.locations.findMany();

  const restos = [
    {
      name: 'Sate Khas Senayan',
      address: 'Jl. Kebon Sirih No. 31A',
      city: 'Jakarta',
      locationId: locations.find(l => l.name === 'Jakarta')?.id,
      price: 150000,
      contact: '021-3983945',
    },
    {
      name: 'The Valley Bistro Cafe',
      address: 'Jl. Dago No. 80',
      city: 'Bandung',
      locationId: locations.find(l => l.name === 'Bandung')?.id,
      price: 200000,
      contact: '022-2500077',
    },
    {
      name: 'Gudeg Yu Djum',
      address: 'Jl. Wijilan No. 167',
      city: 'Yogyakarta',
      locationId: locations.find(l => l.name === 'Yogyakarta')?.id,
      price: 75000,
      contact: '0274-387813',
    },
    {
      name: 'Bebek Bengil',
      address: 'Jl. Hanoman, Ubud',
      city: 'Bali',
      locationId: locations.find(l => l.name === 'Bali')?.id,
      price: 180000,
      contact: '0361-975489',
    },
    {
      name: 'Rawon Setan',
      address: 'Jl. Embong Malang No. 78',
      city: 'Surabaya',
      locationId: locations.find(l => l.name === 'Surabaya')?.id,
      price: 50000,
      contact: '031-5471107',
    },
  ];

  for (const resto of restos) {
    await prisma.resto.create({ data: resto });
  }

  console.log('✓ Restaurants seeded');
}

async function seedTouristSpots() {
  const locations = await prisma.locations.findMany();

  const touristSpots = [
    {
      name: 'Monumen Nasional (Monas)',
      address: 'Jl. Silang Monas',
      city: 'Jakarta',
      locationId: locations.find(l => l.name === 'Jakarta')?.id,
      ticket: 25000,
      contact: '021-3822255',
    },
    {
      name: 'Tangkuban Perahu',
      address: 'Jl. Tangkuban Perahu, Lembang',
      city: 'Bandung',
      locationId: locations.find(l => l.name === 'Bandung')?.id,
      ticket: 30000,
      contact: '022-2786482',
    },
    {
      name: 'Candi Borobudur',
      address: 'Jl. Badrawati, Borobudur',
      city: 'Yogyakarta',
      locationId: locations.find(l => l.name === 'Yogyakarta')?.id,
      ticket: 50000,
      contact: '0293-788266',
    },
    {
      name: 'Tanah Lot',
      address: 'Beraban, Kediri, Tabanan',
      city: 'Bali',
      locationId: locations.find(l => l.name === 'Bali')?.id,
      ticket: 60000,
      contact: '0361-880361',
    },
    {
      name: 'Taman Safari Prigen',
      address: 'Jl. Raya Prigen - Pandaan',
      city: 'Surabaya',
      locationId: locations.find(l => l.name === 'Surabaya')?.id,
      ticket: 150000,
      contact: '0343-615000',
    },
  ];

  for (const spot of touristSpots) {
    await prisma.touristspot.create({ data: spot });
  }

  console.log('✓ Tourist spots seeded');
}

async function seedAttractionTickets() {
  const locations = await prisma.locations.findMany();

  const tickets = [
    {
      name: 'Dufan (Dunia Fantasi)',
      location: 'Jakarta',
      locationId: locations.find(l => l.name === 'Jakarta')?.id,
      price: 250000,
      contact: '021-29222222',
    },
    {
      name: 'Trans Studio Bandung',
      location: 'Bandung',
      locationId: locations.find(l => l.name === 'Bandung')?.id,
      price: 280000,
      contact: '022-87242222',
    },
    {
      name: 'Waterbom Bali',
      location: 'Bali',
      locationId: locations.find(l => l.name === 'Bali')?.id,
      price: 450000,
      contact: '0361-755676',
    },
  ];

  for (const ticket of tickets) {
    await prisma.attractionticket.create({ data: ticket });
  }

  console.log('✓ Attraction tickets seeded');
}

async function seedPackages() {
  const locations = await prisma.locations.findMany();

  const packages = [
    {
      name: 'Paket Wisata Jakarta 3D2N',
      city: 'Jakarta',
      locationId: locations.find(l => l.name === 'Jakarta')?.id,
      price: 2500000,
      commission: 250000,
      details: 'Paket wisata Jakarta lengkap dengan hotel, transportasi, dan tour guide',
      contact: '021-5551234',
    },
    {
      name: 'Paket Wisata Bandung 4D3N',
      city: 'Bandung',
      locationId: locations.find(l => l.name === 'Bandung')?.id,
      price: 3000000,
      commission: 300000,
      details: 'Explore Bandung dengan mengunjungi tempat-tempat menarik',
      contact: '022-6123456',
    },
    {
      name: 'Paket Wisata Yogyakarta 5D4N',
      city: 'Yogyakarta',
      locationId: locations.find(l => l.name === 'Yogyakarta')?.id,
      price: 3500000,
      commission: 350000,
      details: 'Wisata budaya dan sejarah Yogyakarta',
      contact: '0274-512345',
    },
    {
      name: 'Paket Wisata Bali 5D4N',
      city: 'Bali',
      locationId: locations.find(l => l.name === 'Bali')?.id,
      price: 5000000,
      commission: 500000,
      details: 'Paket wisata Bali all-inclusive dengan berbagai destinasi',
      contact: '0361-234567',
    },
  ];

  for (const pkg of packages) {
    await prisma.renamedpackage.create({ data: pkg });
  }

  console.log('✓ Packages seeded');
}

async function seedLeadsAndInquiries() {
  const sales = await prisma.user.findFirst({ where: { role: 'sales' } });
  const consultant = await prisma.user.findFirst({ where: { role: 'consultant' } });

  if (!sales || !consultant) {
    console.log('⚠ Skipping leads and inquiries - sales or consultant user not found');
    return;
  }

  // Lead 1
  const lead1 = await prisma.lead.create({
    data: {
      id: 'lead_' + Date.now() + '_1',
      userId: sales.id,
      companyName: 'PT Maju Jaya',
      picName: 'Budi Santoso',
      picPosition: 'HRD Manager',
      contact: '081234567890',
      email: 'budi@majujaya.com',
      location: 'Jakarta',
      clientType: 'Corporate',
      leadSource: 'Website',
      visitType: 'Outing',
      destination: 'Bali',
      estimatedPax: 30,
      estimatedDuration: 5,
      estimatedDate: new Date('2026-03-15'),
      leadStatus: 'HOT',
      createdAt: new Date(),
    },
  });

  // Inquiry 1
  const inquiry1 = await prisma.inquiry.create({
    data: {
      id: 'inq_' + Date.now() + '_1',
      leadId: lead1.id,
      salesId: sales.id,
      companyName: 'PT Maju Jaya',
      picName: 'Budi Santoso',
      picPosition: 'HRD Manager',
      contact: '081234567890',
      email: 'budi@majujaya.com',
      location: 'Jakarta',
      sourceProspect: 'Website',
      inquiryDate: new Date(),
      visitType: 'Company Outing',
      destinations: 'Bali',
      pax: 30,
      paxType: 'Adult',
      durationDays: 5,
      durationNights: 4,
      departureEstimate: new Date('2026-03-15'),
      budgetPerPerson: 5000000,
      activities: 'Team building, water sports, cultural tour',
      statusLeads: 'HOT',
      statusInquiry: 'HOLD',
    },
  });

  // Lead 2
  const lead2 = await prisma.lead.create({
    data: {
      id: 'lead_' + Date.now() + '_2',
      userId: sales.id,
      companyName: 'PT Sejahtera Abadi',
      picName: 'Siti Nurhaliza',
      picPosition: 'Marketing Director',
      contact: '081298765432',
      email: 'siti@sejahtera.com',
      location: 'Bandung',
      clientType: 'Corporate',
      leadSource: 'Referral',
      visitType: 'Meeting',
      destination: 'Yogyakarta',
      estimatedPax: 15,
      estimatedDuration: 3,
      estimatedDate: new Date('2026-02-20'),
      leadStatus: 'WARM',
      createdAt: new Date(),
    },
  });

  // Inquiry 2
  const inquiry2 = await prisma.inquiry.create({
    data: {
      id: 'inq_' + Date.now() + '_2',
      leadId: lead2.id,
      salesId: sales.id,
      companyName: 'PT Sejahtera Abadi',
      picName: 'Siti Nurhaliza',
      picPosition: 'Marketing Director',
      contact: '081298765432',
      email: 'siti@sejahtera.com',
      location: 'Bandung',
      sourceProspect: 'Referral',
      inquiryDate: new Date(),
      visitType: 'Corporate Meeting',
      destinations: 'Yogyakarta',
      pax: 15,
      paxType: 'Adult',
      durationDays: 3,
      durationNights: 2,
      departureEstimate: new Date('2026-02-20'),
      budgetPerPerson: 3000000,
      activities: 'Meeting, cultural tour',
      statusLeads: 'WARM',
      statusInquiry: 'HOLD',
    },
  });

  console.log('✓ Leads and inquiries seeded');
}

async function main() {
  console.log('🌱 Starting seed...\n');

  await seedUsers();
  await seedLocations();
  await seedHotels();
  await seedBuses();
  await seedRentalCars();
  await seedRestos();
  await seedTouristSpots();
  await seedAttractionTickets();
  await seedPackages();
  await seedLeadsAndInquiries();

  console.log('\n✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });