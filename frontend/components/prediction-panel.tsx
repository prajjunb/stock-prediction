"use client"

import { cn, formatCurrency } from "@/lib/utils"
import { PredictionData } from "@/lib/api"
import { Brain, TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle } from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts"

interface PredictionPanelProps {
  data: PredictionData
  isLoading: boolean
}

export function PredictionPanel({ data, isLoading }: PredictionPanelProps) {
  if (isLoading) {
    return (
      <div className="rounded-2xl bg-card border border-border p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-xl bg-primary/20 p-3">
            <Brain className="h-6 w-6 text-primary animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground">AI Prediction</h3>
            <p className="text-sm text-muted-foreground">Analyzing market data...</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            <p className="text-muted-foreground">Running AI model...</p>
          </div>
        </div>
      </div>
    )
  }

  const isBullish = data.trend === "bullish"
  const recommendationColors = {
    Buy: "bg-success/20 text-success border-success/30",
    Hold: "bg-primary/20 text-primary border-primary/30",
    Sell: "bg-danger/20 text-danger border-danger/30",
  }

  const chartData = [
    { date: "Current", price: data.current_price, type: "actual" },
    ...data.predictions.map((p) => ({
      date: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      price: p.predicted_price,
      confidence: p.confidence,
      type: "predicted",
    })),
  ]

  return (
    <div className="rounded-2xl bg-card border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/20 p-3 animate-pulse-glow">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground">AI Prediction</h3>
            <p className="text-sm text-muted-foreground">7-day price forecast</p>
          </div>
        </div>
        <div className={cn(
          "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border",
          recommendationColors[data.analysis.recommendation]
        )}>
          {data.analysis.recommendation === "Buy" && <CheckCircle className="h-4 w-4" />}
          {data.analysis.recommendation === "Hold" && <AlertTriangle className="h-4 w-4" />}
          {data.analysis.recommendation === "Sell" && <AlertTriangle className="h-4 w-4" />}
          {data.analysis.recommendation}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl bg-muted p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Target className="h-4 w-4" />
            <span className="text-sm">Trend</span>
          </div>
          <div className={cn(
            "flex items-center gap-2 text-lg font-semibold",
            isBullish ? "text-success" : "text-danger"
          )}>
            {isBullish ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
            <span className="capitalize">{data.trend}</span>
            <span className="text-sm text-muted-foreground">({data.trend_strength.toFixed(1)}%)</span>
          </div>
        </div>
        <div className="rounded-xl bg-muted p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Brain className="h-4 w-4" />
            <span className="text-sm">Model Accuracy</span>
          </div>
          <p className="text-lg font-semibold text-foreground">
            {(data.model_accuracy * 100).toFixed(0)}%
          </p>
        </div>
      </div>

      <div className="h-64 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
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
              formatter={(value: number, name: string) => {
                if (name === "price") return [formatCurrency(value), "Price"]
                if (name === "confidence") return [`${(value * 100).toFixed(0)}%`, "Confidence"]
                return [value, name]
              }}
            />
            <ReferenceLine
              y={data.current_price}
              stroke="var(--color-muted-foreground)"
              strokeDasharray="3 3"
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke={isBullish ? "var(--color-success)" : "var(--color-danger)"}
              strokeWidth={3}
              dot={{ fill: isBullish ? "var(--color-success)" : "var(--color-danger)", strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-xl bg-muted p-4">
        <h4 className="font-semibold text-foreground mb-3">Technical Analysis</h4>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">MA (7)</span>
            <p className="font-mono font-medium text-foreground">{formatCurrency(data.analysis.ma_7)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">MA (21)</span>
            <p className="font-mono font-medium text-foreground">{formatCurrency(data.analysis.ma_21)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Volatility</span>
            <p className="font-mono font-medium text-foreground">{data.analysis.volatility.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
