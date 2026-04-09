import { Gateway, Wallets, DefaultEventHandlerStrategies } from 'fabric-network';
import { logger } from '../utils/logger';
import * as path from 'path';
import * as fs from 'fs';
import { FABRIC_CONFIG } from '../config/fabric';

let gateway: Gateway;
let network: any;

export async function connectFabricGateway() {
  try {
    const ccpPath = path.resolve(__dirname, FABRIC_CONFIG.connectionProfilePath);
    if (!fs.existsSync(ccpPath)) {
        logger.warn(`Connection profile not found at ${ccpPath}. Continuing in mock mode (No Fabric Tx).`);
        return null; // Don't crash for backend-only testing without blockchain
    }
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    const walletPath = path.resolve(__dirname, FABRIC_CONFIG.walletPath);
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    
    // Fallback ID if actual user isn't enrolled yet in this mocked scaffold
    const identityString = 'Admin@gov.verifarm.in';

    const identity = await wallet.get(identityString);
    if (!identity) {
      logger.warn(`An identity for the user "${identityString}" does not exist in the wallet. Transactions will fail.`);
    }

    gateway = new Gateway();
    await gateway.connect(ccp, {
      wallet,
      identity: identityString,
      discovery: { enabled: true, asLocalhost: FABRIC_CONFIG.asLocalhost },
      eventHandlerOptions: {
        commitTimeout: 100,
        strategy: DefaultEventHandlerStrategies.NETWORK_SCOPE_ALLFORTX
      }
    });

    network = await gateway.getNetwork(FABRIC_CONFIG.channelName);
    logger.info(`🔗 Connected to Hyperledger Fabric Channel: ${FABRIC_CONFIG.channelName}`);
    return network;
  } catch (error) {
    logger.error('Failed to connect to Fabric Gateway:', error);
    return null;
  }
}

export function getNetwork() {
  return network;
}

export function disconnectFabric() {
  if (gateway) {
    gateway.disconnect();
    logger.info('Disconnected from Fabric Gateway');
  }
}
