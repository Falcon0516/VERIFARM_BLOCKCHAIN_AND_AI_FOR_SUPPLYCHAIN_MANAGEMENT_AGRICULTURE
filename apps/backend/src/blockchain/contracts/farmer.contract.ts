import { getNetwork } from '../gateway';
import { logger } from '../../utils/logger';

export class FarmerContract {
  static async registerFarmer(farmerData: any): Promise<void> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('farmer-identity');
    
    await contract.submitTransaction(
      'RegisterFarmer',
      farmerData.farmerID,
      farmerData.aadhaarHash,
      farmerData.farmLocation,
      farmerData.surveyNumber,
      JSON.stringify(farmerData.cropTypes),
      farmerData.walletAddress,
      farmerData.talukOffice,
      farmerData.district,
      farmerData.taluk,
      farmerData.village,
      farmerData.bankAccount,
      farmerData.mobileHash
    );
    logger.info(`Successfully submitted RegisterFarmer txn for ${farmerData.farmerID}`);
  }

  static async getFarmer(farmerID: string): Promise<any> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('farmer-identity');
    
    const resultBytes = await contract.evaluateTransaction('GetFarmer', farmerID);
    return JSON.parse(resultBytes.toString('utf8'));
  }
}
