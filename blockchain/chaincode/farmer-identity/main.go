package main

import (
	"log"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

func main() {
	farmerIdentityChaincode, err := contractapi.NewChaincode(&FarmerIdentityContract{})
	if err != nil {
		log.Panicf("Error creating farmer-identity chaincode: %v", err)
	}

	if err := farmerIdentityChaincode.Start(); err != nil {
		log.Panicf("Error starting farmer-identity chaincode: %v", err)
	}
}
