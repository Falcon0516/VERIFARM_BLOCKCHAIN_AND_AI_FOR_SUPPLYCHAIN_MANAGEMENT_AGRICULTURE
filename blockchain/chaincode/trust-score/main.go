package main

import (
	"log"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

func main() {
	trustScoreChaincode, err := contractapi.NewChaincode(&TrustScoreContract{})
	if err != nil {
		log.Panicf("Error creating trust-score chaincode: %v", err)
	}

	if err := trustScoreChaincode.Start(); err != nil {
		log.Panicf("Error starting trust-score chaincode: %v", err)
	}
}
