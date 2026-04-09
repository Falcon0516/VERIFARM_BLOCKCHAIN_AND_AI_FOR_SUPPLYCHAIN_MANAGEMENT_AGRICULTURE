package main

import (
	"log"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

func main() {
	processingChaincode, err := contractapi.NewChaincode(&ProcessingContract{})
	if err != nil {
		log.Panicf("Error creating processing chaincode: %v", err)
	}

	if err := processingChaincode.Start(); err != nil {
		log.Panicf("Error starting processing chaincode: %v", err)
	}
}
