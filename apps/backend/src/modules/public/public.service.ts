import { prisma } from '../../config/database';

export class PublicService {

  static async verifyProduct(processedTokenID: string) {
    // 1. Retail
    const retail = await prisma.retailRecord.findFirst({
      where: { processed_token_id: processedTokenID },
      orderBy: { created_at: 'desc' }
    });

    // 2. Processing
    const processing = await prisma.processingRecord.findUnique({
      where: { processed_token_id: processedTokenID }
    });

    if (!processing) throw new Error('Product not found in supply chain');

    // 3. Harvest Token & Transaction
    const harvestToken = await prisma.harvestToken.findUnique({
      where: { token_id: processing.source_token_id }
    });

    const transaction = await prisma.mandiTransaction.findUnique({
      where: { token_id: processing.source_token_id }
    });

    // 4. Farmer
    const farmer = await prisma.farmer.findUnique({
      where: { farmer_id: harvestToken?.farmer_id || '' }
    });

    // 5. Custody Records (Chain of transport)
    const custodyRecords = await prisma.custodyRecord.findMany({
      where: { token_id: processing.source_token_id },
      orderBy: { created_at: 'asc' }
    });

    // Reconstruct Consumer Verification Data
    return {
      product: {
        tokenID: processedTokenID,
        crop: harvestToken?.crop,
        packagingDate: retail?.packaging_date,
        retailPrice: retail?.retail_price_per_kg
      },
      farmer: farmer ? {
        name: farmer.name.split(' ')[0] + ' ***', // Partial name for privacy
        farmLocation: `${farmer.village}, ${farmer.taluk}`,
        harvestDate: harvestToken?.harvest_date,
        partialFarmerID: `${farmer.farmer_id.slice(0, 6)}***`
      } : null,
      mandi: transaction ? {
        mandiName: `APMC ${transaction.district}`,
        pricePerQuintal: transaction.price_per_quintal,
        mspAtTime: transaction.msp_at_time,
        fairPriceVerified: transaction.price_per_quintal >= transaction.msp_at_time
      } : null,
      transport: custodyRecords.map(r => ({
        vehicle: `***${r.vehicle_number.slice(-4)}`,
        loadDate: r.load_timestamp,
        deliveryDate: r.delivery_timestamp,
        routeGPS: [r.load_gps, r.delivery_gps].filter(Boolean)
      })),
      processing: processing ? {
        millName: `Processor ${processing.processor_id}`,
        fssaiLicense: `***${processing.fssai_license.slice(-4)}`,
        processDate: processing.intake_date,
        yieldPct: processing.yield_pct
      } : null,
      retail: retail ? {
        storeLocation: retail.store_location,
        retailPricePerKg: retail.retail_price_per_kg
      } : null,
      blockchainVerification: {
        txnID: transaction?.txn_id,
        ledgerHash: '...', // Placeholder for raw hash
        verifiedAt: new Date()
      },
      trustScores: {
        farmerScore: farmer?.trust_score || 5.0,
        traderScore: 4.8 // Mocked
      }
    };
  }

  static async getBlockchainData(processedTokenID: string) {
    return {
      transactionHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join(''),
      blockNumber: Math.floor(Math.random() * 1000000),
      explorerUrl: `https://explorer.verifarm.in/tx/${processedTokenID}`
    };
  }
}
