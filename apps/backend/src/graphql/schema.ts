export const typeDefs = `#graphql
  type Transaction {
    txn_id: String
    crop: String
    quantity_kg: Float
    price_per_quintal: Float
    msp_at_time: Float
    validation_status: String
    farmer_id: String
    trader_id: String
    timestamp: String
  }

  type Farmer {
    farmer_id: String
    name: String
    crop_types: [String]
    trust_score: Float
    trust_badge: String
    status: String
  }

  type AnomalyFlag {
    flag_id: String
    type: String
    entity_id: String
    severity: String
    detail: String
    recommended_action: String
    status: String
    created_at: String
  }

  type AuditFarmer {
    farmer_id: String
    name: String
    farm_location: String
    crop_types: [String]
    trust_score: Float
  }

  type AuditHarvestToken {
    token_id: String
    declared_qty_kg: Float
    verified_qty_kg: Float
    variation_pct: Float
    status: String
  }

  type AuditTransaction {
    txn_id: String
    price_per_quintal: Float
    msp_at_time: Float
    validation_status: String
    net_farmer_amount: Float
  }

  type AuditCustody {
    custody_id: String
    vehicle_number: String
    bags_loaded: Int
    bags_delivered: Int
    route_deviation: Boolean
  }

  type AuditProcessing {
    batch_id: String
    input_qty_kg: Float
    output_qty_kg: Float
    yield_pct: Float
    fssai_license: String
  }

  type AuditRetail {
    retail_id: String
    retail_price_per_kg: Float
    store_location: String
  }

  type AuditTrail {
    farmer: AuditFarmer
    harvestToken: AuditHarvestToken
    transaction: AuditTransaction
    custody: [AuditCustody]
    processing: AuditProcessing
    retail: AuditRetail
  }

  input TransactionFilter {
    district: String
    dateFrom: String
    dateTo: String
  }

  input FarmerFilter {
    district: String
    crop: String
  }

  input FlagFilter {
    severity: String
    type: String
  }

  type Query {
    transactions(filter: TransactionFilter): [Transaction]
    farmers(filter: FarmerFilter): [Farmer]
    anomalyFlags(filter: FlagFilter): [AnomalyFlag]
    auditTrail(tokenId: String!): AuditTrail
  }
`;
