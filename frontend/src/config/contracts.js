export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3" // replace after deployment

// Update with compiler artifact if needed:
// artifacts/contracts/AnonymousTrading.sol/AnonymousTrading.json
// Minimal ABI subset used by this frontend
export const CONTRACT_ABI = [
  {
    "inputs": [
      { "internalType": "string", "name": "baseAsset", "type": "string" },
      { "internalType": "string", "name": "quoteAsset", "type": "string" }
    ],
    "name": "createTradingPair",
    "outputs": [ { "internalType": "uint256", "name": "", "type": "uint256" } ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "pairId", "type": "uint256" },
      { "internalType": "uint32", "name": "price", "type": "uint32" },
      { "internalType": "uint32", "name": "quantity", "type": "uint32" },
      { "internalType": "enum AnonymousTrading.OrderType", "name": "orderType", "type": "uint8" }
    ],
    "name": "placeOrderMock",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "pairId", "type": "uint256" },
      { "internalType": "uint256", "name": "buyOrderId", "type": "uint256" },
      { "internalType": "uint256", "name": "sellOrderId", "type": "uint256" }
    ],
    "name": "executeTrade",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "pairId", "type": "uint256" },
      { "internalType": "uint256", "name": "orderId", "type": "uint256" }
    ],
    "name": "cancelOrder",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [ { "internalType": "uint256", "name": "pairId", "type": "uint256" } ],
    "name": "getTradingPair",
    "outputs": [
      { "internalType": "string", "name": "baseAsset", "type": "string" },
      { "internalType": "string", "name": "quoteAsset", "type": "string" },
      { "internalType": "uint256", "name": "totalVolume", "type": "uint256" },
      { "internalType": "uint256", "name": "activeOrders", "type": "uint256" },
      { "internalType": "bool", "name": "active", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [ { "internalType": "uint256", "name": "pairId", "type": "uint256" } ],
    "name": "getPairOrders",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "trader", "type": "address" },
          { "internalType": "uint256", "name": "amount", "type": "uint256" },
          { "internalType": "bytes32", "name": "priceHandle", "type": "bytes32" },
          { "internalType": "bytes32", "name": "quantityHandle", "type": "bytes32" },
          { "internalType": "enum AnonymousTrading.OrderType", "name": "orderType", "type": "uint8" },
          { "internalType": "enum AnonymousTrading.OrderState", "name": "state", "type": "uint8" },
          { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
          { "internalType": "bool", "name": "paid", "type": "bool" }
        ],
        "internalType": "struct AnonymousTrading.Order[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [ { "internalType": "uint256", "name": "pairId", "type": "uint256" } ],
    "name": "getPairTrades",
    "outputs": [
      {
        "components": [
          { "internalType": "uint256", "name": "tradeId", "type": "uint256" },
          { "internalType": "uint256", "name": "pairId", "type": "uint256" },
          { "internalType": "address", "name": "buyer", "type": "address" },
          { "internalType": "address", "name": "seller", "type": "address" },
          { "internalType": "uint256", "name": "price", "type": "uint256" },
          { "internalType": "uint256", "name": "quantity", "type": "uint256" },
          { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
        ],
        "internalType": "struct AnonymousTrading.Trade[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [ { "internalType": "address", "name": "user", "type": "address" } ],
    "name": "getUserOrders",
    "outputs": [ { "internalType": "uint256[]", "name": "", "type": "uint256[]" } ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [ { "internalType": "address", "name": "user", "type": "address" } ],
    "name": "getUserTrades",
    "outputs": [ { "internalType": "uint256[]", "name": "", "type": "uint256[]" } ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "pairCounter",
    "outputs": [ { "internalType": "uint256", "name": "", "type": "uint256" } ],
    "stateMutability": "view",
    "type": "function"
  }
]
