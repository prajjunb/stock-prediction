"use client"

import { cn, formatCurrency } from "@/lib/utils"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import useSWR from "swr"
import { fetchStock } from "@/lib/api"

interface WatchlistProps {
  symbols: string[]
  onSelect: (symbol: string) => void
  selectedSymbol: string | null
}

export function Watchlist({ symbols, onSelect, selectedSymbol }: WatchlistProps) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <h3 className="text-lg font-semibold text-foreground mb-4">Watchlist</h3>
      <div className="space-y-2">
        {symbols.map((symbol) => (
          <WatchlistItem
            key={symbol}
            symbol={symbol}
            isSelected={selectedSymbol === symbol}
            onClick={() => onSelect(symbol)}
          />
        ))}
      </div>
    </div>
  )
}

interface WatchlistItemProps {
  symbol: string
  isSelected: boolean
  onClick: () => void
}

function WatchlistItem({ symbol, isSelected, onClick }: WatchlistItemProps) {
  const { data, isLoading } = useSWR(
    `stock-${symbol}`,
    () => fetchStock(symbol, "1d"),
    { refreshInterval: 60000 }
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-between rounded-xl bg-muted p-3">
        <span className="font-mono font-bold text-foreground">{symbol}</span>
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const isPositive = data ? data.change >= 0 : true

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-xl p-3 transition-all",
        isSelected ? "bg-primary/20 border border-primary" : "bg-muted hover:bg-muted/80"
      )}
    >
      <div className="text-left">
        <p className="font-mono font-bold text-foreground">{symbol}</p>
        {data && (
          <p className="text-sm text-muted-foreground truncate max-w-24">
            {data.name}
          </p>
        )}
      </div>
      {data && (
        <div className="text-right">
          <p className="font-semibold text-foreground">
            {formatCurrency(data.current_price)}
          </p>
          <div className={cn(
            "flex items-center justify-end gap-1 text-xs font-medium",
            isPositive ? "text-success" : "text-danger"
          )}>
            {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <span>{isPositive ? "+" : ""}{data.change_percent.toFixed(2)}%</span>
          </div>
        </div>
      )}
    </button>
  )
}
