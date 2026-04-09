/**
 * VeriFarm Mock Data Service
 * 
 * Uses ACTUAL pipeline data from Prisma seed.ts as the data source.
 * Provides in-memory mutable store so cross-role data flows work.
 * All blockchain tx hashes are simulated with random hex strings.
 */

// ─── Helpers ────────────────────────────────────────────────────────
const generateTxHash = () => {
  const hex = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) hash += hex[Math.floor(Math.random() * 16)];
  return hash;
};

const shortHash = (hash: string) =>
  hash ? `${hash.slice(0, 10)}...${hash.slice(-8)}` : '';

const generateTokenId = (crop: string, seq: number) => {
  const prefix = crop.toUpperCase().slice(0, 4);
  return `${prefix}-TK-2026-${String(seq).padStart(3, '0')}`;
};

// ─── Types ──────────────────────────────────────────────────────────

export type UserRole = 'FARMER' | 'OPERATOR' | 'TRADER' | 'TRANSPORTER' | 'PROCESSOR' | 'RETAILER' | 'QC_INSPECTOR' | 'GOVERNMENT';

export interface DemoUser {
  phone: string;
  name: string;
  role: UserRole;
  entity_id: string;
  license_id: string;
  license_label: string;
  district?: string;
  mandi_name?: string;
  vehicle_number?: string;
  fssai_number?: string;
  gst_number?: string;
  trust_score: number;
}

export interface FarmerProfile {
  farmer_id: string;
  name: string;
  district: string;
  taluk: string;
  village: string;
  survey_number: string;
  crop_types: string[];
  trust_score: number;
  trust_badge: string;
  registration_date: string;
  total_earnings: number;
  token_count: number;
}

export interface HarvestBatch {
  token_id: string;
  farmer_id: string;
  farmer_name: string;
  crop: string;
  declared_qty_kg: number;
  verified_qty_kg: number | null;
  variation_pct: number | null;
  harvest_date: string;
  location: string;
  district: string;
  season: string;
  status: string;
  mandi_id: string | null;
  mandi_name: string | null;
  verified_by_id: string | null;
  qr_url: string;
  created_at: string;
  // Provenance chain
  weight_tx_hash: string | null;
  sale_tx_hash: string | null;
  transport_tx_hash: string | null;
  processing_tx_hash: string | null;
  qc_tx_hash: string | null;
  retail_tx_hash: string | null;
}

export interface Transaction {
  txn_id: string;
  token_id: string;
  farmer_id: string;
  farmer_name: string;
  trader_id: string;
  trader_name: string;
  crop: string;
  quantity_kg: number;
  price_per_quintal: number;
  msp_at_time: number;
  total_amount: number;
  commission_pct: number;
  net_farmer_amount: number;
  payment_mode: string;
  validation_status: string;
  block_reason: string | null;
  timestamp: string;
  tx_hash: string;
}

export interface TransportRecord {
  custody_id: string;
  token_id: string;
  transporter_id: string;
  transporter_name: string;
  vehicle_number: string;
  from_entity: string;
  to_entity: string;
  load_timestamp: string;
  load_gps: string;
  delivery_timestamp: string | null;
  delivery_gps: string | null;
  bags_loaded: number;
  bags_delivered: number | null;
  status: string;
  tx_hash: string;
}

export interface ProcessingRecord {
  batch_id: string;
  source_token_id: string;
  processed_token_id: string | null;
  processor_id: string;
  processor_name: string;
  fssai_license: string;
  input_qty_kg: number;
  output_qty_kg: number | null;
  yield_pct: number | null;
  process_type: string;
  output_product: string | null;
  intake_date: string;
  output_date: string | null;
  status: string;
  tx_hash: string | null;
}

export interface QCCertification {
  cert_id: string;
  token_id: string;
  inspector_id: string;
  inspector_name: string;
  grade: string;
  moisture_pct: number;
  test_results: Record<string, any>;
  notes: string;
  certification_date: string;
  tx_hash: string;
}

export interface RetailStock {
  retail_id: string;
  processed_token_id: string;
  product_name: string;
  retailer_id: string;
  store_name: string;
  received_qty_kg: number;
  retail_price_per_kg: number;
  consumer_qr_url: string | null;
  intake_date: string;
  origin_farm_token: string;
}

export interface MSPRate {
  crop: string;
  price: number;
  unit: string;
  source: string;
  valid_from: string;
}

export interface AnomalyFlag {
  flag_id: string;
  type: string;
  entity_id: string;
  entity_type: string;
  severity: string;
  detail: string;
  recommended_action: string;
  status: string;
  created_at: string;
}

// ─── DEMO USERS (Fake Credentials) ─────────────────────────────────
// Any 6-digit OTP works. These phone numbers map to roles.

