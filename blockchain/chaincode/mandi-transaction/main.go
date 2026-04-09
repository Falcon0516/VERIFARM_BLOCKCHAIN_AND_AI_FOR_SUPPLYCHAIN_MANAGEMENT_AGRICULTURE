package main

import (
	"log"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

func main() {
	mandiTransactionChaincode, err := contractapi.NewChaincode(&MandiTransactionContract{})
	if err != nil {
		log.Panicf("Error creating mandi-transaction chaincode: %v", err)
	}

	if err := mandiTransactionChaincode.Start(); err != nil {
		log.Panicf("Error starting mandi-transaction chaincode: %v", err)
	}
}
