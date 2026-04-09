# VeriFarm Blockchain Network

The core Hyperledger Fabric setup for VeriFarm.

## Network Topology
- **Orderer**: Raft consensus (3 nodes) on `gov.verifarm.in`
- **Organizations**: 6 distinct orgs representing segments of the agricultural supply chain (Government, Mandi, FPO, Transporters, Processors, Retailers).
- **State DB**: CouchDB for rich querying per peer.

## Smart Contracts (Chaincodes)
1. **farmer-identity**: Manages farmer registrations and status.
2. **harvest-token**: Manages yield tokens. Evaluates harvest verification tolerance.
3. **mandi-transaction**: Enforces Minimum Support Price (MSP) rules.
4. **custody-transfer**: GPS Haversine deviation checking tracking produce.
5. **processing**: Enforces valid yield bounds based on crop type.
6. **trust-score**: Master ledger holding trust reputation.

## Bootstrapping
1. Generate Math & Deploy Network:
   ```bash
   cd scripts
   ./start-network.sh
   ```
2. Deploy Smart Contracts:
   ```bash
   ./deploy-chaincode.sh
   ```
3. Test Logic:
   ```bash
   ./test-chaincode.sh
   ```