const DEMO_USERS: DemoUser[] = [
  {
    phone: '9999999999',
    name: 'Suresh Gowda',
    role: 'FARMER',
    entity_id: 'KA-TMK-20345',
    license_id: 'KA-TMK-20345',
    license_label: 'Farmer Passport ID',
    district: 'Tumkur',
    trust_score: 8.5,
  },
  {
    phone: '9888888888',
    name: 'Manjunath Reddy',
    role: 'OPERATOR',
    entity_id: 'OPER-APMC-TMK-001',
    license_id: 'APMC-OP-TMK-001',
    license_label: 'APMC License',
    district: 'Tumkur',
    mandi_name: 'APMC Tumkur Main',
    trust_score: 9.0,
  },
  {
    phone: '9777777777',
    name: 'Rajesh Naik',
    role: 'TRADER',
    entity_id: 'TRADER-APMC-TMK-0045',
    license_id: 'APMC-T-10293',
    license_label: 'APMC Trade License',
    district: 'Tumkur',
    mandi_name: 'APMC Tumkur Main',
    trust_score: 7.5,
  },
  {
    phone: '9666666666',
    name: 'Krishnappa',
    role: 'TRANSPORTER',
    entity_id: 'TRP-KA-00789',
    license_id: 'KA-19-AB-7890',
    license_label: 'Vehicle / Permit No.',
    district: 'Tumkur',
    vehicle_number: 'KA-19-AB-7890',
    trust_score: 8.0,
  },
  {
    phone: '9555555555',
    name: 'Srinivas Mill Works',
    role: 'PROCESSOR',
    entity_id: 'PROC-FSSAI-001',
    license_id: 'FSSAI-29220001234',
    license_label: 'FSSAI License No.',
    district: 'Tumkur',
    fssai_number: 'FSSAI-29220001234',
    gst_number: '29AABCS1429B1ZS',
    trust_score: 8.5,
  },
  {
    phone: '9444444444',
    name: 'FreshMart Organics',
    role: 'RETAILER',
    entity_id: 'RET-GST-001',
    license_id: '29AABCF1234E1ZQ',
    license_label: 'GST Number',
    district: 'Bangalore',
    gst_number: '29AABCF1234E1ZQ',
    trust_score: 7.0,
  },
  {
    phone: '9333333333',
    name: 'Dr. Anitha Sharma',
    role: 'QC_INSPECTOR',
    entity_id: 'QI-FSSAI-001',
    license_id: 'FSSAI-INS-KA-0042',
    license_label: 'FSSAI Inspector ID',
    district: 'Tumkur',
    fssai_number: 'FSSAI-INS-KA-0042',
    trust_score: 9.5,
  },
  {
    phone: '9222222222',
    name: 'Karnataka Agri Dept',
    role: 'GOVERNMENT',
    entity_id: 'GOV-KA-AGR-001',
    license_id: 'GOV-KA-AGR-001',
    license_label: 'Govt. Officer ID',
    district: 'Bangalore',
    trust_score: 10.0,
  },
];

// ─── PIPELINE DATA (from Prisma seed.ts) ────────────────────────────

const FARMERS: FarmerProfile[] = [
  {
    farmer_id: 'KA-TMK-20345',
    name: 'Suresh Gowda',
    district: 'Tumkur',
    taluk: 'Tumkur',
    village: 'Sira',
    survey_number: 'SY-45/2',
    crop_types: ['Ragi', 'Groundnut'],
    trust_score: 8.5,
    trust_badge: 'TRUSTED',
    registration_date: '2026-03-01',
    total_earnings: 31239,
    token_count: 3,
  },
  {
    farmer_id: 'KA-TMK-20346',
    name: 'Lakshmi Devi',
    district: 'Tumkur',
    taluk: 'Tumkur',
    village: 'Gubbi',
    survey_number: 'SY-10/A',
    crop_types: ['Tomato'],
    trust_score: 7.2,
    trust_badge: 'STANDARD',
    registration_date: '2026-03-05',
    total_earnings: 15457,
    token_count: 1,
  },
  {
    farmer_id: 'KA-TMK-20347',
    name: 'Ramesh Kumar',
    district: 'Tumkur',
    taluk: 'Tumkur',
    village: 'Tiptur',
    survey_number: 'SY-88',
    crop_types: ['Turmeric'],
    trust_score: 6.0,
    trust_badge: 'STANDARD',
    registration_date: '2026-03-10',
    total_earnings: 0,
    token_count: 1,
  },
];

