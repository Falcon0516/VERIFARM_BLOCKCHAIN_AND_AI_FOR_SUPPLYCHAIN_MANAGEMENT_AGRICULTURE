package main

import (
	"encoding/json"
	"fmt"
	"strings"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// MandiTransactionContract manages trades inside APMC Mandis
type MandiTransactionContract struct {
	contractapi.Contract
}

type MandiTransaction struct {
	TxnID              string  `json:"txn_id"`
	TokenID            string  `json:"token_id"`
	FarmerID           string  `json:"farmer_id"`
	TraderID           string  `json:"trader_id"`
	MandiID            string  `json:"mandi_id"`
	QuantityKg         float64 `json:"quantity_kg"`
	PricePerQuintal    float64 `json:"price_per_quintal"`
	MSPAtTime          float64 `json:"msp_at_time"`
	MandiAvgAtTime     float64 `json:"mandi_avg_at_time"`
	TotalAmount        float64 `json:"total_amount"`
	CommissionDeclared float64 `json:"commission_declared"`
	NetFarmerAmount    float64 `json:"net_farmer_amount"`
	PaymentMode        string  `json:"payment_mode"` // cash, bank_transfer, cheque, upi
	PaymentRef         string  `json:"payment_ref"`
	ValidationStatus   string  `json:"validation_status"` // APPROVED, BLOCKED, FLAGGED, PENDING
	BlockReason        string  `json:"block_reason"`
	Timestamp          string  `json:"timestamp"`
	Location           string  `json:"location"`
	Crop               string  `json:"crop"`
	District           string  `json:"district"`
}

type ValidationResult struct {
	Status   string  `json:"status"`
	Reason   string  `json:"reason"`
	MinPrice float64 `json:"min_price"`
	MaxPrice float64 `json:"max_price"`
}

// InitiateTransaction begins the trade process
func (c *MandiTransactionContract) InitiateTransaction(ctx contractapi.TransactionContextInterface, txnID string, tokenID string, farmerID string, traderID string, mandiID string, crop string, district string) error {
	
	// Check if already exists
	exists, err := c.TransactionExists(ctx, txnID)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("the transaction %s already exists", txnID)
	}

	txTimestamp, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return err
	}
	timestamp := txTimestamp.AsTime().Format("2006-01-02T15:04:05Z")

	txn := MandiTransaction{
		TxnID:            txnID,
		TokenID:          tokenID,
		FarmerID:         farmerID,
		TraderID:         traderID,
		MandiID:          mandiID,
		ValidationStatus: "PENDING",
		Timestamp:        timestamp,
		Crop:             crop,
		District:         district,
	}

	txnJSON, err := json.Marshal(txn)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState("TXN-"+txnID, txnJSON)
}

// RecordPrice writes proposed prices to the txn
func (c *MandiTransactionContract) RecordPrice(ctx contractapi.TransactionContextInterface, txnID string, pricePerQuintal float64, mspAtTime float64, mandiAvgAtTime float64) error {
	txn, err := c.GetTransaction(ctx, txnID)
	if err != nil {
		return err
	}

	txn.PricePerQuintal = pricePerQuintal
	txn.MSPAtTime = mspAtTime
	txn.MandiAvgAtTime = mandiAvgAtTime

	txnJSON, err := json.Marshal(txn)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState("TXN-"+txnID, txnJSON)
}

// ValidatePrice enforces business logic for MSP and Anomaly detection
func (c *MandiTransactionContract) ValidatePrice(ctx contractapi.TransactionContextInterface, txnID string) (*ValidationResult, error) {
	txn, err := c.GetTransaction(ctx, txnID)
	if err != nil {
		return nil, err
	}

	if txn.PricePerQuintal <= 0 {
		return nil, fmt.Errorf("price per quintal has not been recorded properly")
	}

	var minPrice float64
	var maxPrice float64
	status := "APPROVED"
	reason := "Price is within acceptable range"
	emitEvent := ""

	hasMSP := false
	lowerCrop := strings.ToLower(txn.Crop)
	if lowerCrop == "ragi" || lowerCrop == "rice" || lowerCrop == "turmeric" {
		hasMSP = true
	}

	if hasMSP {
		minPrice = txn.MSPAtTime
		maxPrice = txn.MandiAvgAtTime * 1.10
	} else {
		// Tomato, Mango (No MSP)
		minPrice = txn.MandiAvgAtTime * 0.85
		maxPrice = txn.MandiAvgAtTime * 1.15
	}

	if txn.PricePerQuintal < minPrice {
		if hasMSP {
			status = "BLOCKED"
			reason = fmt.Sprintf("Price %.2f is below mandated MSP %.2f", txn.PricePerQuintal, minPrice)
			emitEvent = "BELOW_MSP_ALERT"
		} else {
			status = "FLAGGED"
			reason = fmt.Sprintf("Price %.2f is unusually far below the 15%% Mandi average threshold %.2f", txn.PricePerQuintal, minPrice)
			emitEvent = "PRICE_ANOMALY"
		}
	} else if txn.PricePerQuintal > maxPrice {
		status = "FLAGGED"
		reason = fmt.Sprintf("Price %.2f is anomalously high compared to mandi average max %.2f", txn.PricePerQuintal, maxPrice)
		emitEvent = "PRICE_ANOMALY"
	}

	txn.ValidationStatus = status
	txn.BlockReason = reason
	
	// Save the updated status
	txnJSON, err := json.Marshal(txn)
	if err != nil {
		return nil, err
	}
	err = ctx.GetStub().PutState("TXN-"+txnID, txnJSON)
	if err != nil {
		return nil, err
	}

	// Trigger Events if required
	if emitEvent != "" {
		payload := map[string]interface{}{
			"txn_id":    txnID,
			"farmer_id": txn.FarmerID,
			"trader_id": txn.TraderID,
			"crop":      txn.Crop,
			"price":     txn.PricePerQuintal,
			"msp":       txn.MSPAtTime,
		}
		payloadBytes, _ := json.Marshal(payload)
		_ = ctx.GetStub().SetEvent(emitEvent, payloadBytes)
	}

	return &ValidationResult{
		Status:   status,
		Reason:   reason,
		MinPrice: minPrice,
		MaxPrice: maxPrice,
	}, nil
}

