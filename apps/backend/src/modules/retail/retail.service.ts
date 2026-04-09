import { prisma } from '../../config/database';
import { generateRetailID } from '../../utils/id-generator';
import { logger } from '../../utils/logger';

export class RetailService {

  static async intake(data: any) {
    // 1. Validate processed token
    const processingRecord = await prisma.processingRecord.findUnique({
      where: { processed_token_id: data.processedTokenID }
    });

    if (!processingRecord) throw new Error('Processed token not found');

    const retailID = generateRetailID(new Date().getFullYear(), await prisma.retailRecord.count() + 1);

    const record = await prisma.retailRecord.create({
      data: {
        retail_id: retailID,
        processed_token_id: data.processedTokenID,
        retailer_id: data.retailerID,
        retail_price_per_kg: 0, // Placeholder until packaging
        packaging_date: new Date(),
        store_location: data.storeLocation,
        received_qty_kg: data.receivedQtyKg,
        blockchain_synced: false,
      }
    });

    logger.info(`[Blockchain] Emitted RetailIntake for ${retailID}`);
    return { retail_id: retailID, status: 'ACTIVE' };
  }

  static async generateConsumerQr(data: any) {
    const record = await prisma.retailRecord.findFirst({
      where: { processed_token_id: data.processedTokenID, retailer_id: data.retailerID },
      orderBy: { created_at: 'desc' }
    });

    if (!record) throw new Error('Retail intake record not found');

    const consumerQrUrl = `https://verify.verifarm.in/product/${data.processedTokenID}`;
    const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(consumerQrUrl)}`;
    
    // Mock generate label
    const labelPdfUrl = `https://saathi-vehicle-photos.s3.ap-south-1.amazonaws.com/retail_labels/${record.retail_id}.pdf`;

    await prisma.retailRecord.update({
      where: { id: record.id },
      data: {
        retail_price_per_kg: data.retailPricePerKg,
        packaging_date: new Date(data.packagingDate),
        store_location: data.storeLocation,
        consumer_qr_url: qrCodeImageUrl
      }
    });

    logger.info(`[Blockchain] Emitted RetailGenerateQR for ${record.retail_id}`);

    return {
      retail_id: record.retail_id,
      consumer_qr_url: consumerQrUrl,
      label_pdf_url: labelPdfUrl
    };
  }
}