let BATCHES: HarvestBatch[] = [
  {
    token_id: 'RAGI-TK-2026-001',
    farmer_id: 'KA-TMK-20345',
    farmer_name: 'Suresh Gowda',
    crop: 'Ragi',
    declared_qty_kg: 720,
    verified_qty_kg: 712,
    variation_pct: 1.11,
    harvest_date: '2026-04-05',
    location: '13.3379,77.1173',
    district: 'Tumkur',
    season: 'Rabi',
    status: 'SOLD',
    mandi_id: 'MANDI-TMK-1',
    mandi_name: 'APMC Tumkur Main',
    verified_by_id: 'OPER-APMC-TMK-001',
    qr_url: 'https://verifarm.in/verify/RAGI-TK-2026-001',
    created_at: '2026-04-05T08:00:00Z',
    weight_tx_hash: generateTxHash(),
    sale_tx_hash: generateTxHash(),
    transport_tx_hash: generateTxHash(),
    processing_tx_hash: generateTxHash(),
    qc_tx_hash: generateTxHash(),
    retail_tx_hash: null,
  },
  {
    token_id: 'TOM-TK-2026-001',
    farmer_id: 'KA-TMK-20346',
    farmer_name: 'Lakshmi Devi',
    crop: 'Tomato',
    declared_qty_kg: 500,
    verified_qty_kg: 498,
    variation_pct: 0.4,
    harvest_date: '2026-04-06',
    location: '13.3400,77.1000',
    district: 'Tumkur',
    season: 'Rabi',
    status: 'SOLD',
    mandi_id: 'MANDI-TMK-1',
    mandi_name: 'APMC Tumkur Main',
    verified_by_id: 'OPER-APMC-TMK-001',
    qr_url: 'https://verifarm.in/verify/TOM-TK-2026-001',
    created_at: '2026-04-06T08:00:00Z',
    weight_tx_hash: generateTxHash(),
    sale_tx_hash: generateTxHash(),
    transport_tx_hash: null,
    processing_tx_hash: null,
    qc_tx_hash: null,
    retail_tx_hash: null,
  },
  {
    token_id: 'TUR-TK-2026-001',
    farmer_id: 'KA-TMK-20347',
    farmer_name: 'Ramesh Kumar',
    crop: 'Turmeric',
    declared_qty_kg: 300,
    verified_qty_kg: 295,
    variation_pct: 1.66,
    harvest_date: '2026-04-07',
    location: '13.3450,77.1200',
    district: 'Tumkur',
    season: 'Rabi',
    status: 'VERIFIED',
    mandi_id: 'MANDI-TMK-1',
    mandi_name: 'APMC Tumkur Main',
    verified_by_id: 'OPER-APMC-TMK-001',
    qr_url: 'https://verifarm.in/verify/TUR-TK-2026-001',
    created_at: '2026-04-07T08:00:00Z',
    weight_tx_hash: generateTxHash(),
    sale_tx_hash: null,
    transport_tx_hash: null,
    processing_tx_hash: null,
    qc_tx_hash: null,
    retail_tx_hash: null,
  },
  {
    token_id: 'RAGI-TK-2026-024',
    farmer_id: 'KA-TMK-20345',
    farmer_name: 'Suresh Gowda',
    crop: 'Ragi',
    declared_qty_kg: 450,
    verified_qty_kg: null,
    variation_pct: null,
    harvest_date: '2026-04-01',
    location: '13.3379,77.1173',
    district: 'Tumkur',
    season: 'Rabi',
    status: 'DECLARED',
    mandi_id: 'MANDI-TMK-1',
    mandi_name: 'APMC Tumkur Main',
    verified_by_id: null,
    qr_url: 'https://verifarm.in/verify/RAGI-TK-2026-024',
    created_at: '2026-04-01T09:30:00Z',
    weight_tx_hash: null,
    sale_tx_hash: null,
    transport_tx_hash: null,
    processing_tx_hash: null,
    qc_tx_hash: null,
    retail_tx_hash: null,
  },
];

let TRANSACTIONS: Transaction[] = [
  {
    txn_id: 'TXN-MND-2026-00891',
    token_id: 'RAGI-TK-2026-001',
    farmer_id: 'KA-TMK-20345',
    farmer_name: 'Suresh Gowda',
    trader_id: 'TRADER-APMC-TMK-0045',
    trader_name: 'Rajesh Naik',
    crop: 'Ragi',
    quantity_kg: 712,
    price_per_quintal: 4500,
    msp_at_time: 4290,
    total_amount: 32040,
    commission_pct: 2.5,
    net_farmer_amount: 31239,
    payment_mode: 'bank_transfer',
    validation_status: 'APPROVED',
    block_reason: null,
    timestamp: '2026-04-08T11:00:00Z',
    tx_hash: generateTxHash(),
  },
  {
    txn_id: 'TXN-MND-2026-00892',
    token_id: 'TOM-TK-2026-001',
    farmer_id: 'KA-TMK-20346',
    farmer_name: 'Lakshmi Devi',
    trader_id: 'TRADER-APMC-TMK-0045',
    trader_name: 'Rajesh Naik',
    crop: 'Tomato',
    quantity_kg: 498,
    price_per_quintal: 3200,
    msp_at_time: 0,
    total_amount: 15936,
    commission_pct: 3.0,
    net_farmer_amount: 15457.92,
    payment_mode: 'cash',
    validation_status: 'APPROVED',
    block_reason: null,
    timestamp: '2026-04-09T10:30:00Z',
    tx_hash: generateTxHash(),
  },
];

