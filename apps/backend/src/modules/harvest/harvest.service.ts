import { prisma } from '../../config/database';
import { generateTokenID } from '../../utils/id-generator';
import { CacheService } from '../../services/cache.service';
import { logger } from '../../utils/logger';

export class HarvestService {
  static async declareHarvest(data: any) {
    // 1. Validate farmer
    const farmer = await prisma.farmer.findUnique({
      where: { farmer_id: data.farmerID }
    });
    if (!farmer || farmer.status !== 'ACTIVE') {
      throw new Error('Invalid or inactive farmer');
    }

    // 2. Calculate quantity
    const declaredQtyKg = data.declaredBags * data.kgPerBag;

    // 3. Generate token
    const year = new Date(data.harvestDate).getFullYear();
    const count = await prisma.harvestToken.count({ where: { crop: data.crop } });
    const tokenID = generateTokenID(data.crop, year, count + 1);

    // 4. Dummy QR URL logic (Mocking S3 upload logic)
    const qrText = `https://verify.verifarm.in/${tokenID}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrText)}`;

    // 5. Store in DB
    const token = await prisma.harvestToken.create({
      data: {
        token_id: tokenID,
        farmer_id: data.farmerID,
        crop: data.crop,
        declared_qty_kg: declaredQtyKg,
        harvest_date: new Date(data.harvestDate),
        location: data.location,
        district: data.district,
        season: data.season,
        qr_code_url: qrCodeUrl,
        status: 'DECLARED',
      }
    });

    // 6. Submit to HarvestTokenChaincode.CreateHarvestToken (Mock log)
    logger.info(`[Blockchain] Emitted CreateHarvestToken for ${tokenID}`);

    return {
      token_id: tokenID,
      qr_code_url: qrCodeUrl,
      declared_qty_kg: declaredQtyKg
    };
  }

  static async verifyHarvest(data: any) {
    const token = await prisma.harvestToken.findUnique({ where: { token_id: data.tokenID } });
    if (!token) throw new Error('Token not found');
    if (token.status !== 'DECLARED') throw new Error('Token is already verified or sold');

    const variationPct = ((data.verifiedQtyKg - token.declared_qty_kg) / token.declared_qty_kg) * 100;

    const updated = await prisma.harvestToken.update({
      where: { id: token.id },
      data: {
        verified_qty_kg: data.verifiedQtyKg,
        variation_pct: variationPct,
        verified_by_id: data.operatorID,
        mandi_id: data.mandiID,
        status: 'VERIFIED'
      }
    });

    // Blockchain verify mock
    logger.info(`[Blockchain] Emitted VerifyHarvestToken for ${token.token_id} with variation ${variationPct.toFixed(2)}%`);

    // Invalidate caches
    await CacheService.invalidateToken(token.token_id);

    // Dummy label PDF mock
    const pdfUrl = `https://saathi-vehicle-photos.s3.ap-south-1.amazonaws.com/labels/${token.token_id}.pdf`;

    return {
      variation_pct: variationPct,
      status: 'VERIFIED',
      qr_labels_pdf_url: pdfUrl
    };
  }

  static async getHarvestToken(tokenID: string) {
    let token = await CacheService.getCachedToken(tokenID);
    if (!token) {
      token = await prisma.harvestToken.findUnique({
        where: { token_id: tokenID },
        include: { farmer: { select: { name: true, trust_score: true } } }
      });
      if (!token) throw new Error('Token not found');
      await CacheService.cacheToken(tokenID, token);
    }
    return token;
  }

  static async generateLabels(tokenID: string) {
    const token = await prisma.harvestToken.findUnique({
      where: { token_id: tokenID },
      include: { farmer: { select: { name: true } } }
    });

    if (!token) throw new Error('Token not found');

    // Return dummy PDF label path for testing
    return {
      url: `https://saathi-vehicle-photos.s3.ap-south-1.amazonaws.com/labels/${tokenID}.pdf`,
      filename: `labels-${tokenID}.pdf`,
      metadata: {
        batchId: tokenID,
        farmerName: token.farmer?.name.slice(0, 5) + '***',
        harvestDate: token.harvest_date
      }
    };
  }
}
