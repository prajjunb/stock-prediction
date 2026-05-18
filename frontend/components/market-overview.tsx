"use client"

import { cn, formatCurrency } from "@/lib/utils"
import { MarketIndex } from "@/lib/api"
import { TrendingUp, TrendingDown } from "lucide-react"

interface MarketOverviewProps {
  indices: MarketIndex[]
  isLoading: boolean
}

export function MarketOverview({ indices, isLoading }: MarketOverviewProps) {
  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex-shrink-0 rounded-xl bg-card border border-border p-4 w-48 animate-pulse">
            <div className="h-4 w-20 bg-muted rounded mb-2" />
            <div className="h-6 w-24 bg-muted rounded mb-1" />
            <div className="h-4 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {indices.map((index) => {
        const isPositive = index.change >= 0
        return (
          <div
            key={index.symbol}
            className="flex-shrink-0 rounded-xl bg-card border border-border p-4 min-w-48 hover:border-primary/50 transition-colors"
          >
            <p className="text-sm text-muted-foreground">{index.name}</p>
            <p className="text-xl font-bold text-foreground mt-1">
              {formatCurrency(index.price)}
            </p>
            <div className={cn(
              "flex items-center gap-1 text-sm font-medium mt-1",
              isPositive ? "text-success" : "text-danger"
            )}>
              {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              <span>{isPositive ? "+" : ""}{index.change.toFixed(2)}</span>
              <span>({isPositive ? "+" : ""}{index.change_percent.toFixed(2)}%)</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
