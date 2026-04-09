package main

import (
	"encoding/json"
	"fmt"
	"math"
	"regexp"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// HarvestTokenContract provides functions for managing crop yields
type HarvestTokenContract struct {
	contractapi.Contract
}

type HarvestToken struct {
	TokenID         string  `json:"token_id"`
	FarmerID        string  `json:"farmer_id"`
	Crop            string  `json:"crop"`
	DeclaredQtyKg   float64 `json:"declared_qty_kg"`
	VerifiedQtyKg   float64 `json:"verified_qty_kg"`
	VariationPct    float64 `json:"variation_pct"`
	HarvestDate     string  `json:"harvest_date"`
	Location        string  `json:"location"`
	QRCodeHash      string  `json:"qr_code_hash"`
	VerifiedByID    string  `json:"verified_by_id"`
	MandiID         string  `json:"mandi_id"`
	Status          string  `json:"status"` // DECLARED, VERIFIED, SOLD
	CreatedAt       string  `json:"created_at"`
	District        string  `json:"district"`
	Season          string  `json:"season"` // Kharif, Rabi, Zaid
}

// CreateHarvestToken initializes a new token
func (c *HarvestTokenContract) CreateHarvestToken(ctx contractapi.TransactionContextInterface, tokenID string, farmerID string, crop string, declaredQtyKg float64, harvestDate string, location string, qrCodeHash string, district string, season string) error {
	
	// Validate token sequence: [CROP_CODE]-TK-[YEAR]-[SEQ] (simplified matching)
	matched, _ := regexp.MatchString(`^[A-Z]+-TK-[0-9]{4}-[0-9]{3,}$`, tokenID)
	if !matched {
		return fmt.Errorf("tokenID %s is invalid, must match format [CROP_CODE]-TK-[YEAR]-[SEQ]", tokenID)
	}

	// Validate crop enum
	validCrops := map[string]bool{"Ragi": true, "Tomato": true, "Turmeric": true, "Rice": true, "Mango": true}
	if !validCrops[crop] {
		return fmt.Errorf("invalid crop type. Allowed: Ragi, Tomato, Turmeric, Rice, Mango")
	}

	// Verify cross-chaincode (simulation of Farmer exists)
	// (Actually invoking farmer-identity would require peer channel invoke, substituting with basic stub or assuming exist here,
	//  but we can check farmer via composite key logic, or trust api layer. We'll simply create it.)
	
	// Check if token already exists
	exists, err := c.TokenExists(ctx, tokenID)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("the token %s already exists", tokenID)
	}

	txTimestamp, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return err
	}
	createdAt := txTimestamp.AsTime().Format("2006-01-02T15:04:05Z")

	token := HarvestToken{
		TokenID:       tokenID,
		FarmerID:      farmerID,
		Crop:          crop,
		DeclaredQtyKg: declaredQtyKg,
		VerifiedQtyKg: 0,
		VariationPct:  0,
		HarvestDate:   harvestDate,
		Location:      location,
		QRCodeHash:    qrCodeHash,
		VerifiedByID:  "",
		MandiID:       "",
		Status:        "DECLARED",
		CreatedAt:     createdAt,
		District:      district,
		Season:        season,
	}

	tokenJSON, err := json.Marshal(token)
	if err != nil {
		return err
	}

	err = ctx.GetStub().PutState("HARVEST-"+tokenID, tokenJSON)
	if err != nil {
		return fmt.Errorf("failed to put to world state: %v", err)
	}

	// Emit Event
	err = ctx.GetStub().SetEvent("HARVEST_TOKEN_CREATED", tokenJSON)
	if err != nil {
		return fmt.Errorf("failed to set event: %v", err)
	}

	return nil
}

