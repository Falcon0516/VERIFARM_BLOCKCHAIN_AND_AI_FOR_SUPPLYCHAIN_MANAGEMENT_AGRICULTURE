#!/bin/bash
# test-chaincode.sh
# Invokes and queries the VeriFarm chaincodes using the peer CLI to verify logic

export PATH=${PWD}/../../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../network
ORDERER_CA=${PWD}/../network/crypto-config/ordererOrganizations/gov.verifarm.in/orderers/orderer1.gov.verifarm.in/msp/tlscacerts/tlsca.gov.verifarm.in-cert.pem

# Admin env for Gov Peer
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="GovernmentOrgMSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/../network/crypto-config/peerOrganizations/gov.verifarm.in/peers/peer0.gov.verifarm.in/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/../network/crypto-config/peerOrganizations/gov.verifarm.in/users/Admin@gov.verifarm.in/msp
export CORE_PEER_ADDRESS=localhost:7051

CHANNEL="verifarm-agrichain-channel"

echo "======================================"
echo "    TESTING chaincode: farmer-identity"
echo "======================================"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --tls --cafile $ORDERER_CA -C $CHANNEL -n farmer-identity -c '{"function":"InitLedger","Args":[]}'
sleep 3
peer chaincode query -C $CHANNEL -n farmer-identity -c '{"function":"GetFarmer","Args":["KA-TMK-20345"]}'

echo "======================================"
echo "    TESTING chaincode: harvest-token"
echo "======================================"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --tls --cafile $ORDERER_CA -C $CHANNEL -n harvest-token -c '{"function":"CreateHarvestToken","Args":["RAGI-TK-2026-001","KA-TMK-20345","Ragi","150.5","2026-04-10T00:00:00Z","Tumkur","HASH123","Tumkur District","Kharif"]}'
sleep 3
peer chaincode query -C $CHANNEL -n harvest-token -c '{"function":"GetHarvestToken","Args":["RAGI-TK-2026-001"]}'

echo "======================================"
echo "    TESTING chaincode: mandi-transaction"
echo "======================================"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --tls --cafile $ORDERER_CA -C $CHANNEL -n mandi-transaction -c '{"function":"InitiateTransaction","Args":["TXN-001","RAGI-TK-2026-001","KA-TMK-20345","TRADER-99","MANDI-10","Ragi","Tumkur"]}'
sleep 3
peer chaincode query -C $CHANNEL -n mandi-transaction -c '{"function":"GetTransaction","Args":["TXN-001"]}'

echo "======================================"
echo "    TESTING chaincode: custody-transfer"
echo "======================================"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --tls --cafile $ORDERER_CA -C $CHANNEL -n custody-transfer -c '{"function":"TransferToTransporter","Args":["CUST-1001","RAGI-TK-2026-001","MANDI-10","TRANS-44","KA-01-AB-1234","IPFSHASH","12.9716,77.5946","12.2958,76.6394","50"]}'
sleep 3
peer chaincode query -C $CHANNEL -n custody-transfer -c '{"function":"GetCustodyRecord","Args":["CUST-1001"]}'

echo "======================================"
echo "    TESTING chaincode: processing"
echo "======================================"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --tls --cafile $ORDERER_CA -C $CHANNEL -n processing -c '{"function":"InitYieldConfig","Args":[]}'
sleep 3
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --tls --cafile $ORDERER_CA -C $CHANNEL -n processing -c '{"function":"RecordIntake","Args":["PROC-2201","RAGI-TK-2026-001","PROC-01","FSSAI-098","GST-111","100.0","2026-04-15","Milling","Ragi"]}'
sleep 3
peer chaincode query -C $CHANNEL -n processing -c '{"function":"GetProcessingRecord","Args":["PROC-2201"]}'

echo "======================================"
echo "    TESTING chaincode: trust-score"
echo "======================================"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer1.gov.verifarm.in --tls --cafile $ORDERER_CA -C $CHANNEL -n trust-score -c '{"function":"InitializeScore","Args":["KA-TMK-20345","FARMER"]}'
sleep 3
peer chaincode query -C $CHANNEL -n trust-score -c '{"function":"GetScore","Args":["KA-TMK-20345"]}'

echo "======================================"
echo " All chaincode invocation tests sent."
echo " Check peer logs or use queries to verify output."
echo "======================================"
