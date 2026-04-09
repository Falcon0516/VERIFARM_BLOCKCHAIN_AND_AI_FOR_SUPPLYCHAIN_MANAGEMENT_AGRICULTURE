import { prisma } from '../config/database';

export const resolvers = {
  Query: {
    transactions: async (_: any, { filter }: any) => {
      const where: any = {};
      if (filter?.district) where.district = filter.district;
      // Convert timestamps if present
      if (filter?.dateFrom || filter?.dateTo) {
        where.timestamp = {};
        if (filter.dateFrom) where.timestamp.gte = new Date(filter.dateFrom);
        if (filter.dateTo) where.timestamp.lte = new Date(filter.dateTo);
      }
      return prisma.mandiTransaction.findMany({ where, orderBy: { timestamp: 'desc' }, take: 50 });
    },

    farmers: async (_: any, { filter }: any) => {
      const where: any = {};
      if (filter?.district) where.district = filter.district;
      if (filter?.crop) where.crop_types = { has: filter.crop };
      return prisma.farmer.findMany({ where, take: 50 });
    },

    anomalyFlags: async (_: any, { filter }: any) => {
      const where: any = {};
      if (filter?.severity) where.severity = filter.severity;
      if (filter?.type) where.type = filter.type;
      return prisma.anomalyFlag.findMany({ where, orderBy: { created_at: 'desc' }, take: 50 });
    },

    auditTrail: async (_: any, { tokenId }: any) => {
      // Very basic fetch mirroring the PublicService Logic
      const harvestToken = await prisma.harvestToken.findUnique({ where: { token_id: tokenId } });
      if (!harvestToken) throw new Error('Token not found');

      const farmer = await prisma.farmer.findUnique({ where: { farmer_id: harvestToken.farmer_id } });
      const transaction = await prisma.mandiTransaction.findUnique({ where: { token_id: tokenId } });
      const custody = await prisma.custodyRecord.findMany({ where: { token_id: tokenId } });
      
      const processing = await prisma.processingRecord.findFirst({ where: { source_token_id: tokenId } });
      const retail = processing ? await prisma.retailRecord.findFirst({ where: { processed_token_id: processing.processed_token_id || '' } }) : null;

      return {
        farmer,
        harvestToken,
        transaction,
        custody,
        processing,
        retail
      };
    }
  }
};
