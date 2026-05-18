"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { AuthModal } from "./auth-modal"
import { StockSearch } from "./stock-search"
import { Brain, LogOut, User, Menu, X } from "lucide-react"

interface HeaderProps {
  onStockSelect: (symbol: string) => void
}

export function Header({ onStockSelect }: HeaderProps) {
  const { user, logout, isLoading } = useAuth()
  const [showAuth, setShowAuth] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-primary p-2">
                  <Brain className="h-6 w-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-foreground">StockAI</span>
              </div>
            </div>

            <div className="hidden md:block flex-1 max-w-md mx-4">
              <StockSearch onSelect={onStockSelect} />
            </div>

            <div className="hidden md:flex items-center gap-4">
              {isLoading ? (
                <div className="h-10 w-24 rounded-xl bg-muted animate-pulse" />
              ) : user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 rounded-xl bg-muted px-4 py-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">{user.name}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 rounded-xl bg-muted px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuth(true)}
                  className="rounded-xl bg-primary px-6 py-2 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Sign In
                </button>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t border-border pt-4 space-y-4">
              <StockSearch onSelect={(symbol) => {
                onStockSelect(symbol)
                setMobileMenuOpen(false)
              }} />
              {user ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">{user.name}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 rounded-xl bg-muted px-4 py-2 text-muted-foreground"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setShowAuth(true)
                    setMobileMenuOpen(false)
                  }}
                  className="w-full rounded-xl bg-primary px-6 py-2 font-semibold text-primary-foreground"
                >
                  Sign In
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
    </>
  )
}
