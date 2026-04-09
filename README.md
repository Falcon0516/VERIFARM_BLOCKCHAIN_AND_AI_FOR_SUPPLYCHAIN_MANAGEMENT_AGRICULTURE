# 🌾 VeriFarm

**VeriFarm: Blockchain-based agricultural supply chain transparency platform for India.**

VeriFarm connects farmers, mandi agents, transporters, processors, retailers, and government officials on a single transparent blockchain-backed supply chain. By recording every transaction and movement of agricultural produce on an immutable ledger, VeriFarm eliminates middlemen exploitation, guarantees fair pricing via MSP (Minimum Support Price) validation, and allows end-consumers to trace their food's origin from farm to table.

---

## 🏗 System Architecture

```text
                                  ┌──────────────────┐
                                  │   AI & Comm      │
                                  │  (saathi_bridge) │
                                  └────────┬─────────┘
                                           │ (WhatsApp/Voice)
┌───────────────┐     ┌────────────▼──────────┐     ┌───────────────┐
│ Mobile App    │◄───►│       API Gateway     │◄───►│ Consumer Web  │
│ (React Native)│     │     (Node Express)    │     │   (Next.js)   │
└───────────────┘     └────────────┬──────────┘     └───────────────┘
                                   │
                      ┌────────────▼──────────┐     ┌───────────────┐
                      │    Database Layer     │◄───►│ Gov Dashboard │
                      │  (Postgres + Redis)   │     │ (Vite + React)│
                      └────────────┬──────────┘     └───────────────┘
                                   │
                      ┌────────────▼──────────┐
                      │ Hyperledger Fabric    │
                      │  (Blockchain Ledger)  │
                      └───────────────────────┘
```

---

## 🚜 The 5 Supply Chains

VeriFarm currently traces the following 5 key agricultural chains:

1. **Ragi (Finger Millet)** — High-volume, government procured grain. Focus on fair MSP payout.
2. **Tomato** — Highly perishable. Focus on swift transit, spoilage tracking, and price volatility.
3. **Turmeric** — High-value spice. Focus on quality grading (curcumin content) and processing trails.
4. **Rice** — Staple grain. Focus on warehouse storage durations, milling yield percentages, and retail.
5. **Mango** — Seasonal fruit. Focus on organic certification, ripening processes, and export standards.

---

## 🛡 Trust Score System

VeriFarm implements a dynamic **Trust Score (0.0 - 10.0)** for every entity (Farmers, Traders, Transporters, Processors, Retailers) and Mandi. 

- **Calculation**: Based on successful deliveries without dispute, adherence to MSP, quality consistency, and timely payments.
- **Impact**: Higher trust scores allow for faster document verification, preferential listing in the app, and "Trusted" badges on the consumer QR code scan.
- **Penalties**: AI Anomaly Detection flags suspicious behaviors (e.g., Ghost Farmers, Yield Anomalies, Commission Suppression), lowering the score. Continued violations lead to a `SUSPENDED` status.

---

## 🚦 Prerequisites

To run the VeriFarm monorepo locally, you need the following installed:

- **Node.js**: `v20.x` or higher
- **Docker & Docker Compose**: For Database, Redis, and Blockchain
- **Python**: `v3.11` (for `ai-engine`)
- **Go**: `v1.21` (for Hyperledger Fabric chaincode)

---

## 🚀 Quick Start

1. **Clone & Setup:**
   Run the automated setup script to install dependencies and configure local environment variables.
   ```bash
   sh scripts/setup.sh
   # Or manually: npm install
   ```

2. **Environment Variables:**
   A `docker/.env` file was generated from `docker/.env.example`. 
   Update `docker/.env` with your desired database credentials and API keys.

3. **Start Infrastructure (DB, Redis, etc.):**
   Boot up the background services.
   ```bash
   cd docker && docker-compose up -d postgres redis
   ```

4. **Run Development Mode (Turborepo):**
   Start all frontend and backend services in parallel dev mode.
   ```bash
   npm run dev
   ```

*(Note: Blockchain network and smart contract deployment have a separate lifecycle via `blockchain/scripts/network.sh`)*

---

## 📦 Workspace Overview

VeriFarm is a monorepo managed with **Turborepo** and **npm workspaces**.

| Application / Package | Path | Tech Stack | Description |
|-----------------------|------|------------|-------------|
| **[Backend API](./apps/backend/README.md)** | `apps/backend` | Node.js, Express, TS | Core system logic, integration with Fabric SDK |
| **[Mobile App](./apps/mobile/README.md)** | `apps/mobile` | React Native (Expo) | Used by farmers, traders, and transporters |
| **[Consumer Web](./apps/consumer-web/README.md)** | `apps/consumer-web` | Next.js 14, React | QR code scanner for consumer product tracing |
| **[Gov Dashboard](./apps/gov-dashboard/README.md)** | `apps/gov-dashboard` | Vite, React 18 | Admin panel with analytics and anomaly alerts |
| **[AI Engine](./apps/ai-engine/README.md)** | `apps/ai-engine` | Python, FastAPI | Fraud detection, price prediction models |
| **Shared Types** | `packages/shared-types` | TypeScript | Core data models used across all TS projects |
| **QR Service** | `packages/qr-service` | TS Library | Generation and validation of cryptographic QR hashes |
| **Notification Service** | `packages/notification-service`| TS Library | Wrappers for Twilio, WhatsApp, SMS, SendGrid |
| **Blockchain** | `blockchain/` | Go, Hyperledger Fabric | Smart contracts and network configuration |
