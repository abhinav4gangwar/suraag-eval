"use client"

import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { useEffect, useState } from 'react'
import { Progress } from './ui/progress'
import { Button } from './ui/button'
import { Loader2, AlertCircle, CheckCircle, RotateCcw } from 'lucide-react'

interface StreamingResultsDisplayProps {
  isStreaming: boolean
  onRetry?: () => void
  streamedContent?: string
  metadata?: any
  error?: string | null
}

export default function StreamingResultsDisplay({
  isStreaming,
  onRetry,
  streamedContent = '',
  metadata = null,
  error = null
  // Simulated pipeline progress while streaming
  const [steps, setSteps] = useState<{ label: string; progress: number }[]>([])

  useEffect(() => {
    if (isStreaming) {
      const labels = [
        'Expanding search queries',
        'Embedding queries',
        'Retrieving (BM25)',
        'Retrieving (Semantic)',
        'Merging results',
        'Building context',
      ]
      const seeded = labels.map(l => ({ label: l, progress: 0 }))
      setSteps(seeded)

      let cancelled = false
      async function run() {
        for (let i = 0; i < seeded.length && !cancelled; i++) {
          const duration = 400 + Math.random() * 1400
          const start = Date.now()
          while (!cancelled) {
            const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100))
            setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, progress: pct } : s))
            if (pct >= 100) break
            await new Promise(r => setTimeout(r, 80 + Math.random() * 120))
          }
          await new Promise(r => setTimeout(r, 120 + Math.random() * 180))
        }
      }
      run()
      return () => { cancelled = true }
    } else {
      setSteps([])
    }
  }, [isStreaming])
}: StreamingResultsDisplayProps) {

if (error) {
  return (
    <Card className="p-6 border-red-200 bg-red-50">
      <div className="flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-500" />
        <div className="flex-1">
          <h3 className="font-medium text-red-900">Streaming Error</h3>
          <p className="text-sm text-red-700">{error}</p>
        </div>
        {onRetry && (
          <Button onClick={onRetry} variant="outline" size="sm">
            <RotateCcw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        )}
      </div>
    </Card>
  )
}

if (!isStreaming && !streamedContent) {
  return null
}

return (
  <div className="space-y-6">
    {/* Answer Section */}
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>Answer</span>
          {isStreaming && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-blue-600">Streaming...</span>
            </div>
          )}
          {!isStreaming && streamedContent && (
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm text-green-600">Complete</span>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="prose max-w-none">
          {/* This is the key change: We are now rendering the streamedContent
            prop directly without any intermediate state or processing.
            The 'whitespace-pre-wrap' class ensures that newlines and spaces
            from the stream are rendered exactly as they are received.
          */}
          <div className="whitespace-pre-wrap text-gray-800 leading-relaxed font-mono bg-gray-50 p-4 rounded-md">
            {streamedContent}
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
)

}