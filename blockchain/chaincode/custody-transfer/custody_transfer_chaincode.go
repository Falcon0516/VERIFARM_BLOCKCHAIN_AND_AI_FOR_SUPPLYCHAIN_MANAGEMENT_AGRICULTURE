package main

import (
	"encoding/json"
	"fmt"
	"math"
	"strconv"
	"strings"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type CustodyTransferContract struct {
	contractapi.Contract
}

type CustodyRecord struct {
	CustodyID         string  `json:"custody_id"`
	TokenID           string  `json:"token_id"`
	FromEntity        string  `json:"from_entity"`
	ToEntity          string  `json:"to_entity"`
	TransporterID     string  `json:"transporter_id"`
	VehicleNumber     string  `json:"vehicle_number"`
	VehiclePhotoHash  string  `json:"vehicle_photo_hash"` // IPFS hash
	LoadTimestamp     string  `json:"load_timestamp"`
	LoadGPS           string  `json:"load_gps"`
	ExpectedDestGPS   string  `json:"expected_dest_gps"`
	DeliveryTimestamp string  `json:"delivery_timestamp"`
	DeliveryGPS       string  `json:"delivery_gps"`
	BagsLoaded        int     `json:"bags_loaded"`
	BagsDelivered     int     `json:"bags_delivered"`
	Status            string  `json:"status"` // IN_TRANSIT, DELIVERED, DISPUTED
	RouteDeviation    bool    `json:"route_deviation"`
	DeviationKm       float64 `json:"deviation_km"`
}

// TransferToTransporter initiates custody from sender to transporter
func (c *CustodyTransferContract) TransferToTransporter(ctx contractapi.TransactionContextInterface, custodyID string, tokenID string, fromEntity string, transporterID string, vehicleNumber string, vehiclePhotoHash string, loadGPS string, expectedDestGPS string, bagsLoaded int) error {
	exists, err := c.CustodyExists(ctx, custodyID)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("the custody record %s already exists", custodyID)
	}

	txTimestamp, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return err
	}
	timestamp := txTimestamp.AsTime().Format("2006-01-02T15:04:05Z")

	record := CustodyRecord{
		CustodyID:        custodyID,
		TokenID:          tokenID,
		FromEntity:       fromEntity,
		ToEntity:         "",
		TransporterID:    transporterID,
		VehicleNumber:    vehicleNumber,
		VehiclePhotoHash: vehiclePhotoHash,
		LoadTimestamp:    timestamp,
		LoadGPS:          loadGPS,
		ExpectedDestGPS:  expectedDestGPS,
		BagsLoaded:       bagsLoaded,
		Status:           "IN_TRANSIT",
	}

	recordJSON, err := json.Marshal(record)
	if err != nil {
		return err
	}

	err = ctx.GetStub().PutState("CUST-"+custodyID, recordJSON)
	if err != nil {
		return err
	}

	payloadBytes, _ := json.Marshal(map[string]string{"custody_id": custodyID, "token_id": tokenID})
	_ = ctx.GetStub().SetEvent("CUSTODY_TRANSFERRED", payloadBytes)

	return nil
}

// RecordDelivery finalizes transport and checks for deviation & bag count
func (c *CustodyTransferContract) RecordDelivery(ctx contractapi.TransactionContextInterface, custodyID string, deliveryGPS string, deliveryTimestamp string, bagsDelivered int) error {
	record, err := c.GetCustodyRecord(ctx, custodyID)
	if err != nil {
		return err
	}

	if record.Status != "IN_TRANSIT" {
		return fmt.Errorf("custody %s is not IN_TRANSIT", custodyID)
	}

	record.DeliveryGPS = deliveryGPS
	record.DeliveryTimestamp = deliveryTimestamp
	record.BagsDelivered = bagsDelivered
	record.Status = "DELIVERED"

	// Check Mismatch
	if bagsDelivered != record.BagsLoaded {
		record.Status = "DISPUTED"
		payloadBytes, _ := json.Marshal(map[string]interface{}{
			"custody_id":     custodyID,
			"transporter_id": record.TransporterID,
			"difference":     record.BagsLoaded - bagsDelivered,
		})
		_ = ctx.GetStub().SetEvent("DELIVERY_MISMATCH", payloadBytes)
	}

	// Check Route Deviation using Haversine
	distance, err := c.calculateHaversine(deliveryGPS, record.ExpectedDestGPS)
	if err == nil {
		if distance > 50.0 {
			record.RouteDeviation = true
			record.DeviationKm = distance
			record.Status = "DISPUTED"
			
			payloadBytes, _ := json.Marshal(map[string]interface{}{
				"custody_id":     custodyID,
				"transporter_id": record.TransporterID,
				"deviation_km":   distance,
			})
			_ = ctx.GetStub().SetEvent("ROUTE_DEVIATION", payloadBytes)
		}
	}

	recordJSON, err := json.Marshal(record)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState("CUST-"+custodyID, recordJSON)
}