let TRANSPORT_RECORDS: TransportRecord[] = [
  {
    custody_id: 'CUST-TRP-2026-00112',
    token_id: 'RAGI-TK-2026-001',
    transporter_id: 'TRP-KA-00789',
    transporter_name: 'Krishnappa',
    vehicle_number: 'KA-19-AB-7890',
    from_entity: 'APMC Tumkur Main',
    to_entity: 'Srinivas Mill Works, Tumkur',
    load_timestamp: '2026-04-09T14:00:00Z',
    load_gps: '13.3379,77.1173',
    delivery_timestamp: '2026-04-09T18:30:00Z',
    delivery_gps: '13.3500,77.1300',
    bags_loaded: 15,
    bags_delivered: 15,
    status: 'DELIVERED',
    tx_hash: generateTxHash(),
  },
];

let PROCESSING_RECORDS: ProcessingRecord[] = [
  {
    batch_id: 'PROC-BATCH-001',
    source_token_id: 'RAGI-TK-2026-001',
    processed_token_id: 'RAGI-FLOUR-TK-2026-001',
    processor_id: 'PROC-FSSAI-001',
    processor_name: 'Srinivas Mill Works',
    fssai_license: 'FSSAI-29220001234',
    input_qty_kg: 712,
    output_qty_kg: 498,
    yield_pct: 69.9,
    process_type: 'Milling',
    output_product: 'Ragi Flour',
    intake_date: '2026-04-10T08:00:00Z',
    output_date: '2026-04-12T16:00:00Z',
    status: 'COMPLETE',
    tx_hash: generateTxHash(),
  },
];

let QC_CERTIFICATIONS: QCCertification[] = [
  {
    cert_id: 'QC-CERT-001',
    token_id: 'RAGI-TK-2026-001',
    inspector_id: 'QI-FSSAI-001',
    inspector_name: 'Dr. Anitha Sharma',
    grade: 'A',
    moisture_pct: 11.2,
    test_results: { foreign_matter_pct: 0.5, grain_quality: 'Premium' },
    notes: 'Excellent quality, minimal foreign matter.',
    certification_date: '2026-04-08T09:00:00Z',
    tx_hash: generateTxHash(),
  },
];

let RETAIL_STOCKS: RetailStock[] = [
  {
    retail_id: 'RET-STOCK-001',
    processed_token_id: 'RAGI-FLOUR-TK-2026-001',
    product_name: 'Ragi Flour (Organic)',
    retailer_id: 'RET-GST-001',
    store_name: 'FreshMart Organics',
    received_qty_kg: 498,
    retail_price_per_kg: 85,
    consumer_qr_url: 'https://verifarm.in/verify/RAGI-FLOUR-TK-2026-001',
    intake_date: '2026-04-13T10:00:00Z',
    origin_farm_token: 'RAGI-TK-2026-001',
  },
];

const MSP_RATES: MSPRate[] = [
  { crop: 'Ragi', price: 4290, unit: 'per_quintal', source: 'Govt. of India (CACP)', valid_from: '2026-01-01' },
  { crop: 'Rice', price: 2183, unit: 'per_quintal', source: 'Govt. of India (CACP)', valid_from: '2026-01-01' },
  { crop: 'Turmeric', price: 7000, unit: 'per_quintal', source: 'Govt. of India (CACP)', valid_from: '2026-01-01' },
  { crop: 'Tomato', price: 0, unit: 'per_quintal', source: 'No MSP (perishable)', valid_from: '2026-01-01' },
  { crop: 'Mango', price: 0, unit: 'per_quintal', source: 'No MSP (perishable)', valid_from: '2026-01-01' },
  { crop: 'Groundnut', price: 6377, unit: 'per_quintal', source: 'Govt. of India (CACP)', valid_from: '2026-01-01' },
];

const ANOMALY_FLAGS: AnomalyFlag[] = [
  {
    flag_id: 'FLAG-001',
    type: 'BELOW_MSP_PATTERN',
    entity_id: 'TRADER-APMC-TMK-0046',
    entity_type: 'TRADER',
    severity: 'HIGH',
    detail: 'Trader has completed 4 transactions below MSP threshold within 2 days.',
    recommended_action: 'Suspend account and issue automated warning call.',
    status: 'OPEN',
    created_at: '2026-04-08T12:00:00Z',
  },
  {
    flag_id: 'FLAG-002',
    type: 'ROUTE_DEVIATION',
    entity_id: 'TRP-KA-00789',
    entity_type: 'TRANSPORTER',
    severity: 'MEDIUM',
    detail: 'Vehicle deviated 80km from standard mandi-to-processor route.',
    recommended_action: 'Perform manual check of quantity and trust score deduction.',
    status: 'OPEN',
    created_at: '2026-04-09T20:00:00Z',
  },
];

