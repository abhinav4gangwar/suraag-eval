"use client"

import { useState } from "react"
import { SearchInterface } from "@/components/search-interface"
import { ResultsDisplay } from "@/components/results-display"
import { Card } from "@/components/ui/card"

export interface OpenAIUsage {
  component: string
  cost: string
  prompt_tokens: number
  completion_tokens: number
  cached_tokens: number
}

export interface SourceDocument {
  doc_id: string
  score: number
  text: string
  metadata: {
    company_name: string
    company_ticker: string
    call_date: string
    speaker_name: string
  }
}

export interface SearchResponse {
  answer: string
  total_time_ms: number
  openai_usage: OpenAIUsage[]
  merged_results: SourceDocument[]
}

export default function HomePage() {
  const [results, setResults] = useState<SearchResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [debugMode, setDebugMode] = useState(false)

  const handleSearch = async (text: string, debug: boolean) => {
    setIsLoading(true)
    setError(null)
    setResults(null)

    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_PROJ_ENV == 'local' ? 'http://localhost:8000' : "/api"
      console.log("--------------------------------")
      console.log(apiBaseUrl)
      const apiUrl = apiBaseUrl ? `${apiBaseUrl}/global_search` : "/global_search"

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text, debug }),
      })

      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`)
      }

      const data: SearchResponse = await response.json()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred during search")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Earnings Call Search</h1>
              <p className="text-sm text-slate-600">AI-powered financial analysis and insights</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Search Interface */}
          <Card className="p-6">
            <SearchInterface
              onSearch={handleSearch}
              isLoading={isLoading}
              debugMode={debugMode}
              onDebugModeChange={setDebugMode}
            />
          </Card>

          {/* Error State */}
          {error && (
            <Card className="p-6 border-red-200 bg-red-50">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 text-red-500">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-red-900">Search Error</h3>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Results */}
          {results && <ResultsDisplay results={results} debugMode={debugMode} />}

          {/* Empty State */}
          {!results && !isLoading && !error && (
            <Card className="p-12 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">Ready to Search</h3>
              <p className="text-slate-600 max-w-md mx-auto">
                Ask questions about earnings calls, financial performance, or company insights. Our AI will search
                through transcripts and provide detailed answers with sources.
              </p>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
