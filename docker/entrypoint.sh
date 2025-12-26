#!/bin/sh
set -e

echo "Waiting for Hardhat node to be ready..."

until nc -z hardhat 8545; do
  sleep 1
done

echo "Hardhat node is up. Deploying contracts..."

npx hardhat run scripts/deploy.js --network localhost
