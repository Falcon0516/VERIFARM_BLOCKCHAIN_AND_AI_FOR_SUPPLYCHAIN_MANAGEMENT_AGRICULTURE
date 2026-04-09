export const FABRIC_CONFIG = {
  walletPath: process.env.FABRIC_WALLET_PATH || '../../blockchain/wallet',
  connectionProfilePath: process.env.FABRIC_CCP_PATH || '../../blockchain/network/connection-profile.json',
  channelName: process.env.FABRIC_CHANNEL || 'verifarm-agrichain-channel',
  // Different endpoints depending on the executing role (Defaults to Gov initially)
  mspId: process.env.FABRIC_MSP_ID || 'GovernmentOrgMSP',
  asLocalhost: true
};
