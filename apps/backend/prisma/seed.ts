import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Truncating and sweeping existing data...');
  // Note: For a real env, use TRUNCATE CASCADE if wiping, but for simple seeds on empty DB this is fine
  
  console.log('🌱 Seeding Farmers...');
  await prisma.farmer.createMany({
    data: [
      {
        farmer_id: 'KA-TMK-20345',
        aadhaar_hash: 'c8b417b1b5e28a9b3cefa0fb48c48a7eb4324f9f7ba30403cd14e3650cd12351', // Fake SHA-256 for demo
        name: 'Suresh Gowda',
        mobile_hash: '96541fce6cc1c64eb3fdfc9f13e70bb51a54777598cdce4bbff18c1b26284687',
        farm_location: '13.3379,77.1173',
        district: 'Tumkur',
        taluk: 'Tumkur',
        village: 'Sira',
        survey_number: 'SY-45/2',
        crop_types: ['Ragi', 'Groundnut'],
        wallet_address: '0x1A2b3c4D5e6f7a8b9C0d1E2f3A4b5C6123456789',
        bank_account_ref: 'ENC-BANK-112233',
        taluk_office: 'Tumkur Taluk',
        registration_date: new Date('2026-03-01T10:00:00Z'),
        trust_score: 5.0,
      },
      {
        farmer_id: 'KA-TMK-20346',
        aadhaar_hash: '8f43fa0a380ec8bdf5f3e792eecb0e271a3962d3c92dfcb733a1e9444b7d59b2',
        name: 'Lakshmi Devi',
        mobile_hash: '2b4c342f5433ebe591a1da77e020a1f016d9bba76aabc980b1fc3dbfc6b58ab4',
        farm_location: '13.3400,77.1000',
        district: 'Tumkur',
        taluk: 'Tumkur',
        village: 'Gubbi',
        survey_number: 'SY-10/A',
        crop_types: ['Tomato'],
        wallet_address: '0x9876543210AbCdEf1234567890aBcdEF12345678',
        bank_account_ref: 'ENC-BANK-445566',
        taluk_office: 'Tumkur Taluk',
        registration_date: new Date('2026-03-05T10:00:00Z'),
        trust_score: 5.0,
      },
      {
        farmer_id: 'KA-TMK-20347',
        aadhaar_hash: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
        name: 'Ramesh Kumar',
        mobile_hash: '558bc162f4e410a71feeeaaedf418e24c084e56598db4c520ec71c3fb0e527d2',
        farm_location: '13.3450,77.1200',
        district: 'Tumkur',
        taluk: 'Tumkur',
        village: 'Tiptur',
        survey_number: 'SY-88',
        crop_types: ['Turmeric'],
        wallet_address: '0x123abc456def789abc123def456abc789def0123',
        bank_account_ref: 'ENC-BANK-778899',
        taluk_office: 'Tumkur Taluk',
        registration_date: new Date('2026-03-10T10:00:00Z'),
        trust_score: 5.0,
      }
    ],
  });

  console.log('🌱 Seeding Harvest Tokens...');
  await prisma.harvestToken.createMany({
    data: [
      {
        token_id: 'RAGI-TK-2026-001',
        farmer_id: 'KA-TMK-20345',
        crop: 'Ragi',
        declared_qty_kg: 720.0,
        verified_qty_kg: 712.0,
        variation_pct: 1.11,
        harvest_date: new Date('2026-04-05T08:00:00Z'),
        location: '13.3379,77.1173',
        district: 'Tumkur',
        season: 'Rabi',
        status: 'VERIFIED',
      },
      {
        token_id: 'TOM-TK-2026-001',
        farmer_id: 'KA-TMK-20346',
        crop: 'Tomato',
        declared_qty_kg: 500.0,
        verified_qty_kg: 498.0,
        variation_pct: 0.40,
        harvest_date: new Date('2026-04-06T08:00:00Z'),
        location: '13.3400,77.1000',
        district: 'Tumkur',
        season: 'Rabi',
        status: 'VERIFIED',
      },
      {
        token_id: 'TUR-TK-2026-001',
        farmer_id: 'KA-TMK-20347',
        crop: 'Turmeric',
        declared_qty_kg: 300.0,
        verified_qty_kg: 295.0,
        variation_pct: 1.66,
        harvest_date: new Date('2026-04-07T08:00:00Z'),
        location: '13.3450,77.1200',
        district: 'Tumkur',
        season: 'Rabi',
        status: 'VERIFIED',
      }
    ]
  });

  console.log('🌱 Seeding Mandi Transactions...');
  await prisma.mandiTransaction.createMany({
    data: [
      {
        txn_id: 'TXN-MND-2026-00891',
        token_id: 'RAGI-TK-2026-001',
        farmer_id: 'KA-TMK-20345',
        trader_id: 'TRADER-APMC-TMK-0045',
        mandi_id: 'MANDI-TMK-1',
        crop: 'Ragi',
        district: 'Tumkur',
        quantity_kg: 712.0,
        price_per_quintal: 4500.0,
        msp_at_time: 4290.0,
        mandi_avg_at_time: 4400.0,
        total_amount: 32040.0,
        commission_declared: 2.5,
        net_farmer_amount: 31239.0,
        payment_mode: 'bank_transfer',
        validation_status: 'APPROVED',
        timestamp: new Date('2026-04-08T11:00:00Z'),
        location: 'APMC Tumkur Main',
      },
      {
        txn_id: 'TXN-MND-2026-00892',
        token_id: 'TOM-TK-2026-001',
        farmer_id: 'KA-TMK-20346',
        trader_id: 'TRADER-APMC-TMK-0046',
        mandi_id: 'MANDI-TMK-1',
        crop: 'Tomato',
        district: 'Tumkur',
        quantity_kg: 498.0,
        price_per_quintal: 3200.0,
        msp_at_time: 0, // No MSP
        mandi_avg_at_time: 3150.0,
        total_amount: 15936.0,
        commission_declared: 3.0,
        net_farmer_amount: 15457.92,
        payment_mode: 'cash',
        validation_status: 'APPROVED',
        timestamp: new Date('2026-04-09T10:30:00Z'),
        location: 'APMC Tumkur Main',
      }
    ]
  });

  console.log('🌱 Seeding Traders...');
  await prisma.trader.createMany({
    data: [
      {
        trader_id: 'TRADER-APMC-TMK-0045',
        name: 'Rajesh Naik',
        apmc_license: 'APMC-T-10293',
        mandi_id: 'MANDI-TMK-1',
        district: 'Tumkur',
        trust_score: 7.5,
      },
      {
        trader_id: 'TRADER-APMC-TMK-0046',
        name: 'Venkat Reddy',
        apmc_license: 'APMC-T-10294',
        mandi_id: 'MANDI-TMK-1',
        district: 'Tumkur',
        trust_score: 4.2,
        trust_badge: 'WATCH_LIST'
      }
    ]
  });

  console.log('🌱 Seeding Pricing Cache Data...');
  await prisma.pricingCache.createMany({
    data: [
      {
        crop: 'Ragi',
        district: 'All',
        price_type: 'MSP',
        price: 4290.0,
        source: 'MANUAL',
        valid_from: new Date('2026-01-01T00:00:00Z'),
        valid_until: new Date('2027-01-01T00:00:00Z'),
      },
      {
        crop: 'Rice',
        district: 'All',
        price_type: 'MSP',
        price: 2183.0,
        source: 'MANUAL',
        valid_from: new Date('2026-01-01T00:00:00Z'),
        valid_until: new Date('2027-01-01T00:00:00Z'),
      },
      {
        crop: 'Turmeric',
        district: 'All',
        price_type: 'MSP',
        price: 7000.0,
        source: 'MANUAL',
        valid_from: new Date('2026-01-01T00:00:00Z'),
        valid_until: new Date('2027-01-01T00:00:00Z'),
      },
      {
        crop: 'Ragi',
        district: 'Tumkur',
        price_type: 'MANDI_AVG',
        price: 4400.0,
        source: 'AGMARKNET',
        valid_from: new Date('2026-04-01T00:00:00Z'),
        valid_until: new Date('2026-04-02T00:00:00Z'),
      }
    ]
  });

  console.log('🌱 Seeding Anomaly Flags...');
  await prisma.anomalyFlag.createMany({
    data: [
      {
        flag_id: 'FLAG-001',
        type: 'BELOW_MSP_PATTERN',
        entity_id: 'TRADER-APMC-TMK-0046',
        entity_type: 'TRADER',
        severity: 'HIGH',
        detail: 'Trader has completed 4 transactions below MSP threshold within 2 days.',
        recommended_action: 'Suspend account and issue automated warning call.',
      },
      {
        flag_id: 'FLAG-002',
        type: 'ROUTE_DEVIATION',
        entity_id: 'TRP-KA-00789',
        entity_type: 'TRANSPORTER',
        severity: 'MEDIUM',
        detail: 'Vehicle deviated 80km from standard mandi-to-processor route.',
        recommended_action: 'Perform manual check of quantity and trust score deduction.',
      }
    ]
  });

  console.log('✅ Seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
