import { getNetwork } from '../gateway';

export class TrustScoreContract {
  static async getScore(entityID: string): Promise<any> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('trust-score');
    
    const resultBytes = await contract.evaluateTransaction('GetScore', entityID);
    return JSON.parse(resultBytes.toString('utf8'));
  }
}
