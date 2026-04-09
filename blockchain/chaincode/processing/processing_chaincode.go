package main

import (
	"encoding/json"
	"fmt"
	"strings"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type ProcessingContract struct {
	contractapi.Contract
}

type ProcessingRecord struct {
	BatchID          string  `json:"batch_id"`
	SourceTokenID    string  `json:"source_token_id"`
	ProcessedTokenID string  `json:"processed_token_id"`
	ProcessorID      string  `json:"processor_id"`
	FSSAILicense     string  `json:"fssai_license"`
	GSTNumber        string  `json:"gst_number"`
	InputQtyKg       float64 `json:"input_qty_kg"`
	OutputQtyKg      float64 `json:"output_qty_kg"`
	YieldPct         float64 `json:"yield_pct"`
	ProcessType      string  `json:"process_type"` // milling, drying, grading
	IntakeDate       string  `json:"intake_date"`
	OutputDate       string  `json:"output_date"`
	Status           string  `json:"status"` // IN_PROCESS, COMPLETE
	YieldAnomaly     bool    `json:"yield_anomaly"`
	AnomalyReason    string  `json:"anomaly_reason"`
	Crop             string  `json:"crop"`   // Extracted from original token logic
}

type YieldConfig struct {
	Crop     string  `json:"crop"`
	MinYield float64 `json:"min_yield"` // e.g., 0.82 (82%)
	MaxYield float64 `json:"max_yield"` // e.g., 0.88 (88%)
}

// InitYieldConfig seeds expected yield ratios
func (c *ProcessingContract) InitYieldConfig(ctx contractapi.TransactionContextInterface) error {
	configs := []YieldConfig{
		{Crop: "Ragi", MinYield: 82.0, MaxYield: 88.0},     // 82-88%
		{Crop: "Rice", MinYield: 65.0, MaxYield: 70.0},     // 65-70%
		{Crop: "Turmeric", MinYield: 20.0, MaxYield: 25.0}, // 20-25%
		{Crop: "Tomato", MinYield: 35.0, MaxYield: 45.0},   // 35-45%
		{Crop: "Mango", MinYield: 55.0, MaxYield: 65.0},    // 55-65%
	}

	for _, cfg := range configs {
		cfgJSON, _ := json.Marshal(cfg)
		err := ctx.GetStub().PutState("YIELD_CFG-"+cfg.Crop, cfgJSON)
		if err != nil {
			return err
		}
	}
	return nil
}

// RecordIntake begins the processing tracker
func (c *ProcessingContract) RecordIntake(ctx contractapi.TransactionContextInterface, batchID string, sourceTokenID string, processorID string, fssaiLicense string, gstNumber string, inputQtyKg float64, intakeDate string, processType string, crop string) error {
	exists, err := c.RecordExists(ctx, batchID)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("batch ID %s already tracked", batchID)
	}

	record := ProcessingRecord{
		BatchID:       batchID,
		SourceTokenID: sourceTokenID,
		ProcessorID:   processorID,
		FSSAILicense:  fssaiLicense,
		GSTNumber:     gstNumber,
		InputQtyKg:    inputQtyKg,
		ProcessType:   processType,
		IntakeDate:    intakeDate,
		Status:        "IN_PROCESS",
		Crop:          crop,
	}

	recordJSON, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("PROC-"+batchID, recordJSON)
}

// RecordOutput sets final yield output
func (c *ProcessingContract) RecordOutput(ctx contractapi.TransactionContextInterface, batchID string, outputQtyKg float64, outputDate string) error {
	record, err := c.GetProcessingRecord(ctx, batchID)
	if err != nil {
		return err
	}

	if record.Status != "IN_PROCESS" {
		return fmt.Errorf("batch %s is not IN_PROCESS", batchID)
	}

	record.OutputQtyKg = outputQtyKg
	record.OutputDate = outputDate

	// Calculate and Validate Yield
	isValid, yieldPct, validErr := c.ValidateYieldInternal(ctx, record.Crop, record.InputQtyKg, outputQtyKg)

	record.YieldPct = yieldPct
	record.Status = "COMPLETE"

	if validErr != nil {
		// Log but do not block blockchain
		// The error means we might not have a config, treat cautiously
	} else if !isValid {
		record.YieldAnomaly = true
		record.AnomalyReason = fmt.Sprintf("Yield %.2f%% is out of expected limits", yieldPct)
		
		payloadBytes, _ := json.Marshal(map[string]interface{}{
			"processor_id": record.ProcessorID,
			"batch_id":     batchID,
			"yield_pct":    yieldPct,
			"crop":         record.Crop,
		})
		_ = ctx.GetStub().SetEvent("YIELD_ANOMALY", payloadBytes)
	}

	recordJSON, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("PROC-"+batchID, recordJSON)
}