// Intermediate Transfer Functions
func (c *CustodyTransferContract) TransferToWarehouse(ctx contractapi.TransactionContextInterface, custodyID string, warehouseID string, gps string) error {
	return c.updateToEntity(ctx, custodyID, warehouseID, "WAREHOUSE", gps)
}

func (c *CustodyTransferContract) TransferToProcessor(ctx contractapi.TransactionContextInterface, custodyID string, processorID string, gps string) error {
	return c.updateToEntity(ctx, custodyID, processorID, "PROCESSOR", gps)
}

func (c *CustodyTransferContract) TransferToRetailer(ctx contractapi.TransactionContextInterface, custodyID string, retailerID string, gps string) error {
	return c.updateToEntity(ctx, custodyID, retailerID, "RETAILER", gps)
}

func (c *CustodyTransferContract) updateToEntity(ctx contractapi.TransactionContextInterface, custodyID string, targetID string, entityType string, gps string) error {
	record, err := c.GetCustodyRecord(ctx, custodyID)
	if err != nil {
		return err
	}
	record.ToEntity = targetID
	
	recordJSON, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("CUST-"+custodyID, recordJSON)
}

// DisputeCustody manually disrupts
func (c *CustodyTransferContract) DisputeCustody(ctx contractapi.TransactionContextInterface, custodyID string, reason string) error {
	clientMSPID, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	if clientMSPID != "GovernmentOrgMSP" {
		return fmt.Errorf("unauthorized")
	}

	record, err := c.GetCustodyRecord(ctx, custodyID)
	if err != nil {
		return err
	}
	
	record.Status = "DISPUTED"

	recordJSON, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("CUST-"+custodyID, recordJSON)
}

func (c *CustodyTransferContract) GetCustodyRecord(ctx contractapi.TransactionContextInterface, custodyID string) (*CustodyRecord, error) {
	recordJSON, err := ctx.GetStub().GetState("CUST-" + custodyID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from state: %v", err)
	}
	if recordJSON == nil {
		return nil, fmt.Errorf("custody %s does not exist", custodyID)
	}

	var record CustodyRecord
	err = json.Unmarshal(recordJSON, &record)
	if err != nil {
		return nil, err
	}
	return &record, nil
}

func (c *CustodyTransferContract) CustodyExists(ctx contractapi.TransactionContextInterface, custodyID string) (bool, error) {
	recordJSON, err := ctx.GetStub().GetState("CUST-" + custodyID)
	if err != nil {
		return false, fmt.Errorf("failed to read from state: %v", err)
	}
	return recordJSON != nil, nil
}

func (c *CustodyTransferContract) GetCustodyChain(ctx contractapi.TransactionContextInterface, tokenID string) ([]*CustodyRecord, error) {
	queryString := fmt.Sprintf(`{"selector":{"token_id":"%s"}}`, tokenID)
	return getQueryResultForQueryString(ctx, queryString)
}

func (c *CustodyTransferContract) GetTransporterHistory(ctx contractapi.TransactionContextInterface, transporterID string) ([]*CustodyRecord, error) {
	queryString := fmt.Sprintf(`{"selector":{"transporter_id":"%s"}}`, transporterID)
	return getQueryResultForQueryString(ctx, queryString)
}

func getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*CustodyRecord, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var records []*CustodyRecord
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var record CustodyRecord
		err = json.Unmarshal(queryResponse.Value, &record)
		if err != nil {
			return nil, err
		}
		records = append(records, &record)
	}

	return records, nil
}

// calculateHaversine calculates distance between two "lat,lng" string points in KM
func (c *CustodyTransferContract) calculateHaversine(gps1 string, gps2 string) (float64, error) {
	coords1 := strings.Split(gps1, ",")
	coords2 := strings.Split(gps2, ",")

	if len(coords1) != 2 || len(coords2) != 2 {
		return 0, fmt.Errorf("invalid gps format, expected 'lat,lng'")
	}

	lat1, err1 := strconv.ParseFloat(strings.TrimSpace(coords1[0]), 64)
	lon1, err2 := strconv.ParseFloat(strings.TrimSpace(coords1[1]), 64)
	lat2, err3 := strconv.ParseFloat(strings.TrimSpace(coords2[0]), 64)
	lon2, err4 := strconv.ParseFloat(strings.TrimSpace(coords2[1]), 64)

	if err1 != nil || err2 != nil || err3 != nil || err4 != nil {
		return 0, fmt.Errorf("failed to parse gps string coordinates directly")
	}

	const R = 6371.0 // Earth Radius in Km
	dLat := (lat2 - lat1) * (math.Pi / 180.0)
	dLon := (lon2 - lon1) * (math.Pi / 180.0)

	lat1Rad := lat1 * (math.Pi / 180.0)
	lat2Rad := lat2 * (math.Pi / 180.0)

	a := math.Sin(dLat/2)*math.Sin(dLat/2) + math.Sin(dLon/2)*math.Sin(dLon/2)*math.Cos(lat1Rad)*math.Cos(lat2Rad)
	cResult := 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))

	return R * cResult, nil
}
