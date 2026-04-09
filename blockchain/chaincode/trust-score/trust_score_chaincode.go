package main

import (
	"encoding/json"
	"fmt"
	"math"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type TrustScoreContract struct {
	contractapi.Contract
}

type TrustScore struct {
	EntityID    string       `json:"entity_id"`
	EntityType  string       `json:"entity_type"`
	Score       float64      `json:"score"` // 0.0 - 10.0
	Badge       string       `json:"badge"` // TRUSTED, STANDARD, WATCH_LIST, SUSPENDED
	History     []ScoreEvent `json:"history"`
	LastUpdated string       `json:"last_updated"`
}

type ScoreEvent struct {
	EventType string  `json:"event_type"`
	Delta     float64 `json:"delta"`
	Reason    string  `json:"reason"`
	Timestamp string  `json:"timestamp"`
	Reference string  `json:"reference"` // txnID/tokenID causing this event
}

// InitializeScore sets a new entity to the baseline score (5.0, STANDARD)
func (c *TrustScoreContract) InitializeScore(ctx contractapi.TransactionContextInterface, entityID string, entityType string) error {
	clientMSPID, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	if clientMSPID != "GovernmentOrgMSP" {
		return fmt.Errorf("unauthorized. Only GovernmentOrg can initialize scores")
	}

	exists, err := c.ScoreExists(ctx, entityID)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("score for entity %s already exists", entityID)
	}

	txTimestamp, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return err
	}
	timestamp := txTimestamp.AsTime().Format("2006-01-02T15:04:05Z")

	trust := TrustScore{
		EntityID:    entityID,
		EntityType:  entityType,
		Score:       5.0,
		Badge:       "STANDARD",
		History:     []ScoreEvent{},
		LastUpdated: timestamp,
	}

	trustJSON, err := json.Marshal(trust)
	if err != nil {
		return err
	}

	return ctx.GetStub().PutState("TRUST-"+entityID, trustJSON)
}

// UpdateScore delegates score alterations and updates badges
func (c *TrustScoreContract) UpdateScore(ctx contractapi.TransactionContextInterface, entityID string, eventType string, delta float64, reason string, reference string) error {
	clientMSPID, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	if clientMSPID != "GovernmentOrgMSP" {
		return fmt.Errorf("unauthorized. Only GovernmentOrg can update scores directly on the ledger")
	}

	trust, err := c.GetScore(ctx, entityID)
	if err != nil {
		return err
	}

	// Calculate new score clamped [0.0, 10.0]
	newScore := trust.Score + delta
	if newScore > 10.0 {
		newScore = 10.0
	} else if newScore < 0.0 {
		newScore = 0.0
	}
	// Round to two decimal places
	newScore = math.Round(newScore*100) / 100

	txTimestamp, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return err
	}
	timestamp := txTimestamp.AsTime().Format("2006-01-02T15:04:05Z")

	event := ScoreEvent{
		EventType: eventType,
		Delta:     delta,
		Reason:    reason,
		Timestamp: timestamp,
		Reference: reference,
	}

	trust.Score = newScore
	trust.Badge = determineBadge(newScore)
	trust.History = append(trust.History, event)
	trust.LastUpdated = timestamp

	trustJSON, err := json.Marshal(trust)
	if err != nil {
		return err
	}

	err = ctx.GetStub().PutState("TRUST-"+entityID, trustJSON)
	if err != nil {
		return err
	}

	_ = ctx.GetStub().SetEvent("TRUST_SCORE_UPDATED", trustJSON)
	return nil
}

func determineBadge(score float64) string {
	if score >= 8.0 {
		return "TRUSTED"
	} else if score >= 5.0 {
		return "STANDARD"
	} else if score >= 2.0 {
		return "WATCH_LIST"
	}
	return "SUSPENDED"
}

func (c *TrustScoreContract) GetScore(ctx contractapi.TransactionContextInterface, entityID string) (*TrustScore, error) {
	recordJSON, err := ctx.GetStub().GetState("TRUST-" + entityID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from state: %v", err)
	}
	if recordJSON == nil {
		return nil, fmt.Errorf("trust score for entity %s does not exist", entityID)
	}

	var trust TrustScore
	err = json.Unmarshal(recordJSON, &trust)
	if err != nil {
		return nil, err
	}
	return &trust, nil
}

func (c *TrustScoreContract) ScoreExists(ctx contractapi.TransactionContextInterface, entityID string) (bool, error) {
	recordJSON, err := ctx.GetStub().GetState("TRUST-" + entityID)
	if err != nil {
		return false, fmt.Errorf("failed to read from state: %v", err)
	}
	return recordJSON != nil, nil
}

func (c *TrustScoreContract) GetScoreHistory(ctx contractapi.TransactionContextInterface, entityID string) ([]ScoreEvent, error) {
	trust, err := c.GetScore(ctx, entityID)
	if err != nil {
		return nil, err
	}
	return trust.History, nil
}

func (c *TrustScoreContract) GetLowScoreEntities(ctx contractapi.TransactionContextInterface, entityType string, maxScore float64) ([]*TrustScore, error) {
	queryString := fmt.Sprintf(`{"selector":{"entity_type":"%s", "score":{"$lt":%f}}}`, entityType, maxScore)
	return getQueryResultForQueryString(ctx, queryString)
}

func (c *TrustScoreContract) BatchGetScores(ctx contractapi.TransactionContextInterface, entityIDsJSON string) ([]*TrustScore, error) {
	var entityIDs []string
	err := json.Unmarshal([]byte(entityIDsJSON), &entityIDs)
	if err != nil {
		return nil, err
	}

	var results []*TrustScore
	for _, id := range entityIDs {
		score, err := c.GetScore(ctx, id)
		if err == nil {
			results = append(results, score)
		}
	}
	return results, nil
}

func getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*TrustScore, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var records []*TrustScore
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var record TrustScore
		err = json.Unmarshal(queryResponse.Value, &record)
		if err != nil {
			return nil, err
		}
		records = append(records, &record)
	}

	return records, nil
}
