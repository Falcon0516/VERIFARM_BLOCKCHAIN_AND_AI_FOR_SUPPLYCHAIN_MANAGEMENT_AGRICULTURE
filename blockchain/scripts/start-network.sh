#!/bin/bash
# start-network.sh
# Bootstraps the VeriFarm Fabric network

export PATH=${PWD}/../../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../network
CHANNEL_NAME="verifarm-agrichain-channel"

# Setup tools if not present - we assume cryptogen and configtxgen exist or will be downloaded.
echo "Creating cryptography materials..."
cryptogen generate --config=../network/crypto-config.yaml --output="../network/crypto-config"

echo "Creating genesis block..."
mkdir -p ../network/system-genesis-block
configtxgen -profile VeriFarmGenesis -channelID system-channel -outputBlock ../network/system-genesis-block/genesis.block
if [ "$?" -ne 0 ]; then
  echo "Failed to generate genesis block..."
  exit 1
fi

echo "Creating channel configuration transaction..."
mkdir -p ../network/channel-artifacts
configtxgen -profile VeriFarmChannel -outputCreateChannelTx ../network/channel-artifacts/channel.tx -channelID $CHANNEL_NAME

echo "Starting network via docker-compose..."
cd ../../docker
docker-compose -f docker-compose.fabric.yml up -d
cd ../blockchain/scripts

sleep 5

echo "Creating channel..."
# Fabric Peer CLI requires crypto paths of Gov org to execute channel creation
export CORE_PEER_TLS_ENABLED=true
export ORDERER_CA=${PWD}/../network/crypto-config/ordererOrganizations/gov.verifarm.in/orderers/orderer1.gov.verifarm.in/msp/tlscacerts/tlsca.gov.verifarm.in-cert.pem
export CORE_PEER_LOCALMSPID="GovernmentOrgMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/../network/crypto-config/peerOrganizations/gov.verifarm.in/peers/peer0.gov.verifarm.in/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/../network/crypto-config/peerOrganizations/gov.verifarm.in/users/Admin@gov.verifarm.in/msp
export CORE_PEER_ADDRESS=localhost:7051

peer channel create -o localhost:7050 -c $CHANNEL_NAME -f ../network/channel-artifacts/channel.tx --outputBlock ../network/channel-artifacts/${CHANNEL_NAME}.block --tls --cafile $ORDERER_CA

echo "Joining peer0.gov.verifarm.in to channel..."
peer channel join -b ../network/channel-artifacts/${CHANNEL_NAME}.block

echo "Setting Anchor Peers..."
configtxgen -profile VeriFarmChannel -outputAnchorPeersUpdate ../network/channel-artifacts/GovMSPanchors.tx -channelID $CHANNEL_NAME -asOrg GovernmentOrgMSP
peer channel update -o localhost:7050 -c $CHANNEL_NAME -f ../network/channel-artifacts/GovMSPanchors.tx --tls --cafile $ORDERER_CA

echo "Network start complete. Proceed to deploy chaincode."
