export interface StockData {
  symbol: string
  name: string
  current_price: number
  change: number
  change_percent: number
  market_cap: number
  volume: number
  pe_ratio: number | null
  week_52_high: number
  week_52_low: number
  chart_data: ChartDataPoint[]
}

export interface ChartDataPoint {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface PredictionData {
  symbol: string
  current_price: number
  predictions: Prediction[]
  trend: "bullish" | "bearish"
  trend_strength: number
  model_accuracy: number
  analysis: {
    ma_7: number
    ma_21: number
    volatility: number
    recommendation: "Buy" | "Hold" | "Sell"
  }
}

export interface Prediction {
  date: string
  predicted_price: number
  confidence: number
}

export interface SearchResult {
  symbol: string
  name: string
}

export interface MarketIndex {
  symbol: string
  name: string
  price: number
  change: number
  change_percent: number
}

export async function fetchStock(symbol: string, period = "1mo"): Promise<StockData> {
  const res = await fetch(`/api/stock/${symbol}?period=${period}`)
  if (!res.ok) {
    throw new Error("Failed to fetch stock data")
  }
  return res.json()
}

export async function fetchPrediction(symbol: string, days = 7): Promise<PredictionData> {
  const res = await fetch(`/api/stock/${symbol}/predict?days=${days}`)
  if (!res.ok) {
    throw new Error("Failed to fetch prediction")
  }
  return res.json()
}

export async function searchStocks(query: string): Promise<SearchResult[]> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
  if (!res.ok) {
    throw new Error("Search failed")
  }
  const data = await res.json()
  return data.results
}

export async function fetchMarketOverview(): Promise<MarketIndex[]> {
  const res = await fetch("/api/market/overview")
  if (!res.ok) {
    throw new Error("Failed to fetch market overview")
  }
  const data = await res.json()
  return data.indices
}