// CompleteTransaction finalizes the money calculations
func (c *MandiTransactionContract) CompleteTransaction(ctx contractapi.TransactionContextInterface, txnID string, quantityKg float64, commissionDeclared float64, paymentMode string, paymentRef string) error {
	txn, err := c.GetTransaction(ctx, txnID)
	if err != nil {
		return err
	}

	if txn.ValidationStatus == "PENDING" {
		return fmt.Errorf("transaction must be validated before completion")
	}

	if txn.ValidationStatus == "BLOCKED" {
		return fmt.Errorf("this transaction carries a BLOCKED status and cannot be completed")
	}

	// Calculate finances
	totalAmount := (quantityKg / 100) * txn.PricePerQuintal
	commissionAmt := totalAmount * (commissionDeclared / 100)
	netFarmerAmount := totalAmount - commissionAmt

	txn.QuantityKg = quantityKg
	txn.CommissionDeclared = commissionDeclared
	txn.TotalAmount = totalAmount
	txn.NetFarmerAmount = netFarmerAmount
	txn.PaymentMode = paymentMode
	txn.PaymentRef = paymentRef

	txnJSON, err := json.Marshal(txn)
	if err != nil {
		return err
	}
	err = ctx.GetStub().PutState("TXN-"+txnID, txnJSON)
	if err != nil {
		return err
	}

	// Emit completion event
	payload := map[string]interface{}{
		"txn_id":            txnID,
		"farmer_id":         txn.FarmerID,
		"net_amount":        netFarmerAmount,
		"payment_mode":      paymentMode,
		"validation_status": txn.ValidationStatus,
	}
	payloadBytes, _ := json.Marshal(payload)
	_ = ctx.GetStub().SetEvent("TRANSACTION_COMPLETE", payloadBytes)

	return nil
}

// FlagTransaction allows admin mapping to flag manually
func (c *MandiTransactionContract) FlagTransaction(ctx contractapi.TransactionContextInterface, txnID string, reason string) error {
	clientMSPID, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	if clientMSPID != "GovernmentOrgMSP" {
		return fmt.Errorf("unauthorized. Only Government can manually flag transactions")
	}

	txn, err := c.GetTransaction(ctx, txnID)
	if err != nil {
		return err
	}
	txn.ValidationStatus = "FLAGGED"
	txn.BlockReason = reason

	txnJSON, err := json.Marshal(txn)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("TXN-"+txnID, txnJSON)
}

// GetTransaction ...
func (c *MandiTransactionContract) GetTransaction(ctx contractapi.TransactionContextInterface, txnID string) (*MandiTransaction, error) {
	txnJSON, err := ctx.GetStub().GetState("TXN-" + txnID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if txnJSON == nil {
		return nil, fmt.Errorf("the transaction %s does not exist", txnID)
	}

	var txn MandiTransaction
	err = json.Unmarshal(txnJSON, &txn)
	if err != nil {
		return nil, err
	}
	
	return &txn, nil
}

// TransactionExists ...
func (c *MandiTransactionContract) TransactionExists(ctx contractapi.TransactionContextInterface, txnID string) (bool, error) {
	txnJSON, err := ctx.GetStub().GetState("TXN-" + txnID)
	if err != nil {
		return false, fmt.Errorf("failed to read from state: %v", err)
	}
	return txnJSON != nil, nil
}

// GetTraderHistory executes rich query
func (c *MandiTransactionContract) GetTraderHistory(ctx contractapi.TransactionContextInterface, traderID string) ([]*MandiTransaction, error) {
	queryString := fmt.Sprintf(`{"selector":{"trader_id":"%s"}}`, traderID)
	return getQueryResultForQueryString(ctx, queryString)
}

// GetFarmerTransactions executes rich query
func (c *MandiTransactionContract) GetFarmerTransactions(ctx contractapi.TransactionContextInterface, farmerID string) ([]*MandiTransaction, error) {
	queryString := fmt.Sprintf(`{"selector":{"farmer_id":"%s"}}`, farmerID)
	return getQueryResultForQueryString(ctx, queryString)
}

// GetMandiTransactions executes rich query
func (c *MandiTransactionContract) GetMandiTransactions(ctx contractapi.TransactionContextInterface, mandiID string, dateFrom string, dateTo string) ([]*MandiTransaction, error) {
	queryString := fmt.Sprintf(`{"selector":{"mandi_id":"%s", "timestamp":{"$gte":"%s", "$lte":"%s"}}}`, mandiID, dateFrom, dateTo)
	return getQueryResultForQueryString(ctx, queryString)
}

// GetBelowMSPTransactions executes rich query based on district and blocked status
func (c *MandiTransactionContract) GetBelowMSPTransactions(ctx contractapi.TransactionContextInterface, district string) ([]*MandiTransaction, error) {
	queryString := fmt.Sprintf(`{"selector":{"district":"%s", "validation_status":"BLOCKED"}}`, district)
	return getQueryResultForQueryString(ctx, queryString)
}

func getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*MandiTransaction, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var txns []*MandiTransaction
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var txn MandiTransaction
		err = json.Unmarshal(queryResponse.Value, &txn)
		if err != nil {
			return nil, err
		}
		txns = append(txns, &txn)
	}

	return txns, nil
}
