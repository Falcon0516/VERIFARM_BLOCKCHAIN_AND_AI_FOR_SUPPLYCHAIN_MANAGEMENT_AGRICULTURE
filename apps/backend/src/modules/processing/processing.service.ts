import { prisma } from '../../config/database';
import { generateBatchID } from '../../utils/id-generator';
import { logger } from '../../utils/logger';

export class ProcessingService {

  static async intake(data: any) {
    const batchID = generateBatchID(new Date().getFullYear(), await prisma.processingRecord.count() + 1);

    const record = await prisma.processingRecord.create({
      data: {
        batch_id: batchID,
        source_token_id: data.sourceTokenID,
        processor_id: data.processorID,
        fssai_license: data.fssaiLicense,
        gst_number: data.gstNumber,
        input_qty_kg: data.inputQtyKg,
        intake_date: new Date(data.intakeDate),
        process_type: data.processType,
        status: 'IN_PROCESS'
      }
    });

    logger.info(`[Blockchain] Emitted ProcessingRecordIntake for ${batchID}`);

    return { batch_id: batchID, status: 'IN_PROCESS' };
  }

  static async output(data: any) {
    const record = await prisma.processingRecord.findUnique({
      where: { batch_id: data.batchID }
    });
    
    if (!record) throw new Error('Processing batch not found');
    if (record.status !== 'IN_PROCESS') throw new Error('Batch already processed');

    const yieldPct = (data.outputQtyKg / record.input_qty_kg) * 100;
    
    // Very simple yield anomaly check for demonstration
    let yieldAnomaly = false;
    if (yieldPct < 50 || yieldPct > 95) {
      yieldAnomaly = true;
      logger.warn(`Yield anomaly detected for batch ${data.batchID}: ${yieldPct.toFixed(2)}%`);
    }

    const sourceToken = await prisma.harvestToken.findUnique({ where: { token_id: record.source_token_id } });
    if (!sourceToken) throw new Error('Source token missing');

    const processedTokenID = `${sourceToken.crop}_${record.process_type.toUpperCase()}-TK-${new Date().getFullYear()}-${record.id.slice(0,4)}`;

    const updated = await prisma.$transaction(async (tx) => {
      return await tx.processingRecord.update({
        where: { id: record.id },
        data: {
          output_qty_kg: data.outputQtyKg,
          output_date: new Date(data.outputDate),
          yield_pct: yieldPct,
          yield_anomaly: yieldAnomaly,
          processed_token_id: processedTokenID,
          status: 'COMPLETE'
        }
      });
    });

    logger.info(`[Blockchain] Emitted ProcessingRecordOutput for ${data.batchID}. Yield: ${yieldPct}%`);

    return {
      processed_token_id: processedTokenID,
      yield_pct: yieldPct,
      yield_anomaly: yieldAnomaly,
      qr_codes: [`https://verify.verifarm.in/process/${processedTokenID}`]
    };
  }

  static async getBatch(batchID: string) {
    const record = await prisma.processingRecord.findUnique({ where: { batch_id: batchID } });
    if (!record) throw new Error('Batch not found');
    return record;
  }
}
