// ═══════════════════════════════════════════════════════════════
// @verifarm/shared-types — Core data models for VeriFarm
// All TypeScript interfaces shared across the monorepo
// ═══════════════════════════════════════════════════════════════

// ─── ENUMS / UNION TYPES ─────────────────────────────────────

export type CropType = 'Ragi' | 'Tomato' | 'Turmeric' | 'Rice' | 'Mango';

export type EntityType =
  | 'FARMER'
  | 'TRADER'
  | 'TRANSPORTER'
  | 'PROCESSOR'
  | 'RETAILER'
  | 'MANDI'
  | 'WAREHOUSE'
  | 'QUALITY_INSPECTOR'
  | 'BATCH';

export type AnomalyType =
  | 'BELOW_MSP_PATTERN'
  | 'QUANTITY_SPIKE'
  | 'COMMISSION_SUPPRESSION'
  | 'ROUTE_DEVIATION'
  | 'YIELD_ANOMALY'
  | 'GHOST_FARMER';

export type UserRole =
  | 'FARMER'
  | 'MANDI_OPERATOR'
  | 'TRADER'
  | 'TRANSPORTER'
  | 'PROCESSOR'
  | 'RETAILER'
  | 'GOVERNMENT'
  | 'QUALITY_INSPECTOR';

// ─── FARMER IDENTITY ─────────────────────────────────────────

export interface FarmerIdentity {
  /** Format: KA-[DistrictCode]-[Number] e.g. KA-TMK-20345 */
  farmer_id: string;
  /** SHA-256 hash — NEVER raw Aadhaar */
  aadhaar_hash: string;
  farm_location: string;
  survey_number: string;
  crop_types: CropType[];
  wallet_address: string;
  /** ISO 8601 */
  registration_date: string;
  registered_office: string;
  /** 0.0 – 10.0 */
  trust_score: number;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
}

// ─── HARVEST TOKEN ────────────────────────────────────────────

export interface HarvestToken {
  /** Format: [CROP_CODE]-TK-[YEAR]-[SEQ] e.g. RAGI-TK-2026-001 */
  token_id: string;
  farmer_id: string;
  crop: CropType;
  declared_qty_kg: number;
  verified_qty_kg: number;
  variation_pct: number;
  harvest_date: string;
  location: string;
  qr_code_hash: string;
  verified_by_id: string;
  mandi_id: string;
  status: 'DECLARED' | 'VERIFIED' | 'SOLD';
  created_at: string;
}

// ─── MANDI TRANSACTION ────────────────────────────────────────

export interface MandiTransaction {
  /** Format: TXN-MND-[YEAR]-[SEQ] */
  txn_id: string;
  token_id: string;
  farmer_id: string;
  trader_id: string;
  mandi_id: string;
  quantity_kg: number;
  price_per_quintal: number;
  msp_at_time: number;
  mandi_avg_at_time: number;
  total_amount: number;
  commission_declared: number;
  net_farmer_amount: number;
  payment_mode: 'cash' | 'bank_transfer' | 'cheque' | 'upi';
  payment_ref: string;
  validation_status: 'APPROVED' | 'BLOCKED' | 'FLAGGED';
  timestamp: string;
  location: string;
}

// ─── CUSTODY RECORD ───────────────────────────────────────────

export interface CustodyRecord {
  custody_id: string;
  token_id: string;
  from_entity: string;
  to_entity: string;
  transporter_id: string;
  vehicle_number: string;
  /** IPFS hash */
  vehicle_photo_hash: string;
  load_timestamp: string;
  /** "lat,lng" */
  load_gps: string;
  delivery_timestamp: string;
  delivery_gps: string;
  bags_loaded: number;
  bags_delivered: number;
  status: 'IN_TRANSIT' | 'DELIVERED' | 'DISPUTED';
}

// ─── PROCESSING RECORD ────────────────────────────────────────

export interface ProcessingRecord {
  batch_id: string;
  source_token_id: string;
  processed_token_id: string;
  processor_id: string;
  fssai_license: string;
  input_qty_kg: number;
  output_qty_kg: number;
  yield_pct: number;
  process_type: string;
  intake_date: string;
  output_date: string;
}

// ─── RETAIL RECORD ────────────────────────────────────────────

export interface RetailRecord {
  retail_id: string;
  processed_token_id: string;
  retailer_id: string;
  retail_price_per_kg: number;
  packaging_date: string;
  store_location: string;
  consumer_qr_hash: string;
}

// ─── TRUST SCORE ──────────────────────────────────────────────

export interface TrustScore {
  entity_id: string;
  entity_type: EntityType;
  /** 0.0 – 10.0 */
  score: number;
  badge: 'TRUSTED' | 'STANDARD' | 'WATCH_LIST' | 'SUSPENDED';
  last_updated: string;
}

// ─── ANOMALY FLAG ─────────────────────────────────────────────

export interface AnomalyFlag {
  flag_id: string;
  type: AnomalyType;
  entity_id: string;
  entity_type: EntityType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  detail: string;
  recommended_action: string;
  status: 'OPEN' | 'REVIEWED' | 'ESCALATED' | 'RESOLVED';
  created_at: string;
}

// ─── API RESPONSE WRAPPER ─────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ─── CONSUMER VERIFICATION RESPONSE ──────────────────────────

export interface ConsumerVerificationData {
  product: {
    token_id: string;
    crop: CropType;
    packaging_date: string;
    retail_price: number;
  };
  farmer: {
    name: string;
    farm_location: string;
    harvest_date: string;
    partial_id: string;
  };
  mandi: {
    mandi_name: string;
    price_per_quintal: number;
    msp_at_time: number;
    fair_price_verified: boolean;
  };
  transport: {
    vehicle: string;
    load_date: string;
    delivery_date: string;
    route_gps: string[];
  };
  processing: {
    mill_name: string;
    fssai_license: string;
    process_date: string;
    yield_pct: number;
  };
  retail: {
    store_name: string;
    store_location: string;
    retail_price_per_kg: number;
  };
  blockchain_verification: {
    txn_id: string;
    ledger_hash: string;
    verified_at: string;
  };
  trust_scores: {
    farmer_score: number;
    trader_score: number;
    transporter_score: number;
  };
}