// ─── COUNTER for generating IDs ─────────────────────────────────────
let batchCounter = 25;
let txnCounter = 893;
let custodyCounter = 113;
let procCounter = 2;
let qcCounter = 2;
let retailCounter = 2;

// ─── SERVICE METHODS ────────────────────────────────────────────────

export const MockDataService = {
  // ── Auth ──────────────────────────────────────────────
  getUserByPhone: (phone: string): DemoUser | null => {
    return DEMO_USERS.find((u) => u.phone === phone) || null;
  },

  getAllDemoUsers: (): DemoUser[] => DEMO_USERS,

  verifyOtp: (_phone: string, otp: string): boolean => {
    // Any 6-digit OTP works for demo
    return otp.length === 6;
  },

  getUserRoles: (phone: string): DemoUser[] => {
    return DEMO_USERS.filter((u) => u.phone === phone);
  },

  // ── Farmers ───────────────────────────────────────────
  getFarmerById: (farmerId: string): FarmerProfile | null => {
    return FARMERS.find((f) => f.farmer_id === farmerId) || null;
  },

  getAllFarmers: (): FarmerProfile[] => FARMERS,

  // ── Batches ───────────────────────────────────────────
  getAllBatches: (): HarvestBatch[] => BATCHES,

  getBatchByToken: (tokenId: string): HarvestBatch | null => {
    return BATCHES.find((b) => b.token_id === tokenId) || null;
  },

  getBatchesByFarmer: (farmerId: string): HarvestBatch[] => {
    return BATCHES.filter((b) => b.farmer_id === farmerId);
  },

  getBatchesByStatus: (status: string): HarvestBatch[] => {
    return BATCHES.filter((b) => b.status === status);
  },

  getBatchesByMandi: (mandiId: string): HarvestBatch[] => {
    return BATCHES.filter((b) => b.mandi_id === mandiId);
  },

  getPendingBatches: (): HarvestBatch[] => {
    return BATCHES.filter((b) => b.status === 'DECLARED' || b.status === 'VERIFIED');
  },

  createBatch: (data: {
    farmer_id: string;
    crop: string;
    declared_qty_kg: number;
    num_bags: number;
    harvest_date: string;
    mandi_id: string;
    mandi_name: string;
  }): HarvestBatch => {
    const farmer = FARMERS.find((f) => f.farmer_id === data.farmer_id);
    const tokenId = generateTokenId(data.crop, batchCounter++);
    const batch: HarvestBatch = {
      token_id: tokenId,
      farmer_id: data.farmer_id,
      farmer_name: farmer?.name || 'Unknown',
      crop: data.crop,
      declared_qty_kg: data.declared_qty_kg,
      verified_qty_kg: null,
      variation_pct: null,
      harvest_date: data.harvest_date,
      location: '13.3379,77.1173',
      district: farmer?.district || 'Tumkur',
      season: 'Rabi',
      status: 'DECLARED',
      mandi_id: data.mandi_id,
      mandi_name: data.mandi_name,
      verified_by_id: null,
      qr_url: `https://verifarm.in/verify/${tokenId}`,
      created_at: new Date().toISOString(),
      weight_tx_hash: null,
      sale_tx_hash: null,
      transport_tx_hash: null,
      processing_tx_hash: null,
      qc_tx_hash: null,
      retail_tx_hash: null,
    };
    BATCHES.push(batch);
    return batch;
  },

  verifyBatchWeight: (tokenId: string, actualWeight: number, operatorId: string): HarvestBatch | null => {
    const batch = BATCHES.find((b) => b.token_id === tokenId);
    if (!batch) return null;
    const variation = Math.abs(actualWeight - batch.declared_qty_kg) / batch.declared_qty_kg * 100;
    batch.verified_qty_kg = actualWeight;
    batch.variation_pct = parseFloat(variation.toFixed(2));
    batch.status = 'VERIFIED';
    batch.verified_by_id = operatorId;
    batch.weight_tx_hash = generateTxHash();
    return batch;
  },

  // ── Transactions ──────────────────────────────────────
  getAllTransactions: (): Transaction[] => TRANSACTIONS,

  getTransactionsByTrader: (traderId: string): Transaction[] => {
    return TRANSACTIONS.filter((t) => t.trader_id === traderId);
  },

  createTransaction: (data: {
    token_id: string;
    trader_id: string;
    trader_name: string;
    price_per_quintal: number;
    commission_pct: number;
    payment_mode: string;
  }): Transaction | null => {
    const batch = BATCHES.find((b) => b.token_id === data.token_id);
    if (!batch || !batch.verified_qty_kg) return null;

    const msp = MSP_RATES.find((m) => m.crop === batch.crop);
    const mspPrice = msp?.price || 0;
    const isBelowMSP = mspPrice > 0 && data.price_per_quintal < mspPrice;

    const qty = batch.verified_qty_kg;
    const grossAmount = (qty / 100) * data.price_per_quintal;
    const commission = grossAmount * (data.commission_pct / 100);
    const netAmount = grossAmount - commission;

    const txn: Transaction = {
      txn_id: `TXN-MND-2026-${String(txnCounter++).padStart(5, '0')}`,
      token_id: data.token_id,
      farmer_id: batch.farmer_id,
      farmer_name: batch.farmer_name,
      trader_id: data.trader_id,
      trader_name: data.trader_name,
      crop: batch.crop,
      quantity_kg: qty,
      price_per_quintal: data.price_per_quintal,
      msp_at_time: mspPrice,
      total_amount: parseFloat(grossAmount.toFixed(2)),
      commission_pct: data.commission_pct,
      net_farmer_amount: parseFloat(netAmount.toFixed(2)),
      payment_mode: data.payment_mode,
      validation_status: isBelowMSP ? 'BLOCKED' : 'APPROVED',
      block_reason: isBelowMSP ? `Below MSP by ₹${(mspPrice - data.price_per_quintal).toFixed(0)}` : null,
      timestamp: new Date().toISOString(),
      tx_hash: generateTxHash(),
    };

    TRANSACTIONS.push(txn);

    if (!isBelowMSP) {
      batch.status = 'SOLD';
      batch.sale_tx_hash = txn.tx_hash;
    }

    return txn;
  },

  // ── Transport ─────────────────────────────────────────
  getAllTransportRecords: (): TransportRecord[] => TRANSPORT_RECORDS,

  getTransportByTransporter: (transporterId: string): TransportRecord[] => {
    return TRANSPORT_RECORDS.filter((t) => t.transporter_id === transporterId);
  },

  getActiveShipment: (transporterId: string): TransportRecord | null => {
    return TRANSPORT_RECORDS.find((t) => t.transporter_id === transporterId && t.status === 'IN_TRANSIT') || null;
  },

  createPickup: (data: {
    token_id: string;
    transporter_id: string;
    transporter_name: string;
    vehicle_number: string;
    bags_loaded: number;
    destination: string;
    gps: string;
  }): TransportRecord => {
    const record: TransportRecord = {
      custody_id: `CUST-TRP-2026-${String(custodyCounter++).padStart(5, '0')}`,
      token_id: data.token_id,
      transporter_id: data.transporter_id,
      transporter_name: data.transporter_name,
      vehicle_number: data.vehicle_number,
      from_entity: 'APMC Tumkur Main',
      to_entity: data.destination,
      load_timestamp: new Date().toISOString(),
      load_gps: data.gps,
      delivery_timestamp: null,
      delivery_gps: null,
      bags_loaded: data.bags_loaded,
      bags_delivered: null,
      status: 'IN_TRANSIT',
      tx_hash: generateTxHash(),
    };
    TRANSPORT_RECORDS.push(record);

    const batch = BATCHES.find((b) => b.token_id === data.token_id);
    if (batch) {
      batch.status = 'IN_TRANSIT';
      batch.transport_tx_hash = record.tx_hash;
    }

    return record;
  },

  confirmDelivery: (custodyId: string, bagsDelivered: number, gps: string): TransportRecord | null => {
    const record = TRANSPORT_RECORDS.find((t) => t.custody_id === custodyId);
    if (!record) return null;
    record.delivery_timestamp = new Date().toISOString();
    record.delivery_gps = gps;
    record.bags_delivered = bagsDelivered;
    record.status = 'DELIVERED';

    const batch = BATCHES.find((b) => b.token_id === record.token_id);
    if (batch) batch.status = 'DELIVERED';

    return record;
  },

  // ── Processing ────────────────────────────────────────
  getAllProcessingRecords: (): ProcessingRecord[] => PROCESSING_RECORDS,

  getProcessingByProcessor: (processorId: string): ProcessingRecord[] => {
    return PROCESSING_RECORDS.filter((p) => p.processor_id === processorId);
  },

  recordIntake: (data: {
    source_token_id: string;
    processor_id: string;
    processor_name: string;
    fssai_license: string;
    received_qty_kg: number;
    process_type: string;
  }): ProcessingRecord => {
    const record: ProcessingRecord = {
      batch_id: `PROC-BATCH-${String(procCounter++).padStart(3, '0')}`,
      source_token_id: data.source_token_id,
      processed_token_id: null,
      processor_id: data.processor_id,
      processor_name: data.processor_name,
      fssai_license: data.fssai_license,
      input_qty_kg: data.received_qty_kg,
      output_qty_kg: null,
      yield_pct: null,
      process_type: data.process_type,
      output_product: null,
      intake_date: new Date().toISOString(),
      output_date: null,
      status: 'IN_PROCESS',
      tx_hash: null,
    };
    PROCESSING_RECORDS.push(record);

    const batch = BATCHES.find((b) => b.token_id === data.source_token_id);
    if (batch) batch.status = 'AT_PROCESSOR';

    return record;
  },

  recordOutput: (batchId: string, data: {
    output_qty_kg: number;
    output_product: string;
  }): ProcessingRecord | null => {
    const record = PROCESSING_RECORDS.find((p) => p.batch_id === batchId);
    if (!record) return null;

    record.output_qty_kg = data.output_qty_kg;
    record.yield_pct = parseFloat(((data.output_qty_kg / record.input_qty_kg) * 100).toFixed(1));
    record.output_product = data.output_product;
    record.output_date = new Date().toISOString();
    record.status = 'COMPLETE';
    record.tx_hash = generateTxHash();

    const crop = BATCHES.find((b) => b.token_id === record.source_token_id)?.crop || 'PROC';
    record.processed_token_id = `${crop.toUpperCase()}-FLOUR-TK-2026-${String(procCounter).padStart(3, '0')}`;

    const batch = BATCHES.find((b) => b.token_id === record.source_token_id);
    if (batch) batch.processing_tx_hash = record.tx_hash;

    return record;
  },

  // ── QC ────────────────────────────────────────────────
  getAllCertifications: (): QCCertification[] => QC_CERTIFICATIONS,

  getCertificationsByInspector: (inspectorId: string): QCCertification[] => {
    return QC_CERTIFICATIONS.filter((c) => c.inspector_id === inspectorId);
  },

  getPendingInspections: (): HarvestBatch[] => {
    const certifiedTokens = new Set(QC_CERTIFICATIONS.map((c) => c.token_id));
    return BATCHES.filter((b) => 
      (b.status === 'VERIFIED' || b.status === 'SOLD' || b.status === 'DELIVERED') && 
      !certifiedTokens.has(b.token_id)
    );
  },

  submitCertification: (data: {
    token_id: string;
    inspector_id: string;
    inspector_name: string;
    grade: string;
    moisture_pct: number;
    test_results: Record<string, any>;
    notes: string;
  }): QCCertification => {
    const cert: QCCertification = {
      cert_id: `QC-CERT-${String(qcCounter++).padStart(3, '0')}`,
      token_id: data.token_id,
      inspector_id: data.inspector_id,
      inspector_name: data.inspector_name,
      grade: data.grade,
      moisture_pct: data.moisture_pct,
      test_results: data.test_results,
      notes: data.notes,
      certification_date: new Date().toISOString(),
      tx_hash: generateTxHash(),
    };
    QC_CERTIFICATIONS.push(cert);

    const batch = BATCHES.find((b) => b.token_id === data.token_id);
    if (batch) {
      batch.qc_tx_hash = cert.tx_hash;
      if (data.grade === 'Reject') {
        batch.status = 'QC_REJECTED';
      }
    }

    return cert;
  },

  // ── Retail ────────────────────────────────────────────
  getAllRetailStocks: (): RetailStock[] => RETAIL_STOCKS,

  getStockByRetailer: (retailerId: string): RetailStock[] => {
    return RETAIL_STOCKS.filter((s) => s.retailer_id === retailerId);
  },

  receiveStock: (data: {
    processed_token_id: string;
    product_name: string;
    retailer_id: string;
    store_name: string;
    received_qty_kg: number;
    retail_price_per_kg: number;
    origin_farm_token: string;
  }): RetailStock => {
    const stock: RetailStock = {
      retail_id: `RET-STOCK-${String(retailCounter++).padStart(3, '0')}`,
      processed_token_id: data.processed_token_id,
      product_name: data.product_name,
      retailer_id: data.retailer_id,
      store_name: data.store_name,
      received_qty_kg: data.received_qty_kg,
      retail_price_per_kg: data.retail_price_per_kg,
      consumer_qr_url: null,
      intake_date: new Date().toISOString(),
      origin_farm_token: data.origin_farm_token,
    };
    RETAIL_STOCKS.push(stock);

    const batch = BATCHES.find((b) => b.token_id === data.origin_farm_token);
    if (batch) batch.status = 'AT_RETAILER';

    return stock;
  },

  generateConsumerQR: (retailId: string): string => {
    const stock = RETAIL_STOCKS.find((s) => s.retail_id === retailId);
    if (stock) {
      stock.consumer_qr_url = `https://verifarm.in/verify/${stock.processed_token_id}`;
      return stock.consumer_qr_url;
    }
    return '';
  },

  // ── MSP ───────────────────────────────────────────────
  getMSPRates: (): MSPRate[] => MSP_RATES,

  getMSPForCrop: (crop: string): number => {
    const rate = MSP_RATES.find((m) => m.crop === crop);
    return rate?.price || 0;
  },

  // ── Anomaly Flags ─────────────────────────────────────
  getAllFlags: (): AnomalyFlag[] => ANOMALY_FLAGS,

  getOpenFlags: (): AnomalyFlag[] => {
    return ANOMALY_FLAGS.filter((f) => f.status === 'OPEN');
  },

  // ── Stats ─────────────────────────────────────────────
  getOperatorStats: (operatorId: string) => {
    const todayBatches = BATCHES.filter((b) => b.verified_by_id === operatorId || b.mandi_id === 'MANDI-TMK-1');
    const verified = todayBatches.filter((b) => b.verified_qty_kg !== null);
    const mismatches = verified.filter((b) => (b.variation_pct || 0) > 7);
    const totalWeighed = verified.reduce((sum, b) => sum + (b.verified_qty_kg || 0), 0);
    return {
      batchesToday: todayBatches.length,
      weighedToday: `${(totalWeighed / 1000).toFixed(1)}t`,
      mismatches: mismatches.length,
      qrPrinted: verified.length,
      pendingCount: todayBatches.filter((b) => b.status === 'DECLARED').length,
    };
  },

  getTraderStats: (traderId: string) => {
    const traderTxns = TRANSACTIONS.filter((t) => t.trader_id === traderId);
    const todayVolume = traderTxns.reduce((sum, t) => sum + t.total_amount, 0);
    const blockedToday = traderTxns.filter((t) => t.validation_status === 'BLOCKED');
    return {
      todayVolume: `₹${(todayVolume / 1000).toFixed(1)}K`,
      transactionCount: traderTxns.length,
      blockedCount: blockedToday.length,
    };
  },

  getTransporterStats: (transporterId: string) => {
    const trips = TRANSPORT_RECORDS.filter((t) => t.transporter_id === transporterId);
    const completedThisMonth = trips.filter((t) => t.status === 'DELIVERED');
    return {
      tripsThisMonth: completedThisMonth.length,
      activeShipments: trips.filter((t) => t.status === 'IN_TRANSIT').length,
    };
  },

  getProcessorStats: (processorId: string) => {
    const records = PROCESSING_RECORDS.filter((p) => p.processor_id === processorId);
    const active = records.filter((p) => p.status === 'IN_PROCESS');
    const completed = records.filter((p) => p.status === 'COMPLETE' && p.yield_pct);
    const avgYield = completed.length > 0
      ? completed.reduce((sum, p) => sum + (p.yield_pct || 0), 0) / completed.length
      : 0;
    return {
      activeBatches: active.length,
      avgYield: `${avgYield.toFixed(1)}%`,
    };
  },

  getRetailerStats: (retailerId: string) => {
    const stocks = RETAIL_STOCKS.filter((s) => s.retailer_id === retailerId);
    return {
      stockItems: stocks.length,
      qrScansToday: 12, // Mock value
    };
  },

  getQCStats: (inspectorId: string) => {
    const certs = QC_CERTIFICATIONS.filter((c) => c.inspector_id === inspectorId);
    const pending = MockDataService.getPendingInspections();
    return {
      awaitingInspection: pending.length,
      certifiedThisMonth: certs.length,
    };
  },

  // ── Provenance ────────────────────────────────────────
  getFullProvenance: (tokenId: string) => {
    const batch = BATCHES.find((b) => b.token_id === tokenId);
    if (!batch) return null;

    const farmer = FARMERS.find((f) => f.farmer_id === batch.farmer_id);
    const txn = TRANSACTIONS.find((t) => t.token_id === tokenId);
    const transport = TRANSPORT_RECORDS.find((t) => t.token_id === tokenId);
    const processing = PROCESSING_RECORDS.find((p) => p.source_token_id === tokenId);
    const qc = QC_CERTIFICATIONS.find((c) => c.token_id === tokenId);
    const retail = processing?.processed_token_id
      ? RETAIL_STOCKS.find((s) => s.processed_token_id === processing.processed_token_id)
      : null;

    return {
      batch,
      farmer,
      transaction: txn || null,
      transport: transport || null,
      processing: processing || null,
      qc: qc || null,
      retail: retail || null,
      stages: {
        created: true,
        verified: !!batch.verified_qty_kg,
        sold: !!txn,
        transported: !!transport,
        processed: !!processing?.output_date,
        qcCertified: !!qc,
        atRetailer: !!retail,
      },
    };
  },

  // ── Utilities ─────────────────────────────────────────
  generateTxHash,
  shortHash,
};

export default MockDataService;