// VerifyHarvestToken updates token when produce reaches Mandi
func (c *HarvestTokenContract) VerifyHarvestToken(ctx contractapi.TransactionContextInterface, tokenID string, verifiedQtyKg float64, operatorID string, mandiID string) error {
	token, err := c.GetHarvestToken(ctx, tokenID)
	if err != nil {
		return err
	}

	if token.Status != "DECLARED" {
		return fmt.Errorf("token %s is not in DECLARED status. Current: %s", tokenID, token.Status)
	}

	variationPct := math.Abs(verifiedQtyKg-token.DeclaredQtyKg) / token.DeclaredQtyKg * 100

	token.VerifiedQtyKg = verifiedQtyKg
	token.VariationPct = variationPct
	token.VerifiedByID = operatorID
	token.MandiID = mandiID
	token.Status = "VERIFIED"

	tokenJSON, err := json.Marshal(token)
	if err != nil {
		return err
	}

	err = ctx.GetStub().PutState("HARVEST-"+tokenID, tokenJSON)
	if err != nil {
		return fmt.Errorf("failed to put to world state: %v", err)
	}

	// Cross-Chaincode invoke to update trust score logic would be handled at API or via peer invoke
	// Instead, we just emit the detailed event so off-chain/TrustScore chaincode can pick it up.
	payload := map[string]interface{}{
		"token_id":      tokenID,
		"farmer_id":     token.FarmerID,
		"variation_pct": variationPct,
	}
	payloadBytes, _ := json.Marshal(payload)
	err = ctx.GetStub().SetEvent("HARVEST_VERIFIED", payloadBytes)
	if err != nil {
		return fmt.Errorf("failed to set event: %v", err)
	}

	return nil
}

// MarkTokenSold updates token state upon completion
func (c *HarvestTokenContract) MarkTokenSold(ctx contractapi.TransactionContextInterface, tokenID string, txnID string) error {
	token, err := c.GetHarvestToken(ctx, tokenID)
	if err != nil {
		return err
	}

	if token.Status != "VERIFIED" {
		return fmt.Errorf("token %s must be VERIFIED before it can be marked as SOLD", tokenID)
	}

	token.Status = "SOLD"

	tokenJSON, err := json.Marshal(token)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState("HARVEST-"+tokenID, tokenJSON)
}

// GetHarvestToken retrieves a token by ID
func (c *HarvestTokenContract) GetHarvestToken(ctx contractapi.TransactionContextInterface, tokenID string) (*HarvestToken, error) {
	tokenJSON, err := ctx.GetStub().GetState("HARVEST-" + tokenID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if tokenJSON == nil {
		return nil, fmt.Errorf("the token %s does not exist", tokenID)
	}

	var token HarvestToken
	err = json.Unmarshal(tokenJSON, &token)
	if err != nil {
		return nil, err
	}
	
	return &token, nil
}

// GetFarmerTokens executes rich query
func (c *HarvestTokenContract) GetFarmerTokens(ctx contractapi.TransactionContextInterface, farmerID string) ([]*HarvestToken, error) {
	queryString := fmt.Sprintf(`{"selector":{"farmer_id":"%s"}}`, farmerID)
	return getQueryResultForQueryString(ctx, queryString)
}

// GetTokensByDistrict executes rich query
func (c *HarvestTokenContract) GetTokensByDistrict(ctx contractapi.TransactionContextInterface, district string, season string) ([]*HarvestToken, error) {
	queryString := fmt.Sprintf(`{"selector":{"district":"%s", "season":"%s"}}`, district, season)
	return getQueryResultForQueryString(ctx, queryString)
}

// GetTokensByCrop executes rich query
func (c *HarvestTokenContract) GetTokensByCrop(ctx contractapi.TransactionContextInterface, crop string, district string) ([]*HarvestToken, error) {
	queryString := fmt.Sprintf(`{"selector":{"crop":"%s", "district":"%s"}}`, crop, district)
	return getQueryResultForQueryString(ctx, queryString)
}

// TokenExists returns true when token with given ID exists in world state
func (c *HarvestTokenContract) TokenExists(ctx contractapi.TransactionContextInterface, tokenID string) (bool, error) {
	tokenJSON, err := ctx.GetStub().GetState("HARVEST-" + tokenID)
	if err != nil {
		return false, fmt.Errorf("failed to read from world state: %v", err)
	}
	return tokenJSON != nil, nil
}

func getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*HarvestToken, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var tokens []*HarvestToken
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var token HarvestToken
		err = json.Unmarshal(queryResponse.Value, &token)
		if err != nil {
			return nil, err
		}
		tokens = append(tokens, &token)
	}

	return tokens, nil
}
