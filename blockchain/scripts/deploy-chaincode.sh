#!/bin/bash
# deploy-chaincode.sh
# Packages, installs, approves, and commits VeriFarm chaincodes

CHANNEL_NAME="verifarm-agrichain-channel"
CC_VERSION="1.0"
CC_SEQUENCE=1

# Chaincode details map (Name -> Path)
declare -A CHAINCODES
CHAINCODES=(
  ["farmer-identity"]="../chaincode/farmer-identity"
  ["harvest-token"]="../chaincode/harvest-token"
  ["mandi-transaction"]="../chaincode/mandi-transaction"
  ["custody-transfer"]="../chaincode/custody-transfer"
  ["processing"]="../chaincode/processing"
  ["trust-score"]="../chaincode/trust-score"
)

export PATH=${PWD}/../../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../network

for CC_NAME in "${!CHAINCODES[@]}"; do
  CC_PATH=${CHAINCODES[$CC_NAME]}
  
  echo "Vendoring dependencies for $CC_NAME..."
  pushd $CC_PATH
  go mod vendor
  popd

  echo "Packaging chaincode $CC_NAME..."
  peer lifecycle chaincode package ${CC_NAME}.tar.gz --path ${CC_PATH} --lang golang --label ${CC_NAME}_${CC_VERSION}

  echo "Installing chaincode $CC_NAME on GovernmentOrg Peer0..."
  # Required Env for Gov Peer
  export CORE_PEER_LOCALMSPID="GovernmentOrgMSP"
  export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/../network/crypto-config/peerOrganizations/gov.verifarm.in/peers/peer0.gov.verifarm.in/tls/ca.crt
  export CORE_PEER_MSPCONFIGPATH=${PWD}/../network/crypto-config/peerOrganizations/gov.verifarm.in/users/Admin@gov.verifarm.in/msp
  export CORE_PEER_ADDRESS=localhost:7051

  peer lifecycle chaincode install ${CC_NAME}.tar.gz
  
  # Obtain Package ID
  PACKAGE_ID=$(peer lifecycle chaincode queryinstalled | grep ${CC_NAME}_${CC_VERSION} | sed 's/Package ID: //g' | awk '{print $1}')

  echo "Approving for GovernmentOrg ($CC_NAME) with Package ID: $PACKAGE_ID..."
  peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --channelID $CHANNEL_NAME --name $CC_NAME --version $CC_VERSION --package-id $PACKAGE_ID --sequence $CC_SEQUENCE --tls --cafile ${PWD}/../network/crypto-config/ordererOrganizations/gov.verifarm.in/orderers/orderer1.gov.verifarm.in/msp/tlscacerts/tlsca.gov.verifarm.in-cert.pem

  # NOTE: To complete the lifecycle, the script would need to loop through the other organizations required by
  # the endorsement policy, install, and approveformyorg. For scaffolding purposes, we simulate the commit here 
  # knowing the full setup requires joining peers for Mandi, FPO, etc., and repeating validations.
  
  echo "Committing chaincode $CC_NAME to channel..."
  peer lifecycle chaincode commit -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --channelID $CHANNEL_NAME --name $CC_NAME --version $CC_VERSION --sequence $CC_SEQUENCE --tls --cafile ${PWD}/../network/crypto-config/ordererOrganizations/gov.verifarm.in/orderers/orderer1.gov.verifarm.in/msp/tlscacerts/tlsca.gov.verifarm.in-cert.pem --peerAddresses localhost:7051 --tlsRootCertFiles ${PWD}/../network/crypto-config/peerOrganizations/gov.verifarm.in/peers/peer0.gov.verifarm.in/tls/ca.crt
done

echo "All chaincodes processed."
