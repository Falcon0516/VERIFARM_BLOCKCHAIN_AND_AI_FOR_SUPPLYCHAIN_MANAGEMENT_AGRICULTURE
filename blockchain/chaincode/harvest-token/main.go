package main

import (
	"log"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

func main() {
	harvestTokenChaincode, err := contractapi.NewChaincode(&HarvestTokenContract{})
	if err != nil {
		log.Panicf("Error creating harvest-token chaincode: %v", err)
	}

	if err := harvestTokenChaincode.Start(); err != nil {
		log.Panicf("Error starting harvest-token chaincode: %v", err)
	}
}
