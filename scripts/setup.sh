#!/bin/bash
# ═══════════════════════════════════════════════════════════════
# VeriFarm — Setup Script
# Description: One-command project setup script
# ═══════════════════════════════════════════════════════════════

echo "Setting up VeriFarm monorepo..."

# 1. Check prerequisites
echo "Checking prerequisites..."
command -v npm >/dev/null 2>&1 || { echo >&2 "npm is required but not installed. Aborting."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo >&2 "docker is required but not installed. Aborting."; exit 1; }

# 2. Install dependencies
echo "Installing monorepo dependencies..."
npm install

# 3. Setup environment variables
if [ ! -f "docker/.env" ]; then
    echo "Creating .env from template..."
    cp docker/.env.example docker/.env
    echo "Please update docker/.env with actual values."
fi

# 4. Success
echo "Setup complete! Run 'npm run dev' to start the development environment."
