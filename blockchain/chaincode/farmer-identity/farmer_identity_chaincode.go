package main

import (
	"encoding/json"
	"fmt"
	"regexp"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// FarmerIdentityContract provides functions for managing a Farmer's Identity on the ledger
type FarmerIdentityContract struct {
	contractapi.Contract
}

type FarmerIdentity struct {
	FarmerID         string   `json:"farmer_id"`
	AadhaarHash      string   `json:"aadhaar_hash"`
	FarmLocation     string   `json:"farm_location"`
	SurveyNumber     string   `json:"survey_number"`
	CropTypes        []string `json:"crop_types"`
	WalletAddress    string   `json:"wallet_address"`
	RegistrationDate string   `json:"registration_date"`
	TalukOffice      string   `json:"taluk_office"`
	TrustScore       float64  `json:"trust_score"`
	Status           string   `json:"status"` // ACTIVE, INACTIVE, SUSPENDED
	District         string   `json:"district"`
	Taluk            string   `json:"taluk"`
	Village          string   `json:"village"`
	BankAccount      string   `json:"bank_account"` // encrypted reference
	MobileHash       string   `json:"mobile_hash"`  // hashed mobile number
}

// InitLedger adds a base set of farmers to the ledger
func (c *FarmerIdentityContract) InitLedger(ctx contractapi.TransactionContextInterface) error {
	farmers := []FarmerIdentity{
		{
			FarmerID:         "KA-TMK-20345",
			AadhaarHash:      "abcd1234efgh5678",
			FarmLocation:     "Tumkur, Karnataka",
			SurveyNumber:     "SY-45/2",
			CropTypes:        []string{"Ragi", "Tomato"},
			WalletAddress:    "0x123...",
			RegistrationDate: "2026-04-01T10:00:00Z",
			TalukOffice:      "Tumkur Taluk Office",
			TrustScore:       5.0,
			Status:           "ACTIVE",
			District:         "Tumkur",
			Taluk:            "Tumkur",
			Village:          "Sira",
			BankAccount:      "ENC-BANK-XYZ",
			MobileHash:       "HASH-9999999990",
		},
		{
			FarmerID:         "KA-BGL-10234",
			AadhaarHash:      "ijkl9012mnop3456",
			FarmLocation:     "Bangalore Rural, Karnataka",
			SurveyNumber:     "SY-12/A",
			CropTypes:        []string{"Mango"},
			WalletAddress:    "0x456...",
			RegistrationDate: "2026-04-02T10:00:00Z",
			TalukOffice:      "Devanahalli Taluk Office",
			TrustScore:       6.2,
			Status:           "ACTIVE",
			District:         "Bangalore Rural",
			Taluk:            "Devanahalli",
			Village:          "Vijayapura",
			BankAccount:      "ENC-BANK-ABC",
			MobileHash:       "HASH-9999999991",
		},
		{
			FarmerID:         "KA-MYS-50421",
			AadhaarHash:      "qrst7890uvwx1234",
			FarmLocation:     "Mysuru, Karnataka",
			SurveyNumber:     "SY-88",
			CropTypes:        []string{"Rice", "Turmeric"},
			WalletAddress:    "0x789...",
			RegistrationDate: "2026-04-03T10:00:00Z",
			TalukOffice:      "Hunsur Taluk Office",
			TrustScore:       4.8,
			Status:           "ACTIVE",
			District:         "Mysuru",
			Taluk:            "Hunsur",
			Village:          "KRS",
			BankAccount:      "ENC-BANK-DEF",
			MobileHash:       "HASH-9999999992",
		},
	}

	for _, farmer := range farmers {
		farmerJSON, err := json.Marshal(farmer)
		if err != nil {
			return err
		}
		err = ctx.GetStub().PutState("FARMER-"+farmer.FarmerID, farmerJSON)
		if err != nil {
			return fmt.Errorf("failed to put to world state: %v", err)
		}
	}

	return nil
}

// RegisterFarmer explicitly registers a new farmer
func (c *FarmerIdentityContract) RegisterFarmer(ctx contractapi.TransactionContextInterface, farmerID string, aadhaarHash string, farmLocation string, surveyNumber string, cropTypesJSON string, walletAddress string, talukOffice string, district string, taluk string, village string, bankAccount string, mobileHash string) error {
	
	// Validate farmerID format
	matched, _ := regexp.MatchString(`^KA-[A-Z]{2,5}-[0-9]{5}$`, farmerID)
	if !matched {
		return fmt.Errorf("farmerID %s is invalid, must match format KA-[A-Z]{2,5}-[0-9]{5}", farmerID)
	}

	// Check if already exists
	exists, err := c.FarmerExists(ctx, farmerID)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("farmerID %s already exists", farmerID)
	}

	var cropTypes []string
	err = json.Unmarshal([]byte(cropTypesJSON), &cropTypes)
	if err != nil {
		return fmt.Errorf("invalid crop_types JSON: %v", err)
	}

	// Fetch current timestamp from stub
	txTimestamp, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return err
	}
	registrationDate := txTimestamp.AsTime().Format("2006-01-02T15:04:05Z")

	farmer := FarmerIdentity{
		FarmerID:         farmerID,
		AadhaarHash:      aadhaarHash,
		FarmLocation:     farmLocation,
		SurveyNumber:     surveyNumber,
		CropTypes:        cropTypes,
		WalletAddress:    walletAddress,
		RegistrationDate: registrationDate,
		TalukOffice:      talukOffice,
		TrustScore:       5.0,
		Status:           "ACTIVE",
		District:         district,
		Taluk:            taluk,
		Village:          village,
		BankAccount:      bankAccount,
		MobileHash:       mobileHash,
	}

	farmerJSON, err := json.Marshal(farmer)
	if err != nil {
		return err
	}

	err = ctx.GetStub().PutState("FARMER-"+farmerID, farmerJSON)
	if err != nil {
		return fmt.Errorf("failed to put to world state: %v", err)
	}

	// Emit Event
	err = ctx.GetStub().SetEvent("FARMER_REGISTERED", farmerJSON)
	if err != nil {
		return fmt.Errorf("failed to set event: %v", err)
	}

	return nil
}

