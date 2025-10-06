# Installation Guide

This guide will help you set up the Anonymous Trading Platform on your local machine.

## System Requirements

- **Node.js**: Version 16.0 or higher
- **npm**: Version 7.0 or higher (comes with Node.js)
- **Git**: For cloning the repository
- **MetaMask**: Browser extension for wallet connection

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/anonymous-trading-platform.git
cd anonymous-trading-platform
```

### 2. Install Dependencies

```bash
# Install all dependencies (contracts + frontend)
npm run install:all

# Or install separately if needed
npm run install:contracts  # Smart contracts dependencies
npm run install:frontend   # Frontend dependencies
```

### 3. Environment Setup

#### For Smart Contracts

Create a `.env` file in the `contracts/` directory:

```bash
cd contracts
cp env.example .env
```

Edit the `.env` file with your configuration:

```bash
# For testnet deployment
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here

# For local development, you can leave these empty
```

#### For Frontend

The frontend doesn't require environment variables for basic functionality.

### 4. Compile Smart Contracts

```bash
npm run build:contracts
```

### 5. Start Development

#### Option A: Local Hardhat Network

```bash
# Terminal 1: Start local blockchain
cd contracts
npx hardhat node

# Terminal 2: Deploy contracts
npm run deploy:contracts

# Terminal 3: Start frontend
npm run dev:frontend
```

#### Option B: Use Existing Testnet

```bash
# Deploy to Sepolia testnet
cd contracts
npm run deploy:sepolia

# Update contract address in frontend/src/config/contracts.js
# Then start frontend
npm run dev:frontend
```

## Detailed Installation

### Smart Contracts Setup

1. **Navigate to contracts directory**:
   ```bash
   cd contracts
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Verify installation**:
   ```bash
   npx hardhat compile
   ```

4. **Run tests** (optional):
   ```bash
   npm run test
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Open browser**: Navigate to `http://localhost:5173`

## Configuration

### Demo Mode

The application runs in demo mode by default. To enable production FHEVM features:

1. Edit `frontend/src/config/app.js`:
   ```javascript
   export const IS_DEMO = false;
   ```

2. Install FHEVM SDK:
   ```bash
   cd frontend
   npm install @fhevm/sdk
   ```

### Network Configuration

#### Local Development

- **Network**: Hardhat Local
- **Chain ID**: 31337
- **RPC URL**: http://localhost:8545

#### Sepolia Testnet

- **Network**: Sepolia
- **Chain ID**: 11155111
- **RPC URL**: https://sepolia.infura.io/v3/YOUR_KEY

## Troubleshooting

### Common Issues

#### 1. Node.js Version Issues

```bash
# Check Node.js version
node --version

# If version is too old, update Node.js
# Visit https://nodejs.org/ for latest version
```

#### 2. npm Installation Issues

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 3. Hardhat Compilation Issues

```bash
# Clear Hardhat cache
npx hardhat clean

# Recompile
npx hardhat compile
```

#### 4. Frontend Build Issues

```bash
# Clear Vite cache
rm -rf frontend/node_modules/.vite

# Reinstall dependencies
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### 5. Wallet Connection Issues

- Ensure MetaMask is installed and unlocked
- Check that you're on the correct network
- Try refreshing the page
- Clear browser cache

### Getting Help

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review error messages in browser console
3. Check network connectivity
4. Verify all dependencies are installed correctly

## Next Steps

After successful installation:

1. **Read the [README.md](README.md)** for project overview
2. **Check [DEPLOYMENT.md](DEPLOYMENT.md)** for deployment instructions
3. **Explore the code** to understand the implementation
4. **Test the application** with demo transactions

## Development Tips

### Smart Contract Development

- Use `npx hardhat console` for interactive testing
- Check `contracts/scripts/` for deployment scripts
- Use `npx hardhat test` to run test suite

### Frontend Development

- Use browser dev tools to debug
- Check console for error messages
- Use React DevTools extension for component debugging

### General Development

- Keep dependencies updated
- Use version control (Git)
- Test on multiple networks
- Document any custom modifications
