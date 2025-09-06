"use client"

import { useState, useCallback } from "react"
import { SearchInterface, SearchParameters } from "@/components/search-interface"
import ResultsDisplay from "@/components/results-display"
import StreamingResultsDisplay from "@/components/streaming-results-display"
import { LoadingSteps } from "@/components/loading-steps"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Zap, FileText, Play, Square } from "lucide-react"
import { useStreamingSearch } from "@/hooks/use-streaming-search"

export interface OpenAIUsage {
  component: string
  cost: string
  prompt_tokens: number
  completion_tokens: number
  cached_tokens: number
  error?: string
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
  semantic_results?: any[]
  bm25_results?: any[]
}

export default function HomePage() {
  const [results, setResults] = useState<SearchResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [debugMode, setDebugMode] = useState(false)
  const [useStreaming, setUseStreaming] = useState(true)
  const [currentLoadingStep, setCurrentLoadingStep] = useState(0)
  const [hasReachedStep5, setHasReachedStep5] = useState(false)

  // Streaming search hook
  const {
    isStreaming,
    streamedContent,
    metadata,
    streamingError,
    startStreaming,
    stopStreaming,
    retry: retryStreaming
  } = useStreamingSearch()

  // Test response for demonstration
  const testResponse: SearchResponse = {
    answer: `Below is a consolidated list of Indian companies mentioned in the provided earnings-call contexts that are described as either ODM (Original Design Manufacturer) or EMS (Electronic Manufacturing Services). For each, I've noted the status and the evidence from the transcripts, with sources cited.

- Dixon Technologies (India) Limited
  - Status: EMS provider with potential ODM capabilities
  - Evidence: Statements about establishing EMS credentials and incubating a team for potential ODM capabilities in mobile phones
  - Source: DIXON 2024-01-31 (mention of ODM capabilities and EMS context)
  
- Apollo (Apollo Micro Systems)
  - Status: EMS services provider
  - Evidence: Discussion of hardware/software design services plus EMS services (built-to-print) and production support for other customers
  - Source: APOLLO 2025-02-08

- Virtuoso Optoelectronics Limited (VOEPL)
  - Status: EMS space participant (open to opportunities in EMS)
  - Evidence: Comment on EMS is a space with ongoing discussions about opportunities in multiple sectors
  - Source: Virtuoso Optoelectronics Limited 2024-11-21

- IKIO (IKIO LEDs / IKIO Group)
  - Status: ODM (complete ODM product)
  - Evidence: Explicit statement that the product is "complete ODM"
  - Source: IKIO 2025-05-14

- Syrma (Syrma Engineering / Syrma Automotive – as discussed)
  - Status: ODM
  - Evidence: ODM business is mentioned (approximately 11% of the revenue)
  - Source: SYRMA 2024-10-28

- Centum (CENTUM)
  - Status: EMS and related engineering services (EMS-focused)
  - Evidence: Discussion of EMS as a significant revenue component and a mix across EMS, built-to-spec, and engineering services
  - Source: CENTUM 2024-05-24 and CENTUM 2024-02-09

- Kaynes (Kaynes Technologies)
  - Status: EMS provider
  - Evidence: Explicit reference to the EMS sector and industry dynamics
  - Source: KAYNES 2024-05-17

- Aimtron (Aimtron Electronics Limited)
  - Status: EMS provider
  - Evidence: Emphasis on EMS as a hot topic and description of end-to-end EMS capabilities (PCB design to box build)
  - Source: AIMTRON 2024-11-12

- Dixon Technologies (India) Limited
  - Status: EMS (and related EMS-focused discussions)
  - Evidence: "For margins, Bharat, because large growth is coming from EMS prescriptive business" (EMS context explicitly referenced)
  - Source: DIXON 2024-01-31 Atul Lall, Source=/Users/raunit/Desktop/investor-sidekick-data/earnings_calls_processed/processed_data_chunks/flattened_20250815_140611_part_1.jsonl

- IKIO (IKIO Components / IKIO Solutions)
  - Status: ODM
  - Evidence: "the ODM business" discussed; later: "This is ODM — this is complete ODM product."
  - Sources:
    - IKIO 2025-02-10, Source=/Users/raunit/Desktop/investor-sidekick-data/earnings_calls_processed/processed_data_chunks/flattened_20250815_120346_part_4.jsonl
    - IKIO 2025-05-14, Source=/Users/raunit/Desktop/investor-sidekick-data/earnings_calls_processed/processed_data_chunks/flattened_20250815_120346_part_4.jsonl

- Tarsons Products Limited
  - Status: ODM
  - Evidence: Discussion of "ODM sales" versus branded sales
  - Source: TARSONS 2024-05-31 (flattened_20250815_140611_part_12.jsonl)

Notes
- Several other entries discuss EMS as a strategic space or reference broader EMS industry dynamics (e.g., some mentions in JYOTICNC or CENTUM discussions). The list above focuses on companies that explicitly tie their business to ODM or EMS in the provided transcripts.
- If you'd like, I can add direct quote snippets for each item or provide a matrix of ODM vs EMS share where available.`,
    total_time_ms: 0,
    openai_usage: [],
    merged_results: []
  }

  const handleSearch = async (text: string, debug: boolean, parameters: SearchParameters) => {
    setHasReachedStep5(false)
    if (useStreaming) {
      // Use streaming search
      startStreaming(text, debug, parameters)
    } else {
      // Use traditional search
      setIsLoading(true)
      setError(null)
      setResults(null)

      try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_PROJ_ENV == 'local' ? 'http://210.89.37.6:8000' : "/api"
        console.log("--------------------------------")
        console.log(apiBaseUrl)
        const apiUrl = apiBaseUrl ? `${apiBaseUrl}/global_search` : "/global_search"

        const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text,
            debug,
            ...parameters
          }),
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
  }

  const handleStepChange = useCallback((step: number) => {
    console.log('Loading step changed:', step)
    setCurrentLoadingStep(step)
    if (step >= 5) {
      setHasReachedStep5(true)
    }
  }, [])
  

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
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
              <h1 className="text-2xl font-semibold text-gray-900">Earnings Call Search</h1>
              <p className="text-sm text-gray-600">AI-powered financial analysis and insights</p>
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

          {/* Loading Steps */}
            <LoadingSteps 
              isVisible={(useStreaming && isStreaming && !streamedContent) || (!useStreaming && isLoading)} 
              onStepChange={handleStepChange}
            />

          {/* Streaming Controls */}
          {useStreaming && isStreaming && hasReachedStep5 && (
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">Streaming in progress...</span>
                </div>
                <Button
                  onClick={stopStreaming}
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop
                </Button>
              </div>
            </Card>
          )}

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

          {/* Streaming Error State */}
          {streamingError && (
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
                <div className="flex-1">
                  <h3 className="font-medium text-red-900">Streaming Error</h3>
                  <p className="text-sm text-red-700">{streamingError}</p>
                </div>
                <Button onClick={retryStreaming} variant="outline" size="sm">
                  <Play className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </div>
            </Card>
          )}

          {/* Results */}
          {useStreaming ? (
            hasReachedStep5 && (
              <StreamingResultsDisplay 
                isStreaming={isStreaming} 
                onRetry={retryStreaming}
                streamedContent={streamedContent}
                metadata={metadata}
                error={streamingError}
              />
            )
          ) : (
            results && <ResultsDisplay answer={results.answer} merged_results={results.merged_results} />
          )}

          {/* Empty State */}
          {!results && !isLoading && !error && !streamedContent && !isStreaming && (
            <Card className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Search</h3>
              <p className="text-gray-600 max-w-md mx-auto">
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