// GetFarmer returns farmer by ID
func (c *FarmerIdentityContract) GetFarmer(ctx contractapi.TransactionContextInterface, farmerID string) (*FarmerIdentity, error) {
	farmerJSON, err := ctx.GetStub().GetState("FARMER-" + farmerID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if farmerJSON == nil {
		return nil, fmt.Errorf("the farmer %s does not exist", farmerID)
	}

	var farmer FarmerIdentity
	err = json.Unmarshal(farmerJSON, &farmer)
	if err != nil {
		return nil, err
	}
	
	return &farmer, nil
}

// UpdateFarmerCropTypes allows Government or FPO to update the crops a farmer is growing
func (c *FarmerIdentityContract) UpdateFarmerCropTypes(ctx contractapi.TransactionContextInterface, farmerID string, cropTypesJSON string) error {
	// Access control: GovernmentOrg or FPOOrg
	clientMSPID, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return fmt.Errorf("failed to get client MSP ID: %v", err)
	}
	if clientMSPID != "GovernmentOrgMSP" && clientMSPID != "FPOOrgMSP" {
		return fmt.Errorf("unauthorized. Only Government or FPO organizations can update crop types")
	}

	farmer, err := c.GetFarmer(ctx, farmerID)
	if err != nil {
		return err
	}

	var cropTypes []string
	err = json.Unmarshal([]byte(cropTypesJSON), &cropTypes)
	if err != nil {
		return fmt.Errorf("invalid crop_types JSON: %v", err)
	}

	farmer.CropTypes = cropTypes

	farmerJSON, err := json.Marshal(farmer)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState("FARMER-"+farmerID, farmerJSON)
}

// DeactivateFarmer suspends a farmer (Government only)
func (c *FarmerIdentityContract) DeactivateFarmer(ctx contractapi.TransactionContextInterface, farmerID string, reason string) error {
	clientMSPID, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	if clientMSPID != "GovernmentOrgMSP" {
		return fmt.Errorf("unauthorized. Only GovernmentOrg can deactivate farmers")
	}

	farmer, err := c.GetFarmer(ctx, farmerID)
	if err != nil {
		return err
	}

	farmer.Status = "SUSPENDED"

	farmerJSON, err := json.Marshal(farmer)
	if err != nil {
		return err
	}

	err = ctx.GetStub().PutState("FARMER-"+farmerID, farmerJSON)
	if err != nil {
		return fmt.Errorf("failed to put to world state: %v", err)
	}

	// Emit Event
	payload := map[string]string{"farmer_id": farmerID, "reason": reason}
	payloadBytes, _ := json.Marshal(payload)
	
	err = ctx.GetStub().SetEvent("FARMER_DEACTIVATED", payloadBytes)
	if err != nil {
		return fmt.Errorf("failed to set event: %v", err)
	}

	return nil
}

// QueryFarmersByDistrict executes a rich query using CouchDB
func (c *FarmerIdentityContract) QueryFarmersByDistrict(ctx contractapi.TransactionContextInterface, district string) ([]*FarmerIdentity, error) {
	queryString := fmt.Sprintf(`{"selector":{"district":"%s","status":"ACTIVE"}}`, district)
	return getQueryResultForQueryString(ctx, queryString)
}

// GetFarmersByTaluk executes a rich query using CouchDB
func (c *FarmerIdentityContract) GetFarmersByTaluk(ctx contractapi.TransactionContextInterface, taluk string) ([]*FarmerIdentity, error) {
	queryString := fmt.Sprintf(`{"selector":{"taluk":"%s","status":"ACTIVE"}}`, taluk)
	return getQueryResultForQueryString(ctx, queryString)
}

// FarmerExists checks if farmer exists
func (c *FarmerIdentityContract) FarmerExists(ctx contractapi.TransactionContextInterface, farmerID string) (bool, error) {
	farmerJSON, err := ctx.GetStub().GetState("FARMER-" + farmerID)
	if err != nil {
		return false, fmt.Errorf("failed to read from world state: %v", err)
	}
	return farmerJSON != nil, nil
}

// Helper function to execute rich queries
func getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*FarmerIdentity, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var farmers []*FarmerIdentity
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var farmer FarmerIdentity
		err = json.Unmarshal(queryResponse.Value, &farmer)
		if err != nil {
			return nil, err
		}
		farmers = append(farmers, &farmer)
	}

	return farmers, nil
}
