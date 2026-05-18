"use client"

import { useState } from "react"
import { Search, X, Loader2 } from "lucide-react"
import { searchStocks, SearchResult } from "@/lib/api"

interface StockSearchProps {
  onSelect: (symbol: string) => void
}

export function StockSearch({ onSelect }: StockSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  async function handleSearch(value: string) {
    setQuery(value)
    
    if (value.length < 1) {
      setResults([])
      setIsOpen(false)
      return
    }

    setIsSearching(true)
    setIsOpen(true)

    try {
      const data = await searchStocks(value)
      setResults(data)
    } catch {
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }

  function handleSelect(symbol: string) {
    onSelect(symbol)
    setQuery("")
    setResults([])
    setIsOpen(false)
  }

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query && setIsOpen(true)}
          placeholder="Search stocks (e.g., AAPL, GOOGL)"
          className="w-full rounded-xl bg-muted border border-border py-3 pl-12 pr-10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("")
              setResults([])
              setIsOpen(false)
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-card border border-border shadow-2xl overflow-hidden z-50">
          {isSearching ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : results.length > 0 ? (
            <ul className="max-h-80 overflow-auto">
              {results.map((result) => (
                <li key={result.symbol}>
                  <button
                    onClick={() => handleSelect(result.symbol)}
                    className="flex w-full items-center gap-4 px-4 py-3 hover:bg-muted transition-colors"
                  >
                    <span className="font-mono font-bold text-primary">{result.symbol}</span>
                    <span className="text-muted-foreground truncate">{result.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : query ? (
            <div className="py-8 text-center text-muted-foreground">
              No results found for &quot;{query}&quot;
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