// CreateProcessedToken creates the finalized sub-token (like a harvest token but processed)
func (c *ProcessingContract) CreateProcessedToken(ctx contractapi.TransactionContextInterface, processedTokenID string, batchID string) error {
	record, err := c.GetProcessingRecord(ctx, batchID)
	if err != nil {
		return err
	}

	if record.Status != "COMPLETE" {
		return fmt.Errorf("batch %s processing is not complete", batchID)
	}

	record.ProcessedTokenID = processedTokenID

	// Update Record with new linked token ID
	recordJSON, err := json.Marshal(record)
	if err != nil {
		return err
	}
	err = ctx.GetStub().PutState("PROC-"+batchID, recordJSON)
	if err != nil {
		return err
	}

	payloadBytes, _ := json.Marshal(map[string]interface{}{
		"processed_token_id": processedTokenID,
		"batch_id":           batchID,
		"source_token_id":    record.SourceTokenID,
	})
	_ = ctx.GetStub().SetEvent("PROCESSED_TOKEN_CREATED", payloadBytes)

	return nil
}

func (c *ProcessingContract) GetProcessingRecord(ctx contractapi.TransactionContextInterface, batchID string) (*ProcessingRecord, error) {
	recordJSON, err := ctx.GetStub().GetState("PROC-" + batchID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from state: %v", err)
	}
	if recordJSON == nil {
		return nil, fmt.Errorf("batch %s does not exist", batchID)
	}

	var record ProcessingRecord
	err = json.Unmarshal(recordJSON, &record)
	if err != nil {
		return nil, err
	}
	return &record, nil
}

func (c *ProcessingContract) RecordExists(ctx contractapi.TransactionContextInterface, batchID string) (bool, error) {
	recordJSON, err := ctx.GetStub().GetState("PROC-" + batchID)
	if err != nil {
		return false, fmt.Errorf("failed to read from state: %v", err)
	}
	return recordJSON != nil, nil
}

func (c *ProcessingContract) GetProcessorHistory(ctx contractapi.TransactionContextInterface, processorID string) ([]*ProcessingRecord, error) {
	queryString := fmt.Sprintf(`{"selector":{"processor_id":"%s"}}`, processorID)
	return getQueryResultForQueryString(ctx, queryString)
}

func getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*ProcessingRecord, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var records []*ProcessingRecord
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var record ProcessingRecord
		err = json.Unmarshal(queryResponse.Value, &record)
		if err != nil {
			return nil, err
		}
		records = append(records, &record)
	}

	return records, nil
}

// ValidateYield exposes internal logic publicly
func (c *ProcessingContract) ValidateYield(ctx contractapi.TransactionContextInterface, batchID string) (bool, float64, error) {
	record, err := c.GetProcessingRecord(ctx, batchID)
	if err != nil {
		return false, 0, err
	}
	return c.ValidateYieldInternal(ctx, record.Crop, record.InputQtyKg, record.OutputQtyKg)
}

func (c *ProcessingContract) ValidateYieldInternal(ctx contractapi.TransactionContextInterface, crop string, inputQty float64, outputQty float64) (bool, float64, error) {
	if inputQty <= 0 {
		return false, 0, fmt.Errorf("input quantity zero")
	}

	yieldPct := (outputQty / inputQty) * 100.0

	// Format Crop to match Config Caps (Title case)
	cropFormatted := strings.Title(strings.ToLower(crop))

	cfgJSON, err := ctx.GetStub().GetState("YIELD_CFG-" + cropFormatted)
	if err != nil || cfgJSON == nil {
		return true, yieldPct, fmt.Errorf("no config found for %s, cannot validate", cropFormatted)
	}

	var cfg YieldConfig
	err = json.Unmarshal(cfgJSON, &cfg)
	if err != nil {
		return false, yieldPct, err
	}

	isValid := yieldPct >= cfg.MinYield && yieldPct <= cfg.MaxYield
	return isValid, yieldPct, nil
}
