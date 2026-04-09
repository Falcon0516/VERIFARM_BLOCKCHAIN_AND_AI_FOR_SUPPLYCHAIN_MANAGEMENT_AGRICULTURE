import { getNetwork } from '../gateway';

export class TransactionContract {
  static async initiateTransaction(txnData: any): Promise<void> {
    const network = getNetwork();
    if (!network) throw new Error('Fabric network not connected');
    const contract = network.getContract('mandi-transaction');
    await contract.submitTransaction(
      'InitiateTransaction',
      txnData.txnID,
      txnData.tokenID,
      txnData.farmerID,
      txnData.traderID,
      txnData.mandiID,
      txnData.crop,
      txnData.district
    );
  }

  static async recordPrice(txnID: string, price: number, msp: number, mandiAvg: number): Promise<void> {
    const network = getNetwork();
    const contract = network.getContract('mandi-transaction');
    await contract.submitTransaction('RecordPrice', txnID, price.toString(), msp.toString(), mandiAvg.toString());
  }
}
