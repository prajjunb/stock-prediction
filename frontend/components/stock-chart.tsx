"use client"

import { cn, formatCurrency } from "@/lib/utils"
import { StockData } from "@/lib/api"
import { TrendingUp, TrendingDown, Activity, BarChart3 } from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

interface StockChartProps {
  data: StockData
  period: string
  onPeriodChange: (period: string) => void
}

const periods = [
  { label: "1D", value: "1d" },
  { label: "1W", value: "5d" },
  { label: "1M", value: "1mo" },
  { label: "3M", value: "3mo" },
  { label: "1Y", value: "1y" },
  { label: "All", value: "max" },
]

export function StockChart({ data, period, onPeriodChange }: StockChartProps) {
  const isPositive = data.change >= 0
  const chartColor = isPositive ? "var(--color-success)" : "var(--color-danger)"

  return (
    <div className="rounded-2xl bg-card border border-border p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-foreground">{data.symbol}</h2>
            <span className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
              {data.name}
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-4">
            <span className="text-4xl font-bold text-foreground">
              {formatCurrency(data.current_price)}
            </span>
            <div className={cn(
              "flex items-center gap-1 text-lg font-semibold",
              isPositive ? "text-success" : "text-danger"
            )}>
              {isPositive ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
              <span>{isPositive ? "+" : ""}{data.change.toFixed(2)}</span>
              <span>({isPositive ? "+" : ""}{data.change_percent.toFixed(2)}%)</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => onPeriodChange(p.value)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-all",
                period === p.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.chart_data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
              }}
            />
            <YAxis
              domain={["auto", "auto"]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
              width={60}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: "12px",
                padding: "12px",
              }}
              labelStyle={{ color: "var(--color-foreground)", fontWeight: "bold" }}
              formatter={(value: number) => [formatCurrency(value), "Price"]}
              labelFormatter={(label) => new Date(label).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric"
              })}
            />
            <Area
              type="monotone"
              dataKey="close"
              stroke={chartColor}
              strokeWidth={2}
              fill="url(#colorPrice)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl bg-muted p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Activity className="h-4 w-4" />
            <span className="text-sm">Market Cap</span>
          </div>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {data.market_cap ? `$${(data.market_cap / 1e9).toFixed(2)}B` : "N/A"}
          </p>
        </div>
        <div className="rounded-xl bg-muted p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <BarChart3 className="h-4 w-4" />
            <span className="text-sm">Volume</span>
          </div>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {data.volume ? `${(data.volume / 1e6).toFixed(2)}M` : "N/A"}
          </p>
        </div>
        <div className="rounded-xl bg-muted p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm">52W High</span>
          </div>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {formatCurrency(data.week_52_high)}
          </p>
        </div>
        <div className="rounded-xl bg-muted p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingDown className="h-4 w-4" />
            <span className="text-sm">52W Low</span>
          </div>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {formatCurrency(data.week_52_low)}
          </p>
        </div>
      </div>
    </div>
  )
}
