"use client"

import { useState, useEffect } from "react"
import { AuthProvider } from "@/lib/auth-context"
import { Header } from "@/components/header"
import { StockChart } from "@/components/stock-chart"
import { PredictionPanel } from "@/components/prediction-panel"
import { MarketOverview } from "@/components/market-overview"
import { Watchlist } from "@/components/watchlist"
import { fetchStock, fetchPrediction, fetchMarketOverview, StockData, PredictionData, MarketIndex } from "@/lib/api"
import { Brain, TrendingUp, Shield, Zap } from "lucide-react"

function Dashboard() {
  const [selectedSymbol, setSelectedSymbol] = useState<string>("AAPL")
  const [period, setPeriod] = useState("1mo")
  const [stockData, setStockData] = useState<StockData | null>(null)
  const [predictionData, setPredictionData] = useState<PredictionData | null>(null)
  const [marketIndices, setMarketIndices] = useState<MarketIndex[]>([])
  const [isLoadingStock, setIsLoadingStock] = useState(true)
  const [isLoadingPrediction, setIsLoadingPrediction] = useState(true)
  const [isLoadingMarket, setIsLoadingMarket] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const watchlistSymbols = ["AAPL", "GOOGL", "MSFT", "TSLA", "NVDA", "META"]

  useEffect(() => {
    loadMarketOverview()
  }, [])

  useEffect(() => {
    if (selectedSymbol) {
      loadStockData(selectedSymbol, period)
      loadPrediction(selectedSymbol)
    }
  }, [selectedSymbol, period])

  async function loadMarketOverview() {
    setIsLoadingMarket(true)
    try {
      const data = await fetchMarketOverview()
      setMarketIndices(data)
    } catch {
      console.log("[v0] Failed to load market overview")
    } finally {
      setIsLoadingMarket(false)
    }
  }

  async function loadStockData(symbol: string, timePeriod: string) {
    setIsLoadingStock(true)
    setError(null)
    try {
      const data = await fetchStock(symbol, timePeriod)
      setStockData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stock data")
    } finally {
      setIsLoadingStock(false)
    }
  }

  async function loadPrediction(symbol: string) {
    setIsLoadingPrediction(true)
    try {
      const data = await fetchPrediction(symbol, 7)
      setPredictionData(data)
    } catch {
      console.log("[v0] Failed to load prediction")
    } finally {
      setIsLoadingPrediction(false)
    }
  }

  function handleStockSelect(symbol: string) {
    setSelectedSymbol(symbol)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onStockSelect={handleStockSelect} />

      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Market Overview */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Market Overview</h2>
          <MarketOverview indices={marketIndices} isLoading={isLoadingMarket} />
        </section>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Watchlist */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <Watchlist
              symbols={watchlistSymbols}
              onSelect={handleStockSelect}
              selectedSymbol={selectedSymbol}
            />
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 order-1 lg:order-2 space-y-6">
            {error ? (
              <div className="rounded-2xl bg-danger/10 border border-danger/20 p-8 text-center">
                <p className="text-danger font-medium">{error}</p>
                <button
                  onClick={() => loadStockData(selectedSymbol, period)}
                  className="mt-4 rounded-xl bg-danger px-6 py-2 text-white font-medium hover:bg-danger/90"
                >
                  Retry
                </button>
              </div>
            ) : isLoadingStock ? (
              <div className="rounded-2xl bg-card border border-border p-8">
                <div className="flex items-center justify-center h-64">
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                    <p className="text-muted-foreground">Loading stock data...</p>
                  </div>
                </div>
              </div>
            ) : stockData ? (
              <StockChart
                data={stockData}
                period={period}
                onPeriodChange={setPeriod}
              />
            ) : null}

            {/* AI Prediction Panel */}
            {predictionData && (
              <PredictionPanel data={predictionData} isLoading={isLoadingPrediction} />
            )}
          </div>
        </div>

        {/* Features Section */}
        <section className="mt-16 mb-8">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">
            Powered by Advanced AI
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-card border border-border p-6 text-center hover:border-primary/50 transition-colors">
              <div className="mx-auto w-fit rounded-xl bg-primary/20 p-4 mb-4">
                <Brain className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">AI Predictions</h3>
              <p className="text-muted-foreground text-sm">
                Machine learning models analyze historical data to predict future stock prices with high accuracy.
              </p>
            </div>
            <div className="rounded-2xl bg-card border border-border p-6 text-center hover:border-primary/50 transition-colors">
              <div className="mx-auto w-fit rounded-xl bg-success/20 p-4 mb-4">
                <TrendingUp className="h-8 w-8 text-success" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Real-Time Data</h3>
              <p className="text-muted-foreground text-sm">
                Live stock prices and market data updated in real-time from trusted financial sources.
              </p>
            </div>
            <div className="rounded-2xl bg-card border border-border p-6 text-center hover:border-primary/50 transition-colors">
              <div className="mx-auto w-fit rounded-xl bg-chart-4/20 p-4 mb-4">
                <Shield className="h-8 w-8 text-chart-4" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Secure Platform</h3>
              <p className="text-muted-foreground text-sm">
                Your data is protected with enterprise-grade security and encrypted connections.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-16">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-primary p-1.5">
                <Brain className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">StockAI</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Disclaimer: This is for educational purposes only. Not financial advice.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Zap className="h-4 w-4 text-primary" />
              <span>Powered by AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  )
}
