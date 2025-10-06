# Anonymous Trading Platform (FHEVM Demo)

This project demonstrates a privacy-preserving anonymous trading platform on EVM-compatible chains using the FHEVM approach. The smart contract is under `contracts/`, and the frontend provides a modern interface for anonymous trading.

Note: The cryptographic logic here is a simplified demo and not production secure. It exists to show end-to-end workflow and frontend/contract integration.

## Features

- **Anonymous Trading**: Users can trade assets without revealing their identities
- **FHE Technology**: Uses Fully Homomorphic Encryption for privacy-preserving computations
- **Decentralized**: All wallet addresses can participate without restrictions
- **Modern UI**: Beautiful and responsive frontend interface

## Contracts

- Location: `contracts/`
- Main contract: `AnonymousTrading.sol`

### Quick start

1. Install dependencies: `npm install`
2. Compile contracts: `npm run build`
3. Deploy locally: `npm run deploy`

## Frontend

The frontend provides a modern interface for:
- Creating trading pairs
- Placing anonymous orders
- Executing trades
- Managing portfolio

Demo mode is enabled by default and calls `placeOrderMock(uint8)`. To enable the production FHEVM encrypted path, set `IS_DEMO` to `false` in `src/config/app.js`, integrate `@fhevm/sdk`, then call `placeOrder(externalEuint32, attestation)`.

## Warning

Do not use this demo directly in production. This is for educational and demonstration purposes only.
