package main

import (
	"log"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

func main() {
	custodyTransferChaincode, err := contractapi.NewChaincode(&CustodyTransferContract{})
	if err != nil {
		log.Panicf("Error creating custody-transfer chaincode: %v", err)
	}

	if err := custodyTransferChaincode.Start(); err != nil {
		log.Panicf("Error starting custody-transfer chaincode: %v", err)
	}
}
