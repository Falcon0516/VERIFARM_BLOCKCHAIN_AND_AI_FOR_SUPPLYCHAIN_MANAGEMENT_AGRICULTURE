import { getNetwork } from '../gateway';

export class ProcessingContract {
  static async recordIntake(data: any): Promise<void> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('processing');
    
    await contract.submitTransaction(
      'RecordIntake',
      data.batchID,
      data.sourceTokenID,
      data.processorID,
      data.fssaiLicense,
      data.gstNumber,
      data.inputQtyKg.toString(),
      data.intakeDate,
      data.processType,
      data.crop
    );
  }
}
