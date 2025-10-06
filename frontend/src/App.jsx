import React, { useEffect, useMemo, useState } from 'react'
import { BrowserProvider, Contract, parseEther } from 'ethers'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './config/contracts'
import { IS_DEMO } from './config/app'
import { TrendingUp, TrendingDown, Plus, Eye, EyeOff } from 'lucide-react'
import './index.css'

export default function App() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [account, setAccount] = useState('')

  // Trading pair creation
  const [baseAsset, setBaseAsset] = useState('ETH')
  const [quoteAsset, setQuoteAsset] = useState('USDC')
  const [pairId, setPairId] = useState('0')

  // Order placement
  const [orderPrice, setOrderPrice] = useState('100')
  const [orderQuantity, setOrderQuantity] = useState('10')
  const [orderType, setOrderType] = useState('0') // 0=Buy, 1=Sell
  const [orderAmount, setOrderAmount] = useState('0.1')

  // Trade execution
  const [buyOrderId, setBuyOrderId] = useState('0')
  const [sellOrderId, setSellOrderId] = useState('0')

  // Order cancellation
  const [cancelOrderId, setCancelOrderId] = useState('0')

  const [status, setStatus] = useState('')
  const [tradingPairs, setTradingPairs] = useState([])
  const [selectedPair, setSelectedPair] = useState(null)
  const [orders, setOrders] = useState([])
  const [trades, setTrades] = useState([])

  const contract = useMemo(() => {
    if (!signer) return null
    try {
      return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
    } catch {
      return null
    }
  }, [signer])

  useEffect(() => {
    if (!window.ethereum) return
    const prov = new BrowserProvider(window.ethereum)
    setProvider(prov)
  }, [])

  async function connect() {
    if (!provider) return
    try {
      await provider.send('eth_requestAccounts', [])
      const s = await provider.getSigner()
      setSigner(s)
      setAccount(await s.getAddress())
      setStatus('Wallet connected successfully')
    } catch (error) {
      setStatus(`Connection failed: ${error.message}`)
    }
  }

  async function onCreateTradingPair() {
    if (!contract) return
    try {
      setStatus('Creating trading pair...')
      const fee = await provider.getFeeData()
      const estGas = await contract.createTradingPair.estimateGas(baseAsset.trim(), quoteAsset.trim()).catch(() => 300000n)
      const tx = await contract.createTradingPair(
        baseAsset.trim(),
        quoteAsset.trim(),
        {
          gasLimit: estGas,
          maxFeePerGas: fee.maxFeePerGas ?? undefined,
          maxPriorityFeePerGas: fee.maxPriorityFeePerGas ?? undefined
        }
      )
      await tx.wait()
      const newId = (await contract.pairCounter()) - 1n
      setPairId(String(newId))
      setStatus(`Trading pair created: ${baseAsset}/${quoteAsset} (ID: ${newId})`)
      await loadTradingPairs()
    } catch (e) {
      console.error(e)
      setStatus(`Creation failed: ${e?.reason || e?.message || 'unknown error'}`)
    }
  }

  async function onPlaceOrder() {
    if (!contract) return
    try {
      setStatus('Placing order...')
      if (IS_DEMO) {
        const tx = await contract.placeOrderMock(
          pairId, 
          parseInt(orderPrice), 
          parseInt(orderQuantity), 
          parseInt(orderType),
          { value: parseEther(orderAmount) }
        )
        await tx.wait()
        setStatus(`Order placed: ${orderType === '0' ? 'Buy' : 'Sell'} ${orderQuantity} @ ${orderPrice}`)
        await loadOrders()
      } else {
        throw new Error('Production path disabled (set IS_DEMO=false to enable)')
      }
    } catch (e) {
      console.error(e)
      setStatus(`Order failed: ${e?.reason || e?.message || 'unknown error'}`)
    }
  }

  async function onExecuteTrade() {
    if (!contract) return
    try {
      setStatus('Executing trade...')
      const tx = await contract.executeTrade(pairId, buyOrderId, sellOrderId)
      await tx.wait()
      setStatus('Trade executed successfully')
      await loadOrders()
      await loadTrades()
    } catch (e) {
      console.error(e)
      setStatus(`Trade execution failed: ${e?.reason || e?.message || 'unknown error'}`)
    }
  }

  async function onCancelOrder() {
    if (!contract) return
    try {
      setStatus('Cancelling order...')
      const tx = await contract.cancelOrder(pairId, cancelOrderId)
      await tx.wait()
      setStatus('Order cancelled successfully')
      await loadOrders()
    } catch (e) {
      console.error(e)
      setStatus(`Cancellation failed: ${e?.reason || e?.message || 'unknown error'}`)
    }
  }

  async function loadTradingPairs() {
    if (!contract) return
    try {
      const pairCount = await contract.pairCounter()
      const pairs = []
      for (let i = 0; i < pairCount; i++) {
        const pair = await contract.getTradingPair(i)
        pairs.push({
          id: i,
          baseAsset: pair.baseAsset,
          quoteAsset: pair.quoteAsset,
          totalVolume: pair.totalVolume.toString(),
          activeOrders: pair.activeOrders.toString(),
          active: pair.active
        })
      }
      setTradingPairs(pairs)
    } catch (error) {
      console.error('Failed to load trading pairs:', error)
    }
  }

  async function loadOrders() {
    if (!contract || !selectedPair) return
    try {
      const pairOrders = await contract.getPairOrders(selectedPair.id)
      setOrders(pairOrders)
    } catch (error) {
      console.error('Failed to load orders:', error)
    }
  }

  async function loadTrades() {
    if (!contract || !selectedPair) return
    try {
      const pairTrades = await contract.getPairTrades(selectedPair.id)
      setTrades(pairTrades)
    } catch (error) {
      console.error('Failed to load trades:', error)
    }
  }

  useEffect(() => {
    if (contract) {
      loadTradingPairs()
    }
  }, [contract])

  useEffect(() => {
    if (selectedPair) {
      loadOrders()
      loadTrades()
    }
  }, [selectedPair, contract])

  return (
    <div className="app">
      <div className="header">
        <h1>Anonymous Trading Platform</h1>
        <p>Privacy-preserving decentralized trading with FHE technology</p>
      </div>

      <div className="wallet-section">
        <button className="wallet-button" onClick={connect}>
          {account ? `Connected: ${account.slice(0,6)}...${account.slice(-4)}` : 'Connect Wallet'}
        </button>
      </div>

      <div className="grid">
        <div className="card">
          <h2><Plus size={20} /> Create Trading Pair</h2>
          <div className="row">
            <label>Base Asset</label>
            <input 
              value={baseAsset} 
              onChange={e => setBaseAsset(e.target.value)} 
              placeholder="e.g., ETH"
            />
          </div>
          <div className="row">
            <label>Quote Asset</label>
            <input 
              value={quoteAsset} 
              onChange={e => setQuoteAsset(e.target.value)} 
              placeholder="e.g., USDC"
            />
          </div>
          <button onClick={onCreateTradingPair}>Create Pair</button>
        </div>

        <div className="card">
          <h2><TrendingUp size={20} /> Place Order</h2>
          <div className="row">
            <label>Pair ID</label>
            <input 
              value={pairId} 
              onChange={e => setPairId(e.target.value)} 
              placeholder="0"
            />
          </div>
          <div className="row">
            <label>Order Type</label>
            <select value={orderType} onChange={e => setOrderType(e.target.value)}>
              <option value="0">Buy</option>
              <option value="1">Sell</option>
            </select>
          </div>
          <div className="row">
            <label>Price</label>
            <input 
              value={orderPrice} 
              onChange={e => setOrderPrice(e.target.value)} 
              placeholder="100"
            />
          </div>
          <div className="row">
            <label>Quantity</label>
            <input 
              value={orderQuantity} 
              onChange={e => setOrderQuantity(e.target.value)} 
              placeholder="10"
            />
          </div>
          <div className="row">
            <label>Amount (ETH)</label>
            <input 
              value={orderAmount} 
              onChange={e => setOrderAmount(e.target.value)} 
              placeholder="0.1"
            />
          </div>
          <button onClick={onPlaceOrder}>Place Order</button>
        </div>

        <div className="card">
          <h2><Eye size={20} /> Execute Trade</h2>
          <div className="row">
            <label>Pair ID</label>
            <input 
              value={pairId} 
              onChange={e => setPairId(e.target.value)} 
              placeholder="0"
            />
          </div>
          <div className="row">
            <label>Buy Order ID</label>
            <input 
              value={buyOrderId} 
              onChange={e => setBuyOrderId(e.target.value)} 
              placeholder="0"
            />
          </div>
          <div className="row">
            <label>Sell Order ID</label>
            <input 
              value={sellOrderId} 
              onChange={e => setSellOrderId(e.target.value)} 
              placeholder="1"
            />
          </div>
          <button onClick={onExecuteTrade}>Execute Trade</button>
        </div>

        <div className="card">
          <h2><EyeOff size={20} /> Cancel Order</h2>
          <div className="row">
            <label>Pair ID</label>
            <input 
              value={pairId} 
              onChange={e => setPairId(e.target.value)} 
              placeholder="0"
            />
          </div>
          <div className="row">
            <label>Order ID</label>
            <input 
              value={cancelOrderId} 
              onChange={e => setCancelOrderId(e.target.value)} 
              placeholder="0"
            />
          </div>
          <button onClick={onCancelOrder}>Cancel Order</button>
        </div>
      </div>

      {tradingPairs.length > 0 && (
        <div className="card">
          <h2>Trading Pairs</h2>
          <div className="grid">
            {tradingPairs.map(pair => (
              <div 
                key={pair.id} 
                className={`trading-pair ${selectedPair?.id === pair.id ? 'selected' : ''}`}
                onClick={() => setSelectedPair(pair)}
              >
                <div className="pair-header">
                  <div className="pair-symbol">{pair.baseAsset}/{pair.quoteAsset}</div>
                  <div className="pair-volume">Vol: {pair.totalVolume}</div>
                </div>
                <div>Active Orders: {pair.activeOrders}</div>
                <div>Status: {pair.active ? 'Active' : 'Inactive'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedPair && (
        <div className="card">
          <h2>Orders for {selectedPair.baseAsset}/{selectedPair.quoteAsset}</h2>
          <div className="orders-list">
            {orders.map((order, index) => (
              <div key={index} className="order-item">
                <div>
                  <span className={`order-type ${order.orderType === 0 ? 'buy' : 'sell'}`}>
                    {order.orderType === 0 ? 'BUY' : 'SELL'}
                  </span>
                  <span style={{ marginLeft: '12px' }}>
                    Qty: {Number(order.quantityHandle) & 0xFFFFFFFF} | 
                    Price: {Number(order.priceHandle) & 0xFFFFFFFF}
                  </span>
                </div>
                <div>
                  {order.state === 0 ? 'Active' : order.state === 1 ? 'Filled' : 'Cancelled'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedPair && trades.length > 0 && (
        <div className="card">
          <h2>Recent Trades for {selectedPair.baseAsset}/{selectedPair.quoteAsset}</h2>
          <div className="orders-list">
            {trades.map((trade, index) => (
              <div key={index} className="order-item">
                <div>
                  <span>Trade #{trade.tradeId}</span>
                  <span style={{ marginLeft: '12px' }}>
                    {trade.quantity} @ {trade.price}
                  </span>
                </div>
                <div>
                  {trade.buyer.slice(0,6)}...{trade.buyer.slice(-4)} ↔ {trade.seller.slice(0,6)}...{trade.seller.slice(-4)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {status && (
        <div className={`status ${status.includes('failed') || status.includes('error') ? 'error' : ''}`}>
          {status}
        </div>
      )}
    </div>
  )
}
