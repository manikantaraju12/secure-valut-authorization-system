#!/bin/sh

# Wait for hardhat node to be ready
echo "Waiting for blockchain to be ready..."
sleep 5

# Run deployment
npx hardhat run scripts/deploy.js --network localhost