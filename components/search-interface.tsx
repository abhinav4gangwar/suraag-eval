"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Loader2 } from "lucide-react"

interface SearchInterfaceProps {
  onSearch: (query: string, debug: boolean) => void
  isLoading: boolean
  debugMode: boolean
  onDebugModeChange: (debug: boolean) => void
}

export function SearchInterface({ onSearch, isLoading, debugMode, onDebugModeChange }: SearchInterfaceProps) {
  const [query, setQuery] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim() && !isLoading) {
      onSearch(query.trim(), debugMode)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="search-query" className="text-sm font-medium text-slate-700">
            Search Query
          </Label>
          <div className="flex gap-3">
            <Input
              id="search-query"
              type="text"
              placeholder="Ask a question about earnings calls..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              className="flex-1 h-12 text-base"
            />
            <Button
              type="submit"
              disabled={!query.trim() || isLoading}
              className="h-12 px-6 bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  Search
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Switch id="debug-mode" checked={debugMode} onCheckedChange={onDebugModeChange} disabled={isLoading} />
          <Label htmlFor="debug-mode" className="text-sm text-slate-600">
            Debug Mode (show technical details and source documents)
          </Label>
        </div>
      </form>
    </div>
  )
}
