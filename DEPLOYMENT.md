# Deployment Guide

This guide explains how to deploy the Anonymous Trading Platform to various networks.

## Prerequisites

1. Node.js (v16 or higher)
2. npm or yarn
3. MetaMask or compatible wallet
4. Testnet ETH for gas fees

## Local Development

### 1. Install Dependencies

```bash
# Install all dependencies
npm run install:all

# Or install separately
npm run install:contracts
npm run install:frontend
```

### 2. Compile Contracts

```bash
npm run build:contracts
```

### 3. Deploy Contracts Locally

```bash
# Start local Hardhat network
npx hardhat node

# In another terminal, deploy contracts
npm run deploy:contracts
```

### 4. Update Contract Address

After deployment, update the contract address in `frontend/src/config/contracts.js`:

```javascript
export const CONTRACT_ADDRESS = "0xYourDeployedContractAddress"
```

### 5. Start Frontend

```bash
npm run dev:frontend
```

## Testnet Deployment (Sepolia)

### 1. Environment Setup

Create a `.env` file in the `contracts/` directory:

```bash
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here
```

### 2. Deploy to Sepolia

```bash
cd contracts
npm run deploy:sepolia
```

### 3. Verify Contract (Optional)

```bash
npx hardhat verify --network sepolia CONTRACT_ADDRESS
```

## Production Deployment

### 1. Security Considerations

- **Never use demo mode in production**
- Set `IS_DEMO = false` in `frontend/src/config/app.js`
- Integrate proper FHEVM SDK
- Implement proper access controls
- Add comprehensive testing

### 2. Environment Configuration

```bash
# Production environment variables
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_production_private_key
```

### 3. Build for Production

```bash
npm run build
```

### 4. Deploy Frontend

Deploy the `frontend/dist/` directory to your preferred hosting service:

- Vercel
- Netlify
- AWS S3 + CloudFront
- IPFS

## Network Configuration

### Supported Networks

- **Local**: Hardhat local network
- **Sepolia**: Ethereum testnet
- **Mainnet**: Ethereum mainnet (production)

### Adding New Networks

1. Update `hardhat.config.js`:

```javascript
networks: {
  yourNetwork: {
    url: "YOUR_RPC_URL",
    accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
  }
}
```

2. Add deployment script:

```bash
npm run deploy:yourNetwork
```

## Troubleshooting

### Common Issues

1. **Gas Estimation Failed**
   - Increase gas limit in transaction
   - Check network congestion

2. **Contract Deployment Failed**
   - Verify RPC URL and private key
   - Ensure sufficient ETH for gas

3. **Frontend Connection Issues**
   - Check contract address
   - Verify network configuration
   - Clear browser cache

### Support

For deployment issues, please check:

1. Network status
2. Gas prices
3. Contract compilation
4. Environment variables

## Security Notes

⚠️ **Important**: This is a demonstration project. For production use:

1. Implement proper access controls
2. Add comprehensive testing
3. Use audited FHEVM libraries
4. Implement proper key management
5. Add monitoring and logging
