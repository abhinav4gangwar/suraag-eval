"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Loader2, Play, Square, CheckCircle } from "lucide-react"
import { useStreamingSearch } from "@/hooks/use-streaming-search"

export default function TestStreamingPage() {
  const [query, setQuery] = useState("")
  
  const {
    isStreaming,
    streamedContent,
    metadata,
    error,
    startStreaming,
    stopStreaming,
    retry
  } = useStreamingSearch()

  const handleSearch = () => {
    if (query.trim()) {
      startStreaming(query.trim(), false, {
        top_k: 10,
        max_characters: 10000,
        num_expansion: 3,
        similarity_threshold: 0.35,
        system_prompt: ""
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Streaming Search Test</h1>
          <p className="text-gray-600">Test the real-time streaming functionality</p>
        </div>

        {/* Search Input */}
        <Card>
          <CardHeader>
            <CardTitle>Search Query</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter your search query..."
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                disabled={isStreaming}
              />
              <Button
                onClick={handleSearch}
                disabled={!query.trim() || isStreaming}
                className="min-w-[120px]"
              >
                {isStreaming ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Streaming...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
              {isStreaming && (
                <Button
                  onClick={stopStreaming}
                  variant="outline"
                  className="text-red-600 hover:text-red-700"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Streaming Progress */}
        {isStreaming && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">Streaming in progress...</span>
                {metadata && (
                  <span className="text-xs text-gray-500 ml-auto">
                    {streamedContent.length} characters
                  </span>
                )}
              </div>
              <Progress value={50} className="h-2" />
            </CardContent>
          </Card>
        )}

        {/* Error Display */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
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
                  <p className="text-sm text-red-700">{error}</p>
                </div>
                <Button onClick={retry} variant="outline" size="sm">
                  <Play className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Display */}
        {streamedContent && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>Streaming Results</span>
                {isStreaming && (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-blue-600">Live</span>
                  </div>
                )}
                {!isStreaming && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Complete</span>
                  </div>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                  {streamedContent.split('\n').map((line, lineIndex) => {
                    if (line.startsWith('## ')) {
                      return (
                        <h2 key={lineIndex} className="text-2xl font-bold text-gray-900 mt-8 mb-4 border-b border-gray-200 pb-2">
                          {line.substring(3)}
                        </h2>
                      )
                    }
                    
                    if (line.startsWith('### ')) {
                      return (
                        <h3 key={lineIndex} className="text-xl font-semibold text-gray-800 mt-6 mb-3">
                          {line.substring(4)}
                        </h3>
                      )
                    }
                    
                    if (line.startsWith('- ')) {
                      return (
                        <div key={lineIndex} className="ml-4 mb-2">
                          <div className="flex items-start gap-2">
                            <span className="text-gray-500 mt-2">•</span>
                            <div className="flex-1">{line.substring(2)}</div>
                          </div>
                        </div>
                      )
                    }
                    
                    if (line.trim() === '') {
                      return <div key={lineIndex} className="h-4"></div>
                    }
                    
                    return (
                      <div key={lineIndex} className="mb-2">{line}</div>
                    )
                  })}
                </div>
                
                {/* Typing cursor effect */}
                {isStreaming && (
                  <span className="inline-block w-2 h-5 bg-blue-500 animate-pulse ml-1"></span>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Metadata Display */}
        {metadata && (
          <Card>
            <CardHeader>
              <CardTitle>Stream Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-gray-100 p-3 rounded overflow-auto">
                {JSON.stringify(metadata, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <h3 className="font-medium text-blue-900 mb-2">How to Test</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Enter a search query and click "Search" to start streaming</li>
              <li>• Watch the content appear in real-time with typing animation</li>
              <li>• Use the "Stop" button to interrupt streaming</li>
              <li>• Try the "Retry" button if an error occurs</li>
              <li>• This demo uses simulated streaming - connect to your real API in production</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
