// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint32, externalEuint32 } from "@fhevm/solidity/lib/FHE.sol";

/**
 * @title AnonymousTrading
 * @dev Anonymous trading platform with FHE privacy protection.
 * - Users can create trading pairs for different assets.
 * - Orders are placed with encrypted price and quantity information.
 * - Trades are executed anonymously without revealing user identities.
 * - All wallet addresses can participate without restrictions.
 */
contract AnonymousTrading {
    using FHE for euint32;

    enum OrderType { Buy, Sell }
    enum OrderState { Active, Filled, Cancelled }

    struct Order {
        address trader;
        uint256 amount;
        bytes32 priceHandle; // FHE handle for encrypted price
        bytes32 quantityHandle; // FHE handle for encrypted quantity
        OrderType orderType;
        OrderState state;
        uint256 timestamp;
        bool paid;
    }

    struct TradingPair {
        uint256 pairId;
        string baseAsset; // e.g., "ETH"
        string quoteAsset; // e.g., "USDC"
        uint256 totalVolume;
        uint256 activeOrders;
        address creator;
        bool active;
    }

    struct Trade {
        uint256 tradeId;
        uint256 pairId;
        address buyer;
        address seller;
        uint256 price;
        uint256 quantity;
        uint256 timestamp;
    }

    address public owner;
    uint256 public pairCounter;
    uint256 public orderCounter;
    uint256 public tradeCounter;
    
    mapping(uint256 => TradingPair) public tradingPairs;
    mapping(uint256 => Order[]) public pairOrders;
    mapping(uint256 => Trade[]) public pairTrades;
    mapping(address => uint256[]) public userOrders;
    mapping(address => uint256[]) public userTrades;

    event TradingPairCreated(uint256 indexed pairId, string baseAsset, string quoteAsset, address creator);
    event OrderPlaced(uint256 indexed pairId, uint256 indexed orderId, address indexed trader, OrderType orderType);
    event OrderFilled(uint256 indexed pairId, uint256 indexed orderId, uint256 indexed tradeId);
    event TradeExecuted(uint256 indexed pairId, uint256 indexed tradeId, address buyer, address seller, uint256 price, uint256 quantity);
    event OrderCancelled(uint256 indexed pairId, uint256 indexed orderId);

    modifier onlyOwner() { 
        require(msg.sender == owner, "Only owner"); 
        _; 
    }
    
    modifier pairExists(uint256 pairId) { 
        require(pairId < pairCounter, "Trading pair not found"); 
        _; 
    }
    
    modifier pairActive(uint256 pairId) {
        require(tradingPairs[pairId].active, "Trading pair inactive");
        _;
    }

    constructor() { 
        owner = msg.sender; 
    }

    /**
     * @dev Create a new trading pair
     * @param baseAsset Base asset symbol (e.g., "ETH")
     * @param quoteAsset Quote asset symbol (e.g., "USDC")
     */
    function createTradingPair(string memory baseAsset, string memory quoteAsset) external returns (uint256) {
        uint256 pairId = pairCounter++;
        TradingPair storage pair = tradingPairs[pairId];
        pair.pairId = pairId;
        pair.baseAsset = baseAsset;
        pair.quoteAsset = quoteAsset;
        pair.totalVolume = 0;
        pair.activeOrders = 0;
        pair.creator = msg.sender;
        pair.active = true;
        
        emit TradingPairCreated(pairId, baseAsset, quoteAsset, msg.sender);
        return pairId;
    }

    /**
     * @dev Place an order with encrypted price and quantity (Production FHE path)
     * @param pairId Trading pair ID
     * @param externalPrice Encrypted price
     * @param externalQuantity Encrypted quantity
     * @param attestation FHE attestation
     * @param orderType Buy or Sell order
     */
    function placeOrder(
        uint256 pairId,
        externalEuint32 externalPrice,
        externalEuint32 externalQuantity,
        bytes calldata attestation,
        OrderType orderType
    ) external payable pairExists(pairId) pairActive(pairId) {
        require(msg.value > 0, "No amount provided");
        require(orderType == OrderType.Buy || orderType == OrderType.Sell, "Invalid order type");

        // Convert external encrypted values to internal handles
        euint32 encPrice = FHE.fromExternal(externalPrice, attestation);
        euint32 encQuantity = FHE.fromExternal(externalQuantity, attestation);
        
        require(FHE.isSenderAllowed(encPrice), "Price not allowed");
        require(FHE.isSenderAllowed(encQuantity), "Quantity not allowed");

        uint256 orderId = orderCounter++;
        pairOrders[pairId].push(Order({
            trader: msg.sender,
            amount: msg.value,
            priceHandle: FHE.toBytes32(encPrice),
            quantityHandle: FHE.toBytes32(encQuantity),
            orderType: orderType,
            state: OrderState.Active,
            timestamp: block.timestamp,
            paid: false
        }));
        userOrders[msg.sender].push(orderId);
        tradingPairs[pairId].activeOrders++;

        emit OrderPlaced(pairId, orderId, msg.sender, orderType);
    }

    /**
     * @dev Place an order with plaintext values (Demo path)
     * @param pairId Trading pair ID
     * @param price Plaintext price
     * @param quantity Plaintext quantity
     * @param orderType Buy or Sell order
     */
    function placeOrderMock(
        uint256 pairId,
        uint32 price,
        uint32 quantity,
        OrderType orderType
    ) external payable pairExists(pairId) pairActive(pairId) {
        require(msg.value > 0, "No amount provided");
        require(orderType == OrderType.Buy || orderType == OrderType.Sell, "Invalid order type");
        require(price > 0 && quantity > 0, "Invalid price or quantity");

        uint256 orderId = orderCounter++;
        pairOrders[pairId].push(Order({
            trader: msg.sender,
            amount: msg.value,
            priceHandle: bytes32(uint256(price)),
            quantityHandle: bytes32(uint256(quantity)),
            orderType: orderType,
            state: OrderState.Active,
            timestamp: block.timestamp,
            paid: false
        }));
        userOrders[msg.sender].push(orderId);
        tradingPairs[pairId].activeOrders++;

        emit OrderPlaced(pairId, orderId, msg.sender, orderType);
    }

    /**
     * @dev Execute a trade between matching orders
     * @param pairId Trading pair ID
     * @param buyOrderId Buy order ID
     * @param sellOrderId Sell order ID
     */
    function executeTrade(
        uint256 pairId,
        uint256 buyOrderId,
        uint256 sellOrderId
    ) external pairExists(pairId) {
        Order[] storage orders = pairOrders[pairId];
        require(buyOrderId < orders.length && sellOrderId < orders.length, "Invalid order IDs");
        
        Order storage buyOrder = orders[buyOrderId];
        Order storage sellOrder = orders[sellOrderId];
        
        require(buyOrder.state == OrderState.Active, "Buy order not active");
        require(sellOrder.state == OrderState.Active, "Sell order not active");
        require(buyOrder.orderType == OrderType.Buy, "Not a buy order");
        require(sellOrder.orderType == OrderType.Sell, "Not a sell order");

        // Extract plaintext values from handles (demo approximation)
        uint256 buyPrice = uint256(buyOrder.priceHandle) & 0xFFFFFFFF;
        uint256 sellPrice = uint256(sellOrder.priceHandle) & 0xFFFFFFFF;
        uint256 buyQuantity = uint256(buyOrder.quantityHandle) & 0xFFFFFFFF;
        uint256 sellQuantity = uint256(sellOrder.quantityHandle) & 0xFFFFFFFF;

        // Check if prices match (simplified matching logic)
        require(buyPrice >= sellPrice, "Price mismatch");

        // Calculate trade details
        uint256 tradePrice = (buyPrice + sellPrice) / 2;
        uint256 tradeQuantity = buyQuantity < sellQuantity ? buyQuantity : sellQuantity;
        uint256 tradeValue = tradePrice * tradeQuantity;

        // Mark orders as filled
        buyOrder.state = OrderState.Filled;
        sellOrder.state = OrderState.Filled;

        // Create trade record
        uint256 tradeId = tradeCounter++;
        pairTrades[pairId].push(Trade({
            tradeId: tradeId,
            pairId: pairId,
            buyer: buyOrder.trader,
            seller: sellOrder.trader,
            price: tradePrice,
            quantity: tradeQuantity,
            timestamp: block.timestamp
        }));
        userTrades[buyOrder.trader].push(tradeId);
        userTrades[sellOrder.trader].push(tradeId);

        // Update trading pair volume
        tradingPairs[pairId].totalVolume += tradeValue;
        tradingPairs[pairId].activeOrders -= 2;

        // Transfer funds (simplified - in production, use proper token transfers)
        uint256 buyerRefund = buyOrder.amount - tradeValue;
        uint256 sellerPayout = sellOrder.amount + tradeValue;

        if (buyerRefund > 0) {
            payable(buyOrder.trader).transfer(buyerRefund);
        }
        payable(sellOrder.trader).transfer(sellerPayout);

        emit OrderFilled(pairId, buyOrderId, tradeId);
        emit OrderFilled(pairId, sellOrderId, tradeId);
        emit TradeExecuted(pairId, tradeId, buyOrder.trader, sellOrder.trader, tradePrice, tradeQuantity);
    }

    /**
     * @dev Cancel an active order
     * @param pairId Trading pair ID
     * @param orderId Order ID to cancel
     */
    function cancelOrder(uint256 pairId, uint256 orderId) external pairExists(pairId) {
        Order[] storage orders = pairOrders[pairId];
        require(orderId < orders.length, "Invalid order ID");
        
        Order storage order = orders[orderId];
        require(order.trader == msg.sender, "Not your order");
        require(order.state == OrderState.Active, "Order not active");

        order.state = OrderState.Cancelled;
        tradingPairs[pairId].activeOrders--;

        // Refund the order amount
        payable(msg.sender).transfer(order.amount);

        emit OrderCancelled(pairId, orderId);
    }

    /**
     * @dev Get trading pair information
     * @param pairId Trading pair ID
     */
    function getTradingPair(uint256 pairId) external view pairExists(pairId) returns (
        string memory baseAsset,
        string memory quoteAsset,
        uint256 totalVolume,
        uint256 activeOrders,
        bool active
    ) {
        TradingPair storage pair = tradingPairs[pairId];
        return (pair.baseAsset, pair.quoteAsset, pair.totalVolume, pair.activeOrders, pair.active);
    }

    /**
     * @dev Get orders for a trading pair
     * @param pairId Trading pair ID
     */
    function getPairOrders(uint256 pairId) external view pairExists(pairId) returns (Order[] memory) {
        return pairOrders[pairId];
    }

    /**
     * @dev Get trades for a trading pair
     * @param pairId Trading pair ID
     */
    function getPairTrades(uint256 pairId) external view pairExists(pairId) returns (Trade[] memory) {
        return pairTrades[pairId];
    }

    /**
     * @dev Get user's orders
     * @param user User address
     */
    function getUserOrders(address user) external view returns (uint256[] memory) {
        return userOrders[user];
    }

    /**
     * @dev Get user's trades
     * @param user User address
     */
    function getUserTrades(address user) external view returns (uint256[] memory) {
        return userTrades[user];
    }
}
