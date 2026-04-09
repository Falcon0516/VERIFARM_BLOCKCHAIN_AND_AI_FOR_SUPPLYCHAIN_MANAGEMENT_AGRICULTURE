import { getNetwork } from '../gateway';
import { logger } from '../../utils/logger';

export class HarvestContract {
  static async createHarvestToken(tokenData: any): Promise<void> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('harvest-token');
    
    await contract.submitTransaction(
      'CreateHarvestToken',
      tokenData.tokenID,
      tokenData.farmerID,
      tokenData.crop,
      tokenData.declaredQtyKg.toString(),
      tokenData.harvestDate,
      tokenData.location,
      tokenData.qrCodeHash,
      tokenData.district,
      tokenData.season
    );
    logger.info(`Successfully submitted CreateHarvestToken txn for ${tokenData.tokenID}`);
  }

  static async getHarvestToken(tokenID: string): Promise<any> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('harvest-token');
    
    const resultBytes = await contract.evaluateTransaction('GetHarvestToken', tokenID);
    return JSON.parse(resultBytes.toString('utf8'));
  }
}
