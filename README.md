# Secure Vault Authorization System

This project implements a secure vault system with two smart contracts: `SecureVault` and `AuthorizationManager`. The vault holds funds and allows withdrawals only after authorization validated by the manager.

## Architecture

- **SecureVault**: Holds funds, accepts deposits, and executes withdrawals upon valid authorization.
- **AuthorizationManager**: Validates withdrawal permissions based on off-chain signed authorizations.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Compile contracts:
   ```bash
   npm run compile
   ```

3. Run tests:
   ```bash
   npm test
   ```

4. Deploy locally:
   ```bash
   npm run deploy
   ```

5. Interact with deployed contracts:
   ```bash
   npm run interact
   ```

## Docker Deployment

To deploy using Docker (requires Docker Desktop):

```bash
docker-compose up
```

This will start a local Hardhat node on port 8545 and automatically deploy the contracts.

## Manual Authorization Flow

To generate an authorization:

1. Choose a unique `authorizationId` (e.g., a random bytes32).
2. Construct the message: `keccak256(abi.encodePacked(vaultAddress, recipient, amount, authorizationId))`
3. Sign the message with the signer's private key using Ethereum signed message format.
4. Call `vault.withdraw(recipient, amount, authorizationId, signature)`

The authorization can only be used once.

## Events

- `Deposit`: Emitted on successful deposit.
- `Withdrawal`: Emitted on successful withdrawal.
- `AuthorizationConsumed`: Emitted when an authorization is used.

## Security Guarantees

- Authorizations are single-use.
- Balance cannot go negative.
- Only valid signatures are accepted.
- State updates occur before value transfers.