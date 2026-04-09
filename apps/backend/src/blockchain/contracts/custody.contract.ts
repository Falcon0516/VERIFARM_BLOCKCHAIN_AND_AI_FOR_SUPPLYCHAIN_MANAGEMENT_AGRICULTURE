import { getNetwork } from '../gateway';

export class CustodyContract {
  static async transferToTransporter(custodyData: any): Promise<void> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('custody-transfer');
    
    await contract.submitTransaction(
      'TransferToTransporter',
      custodyData.custodyID,
      custodyData.tokenID,
      custodyData.fromEntity,
      custodyData.transporterID,
      custodyData.vehicleNumber,
      custodyData.vehiclePhotoHash || '',
      custodyData.loadGPS,
      custodyData.expectedDestGPS || '',
      custodyData.bagsLoaded.toString()
    );
  }
}
