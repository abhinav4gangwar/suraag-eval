"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Copy, ChevronDown, ChevronRight, Clock, DollarSign, Zap, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { SearchResponse, OpenAIUsage, SourceDocument } from "@/app/page"

interface ResultsDisplayProps {
  results: SearchResponse
  debugMode: boolean
}

export function ResultsDisplay({ results, debugMode }: ResultsDisplayProps) {
  const { toast } = useToast()

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied to clipboard",
        description: "Answer has been copied to your clipboard.",
      })
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard.",
        variant: "destructive",
      })
    }
  }

  const formatAnswer = (answer: string) => {
    if (!answer) return null
    return answer.split("\n").map((line, index) => {
      if (line.startsWith("# ")) {
        return (
          <h2 key={index} className="text-xl font-semibold text-slate-900 mt-4 mb-2">
            {line.slice(2)}
          </h2>
        )
      } else if (line.startsWith("## ")) {
        return (
          <h3 key={index} className="text-lg font-medium text-slate-800 mt-3 mb-2">
            {line.slice(3)}
          </h3>
        )
      } else if (line.startsWith("- ")) {
        return (
          <li key={index} className="ml-4 text-slate-700">
            {line.slice(2)}
          </li>
        )
      } else if (line.trim() === "") {
        return <br key={index} />
      } else {
        return (
          <p key={index} className="text-slate-700 leading-relaxed">
            {line}
          </p>
        )
      }
    })
  }

  // FIX 1: Calculate totalCost safely, ignoring items with errors.
  const totalCost = (results.openai_usage || []).reduce((sum, usage) => {
    const cost = usage.cost ? Number.parseFloat(usage.cost) : 0
    return sum + cost
  }, 0)

  // FIX 2: Create merged_results by combining and deduplicating semantic and bm25 results.
  const merged_results = useMemo(() => {
    const allDocs = new Map<string, SourceDocument>()

    // Flatten results from semantic search
    if (results.semantic_results) {
      results.semantic_results.forEach(result => {
        result.hits?.forEach(hit => {
          if (hit.doc_id && !allDocs.has(hit.doc_id)) {
            allDocs.set(hit.doc_id, hit)
          }
        })
      })
    }
    
    // Flatten results from bm25 search
    if (results.bm25_results) {
      results.bm25_results.forEach(result => {
        result.hits?.forEach(hit => {
          if (hit.doc_id && !allDocs.has(hit.doc_id)) {
            allDocs.set(hit.doc_id, hit)
          }
        })
      })
    }

    return Array.from(allDocs.values())
  }, [results.semantic_results, results.bm25_results])

  return (
    <div className="space-y-6">
      {/* Answer Section */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-slate-900">Answer</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(results.answer)}
              className="flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Copy
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose prose-slate max-w-none">{formatAnswer(results.answer)}</div>
        </CardContent>
      </Card>

      {/* Metrics Panel */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-600" />
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-700 font-medium">Processing Time</p>
                {/* FIX 3: Handle null time */}
                <p className="text-lg font-semibold text-blue-900">
                  {results.total_time_ms ? `${results.total_time_ms}ms` : "N/A"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-green-700 font-medium">Total Cost</p>
                <p className="text-lg font-semibold text-green-900">${totalCost.toFixed(6)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
               <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path
                   strokeLinecap="round"
                   strokeLinejoin="round"
                   strokeWidth={2}
                   d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                 />
               </svg>
              <div>
                <p className="text-sm text-purple-700 font-medium">Components</p>
                {/* FIX 4: Display the count of components, not the object */}
                <p className="text-lg font-semibold text-purple-900">
                  {(results.openai_usage || []).length}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-slate-900">OpenAI Usage Breakdown</h4>
            <div className="space-y-2">
              {(results.openai_usage || []).map((usage, index) => (
                <UsageCard key={index} usage={usage} />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Source Documents (Debug Mode) */}
      {/* FIX 5: Use the newly created `merged_results` array */}
      {debugMode && merged_results.length > 0 && (
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Source Documents ({merged_results.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {merged_results.map((doc, index) => (
                <SourceDocumentCard key={doc.doc_id || index} doc={doc} index={index} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// FIX 6: Modify UsageCard to handle error states gracefully.
function UsageCard({ usage }: { usage: OpenAIUsage }) {
  if (usage.error) {
    return (
      <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <Badge variant="destructive" className="font-mono text-xs">
            {usage.component}
          </Badge>
          <div className="text-sm text-red-700 truncate" title={usage.error}>
            Error: {usage.error}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
      <div className="flex items-center gap-3">
        <Badge variant="secondary" className="font-mono text-xs">
          {usage.component}
        </Badge>
        <div className="text-sm text-slate-600">
          <span className="font-medium">{usage.prompt_tokens}</span> prompt +
          <span className="font-medium"> {usage.completion_tokens}</span> completion
          {usage.cached_tokens > 0 && (
            <span>
              {" "}
              + <span className="font-medium">{usage.cached_tokens}</span> cached
            </span>
          )}
        </div>
      </div>
      <div className="text-sm font-medium text-slate-900">{usage.cost}</div>
    </div>
  )
}


function SourceDocumentCard({ doc, index }: { doc: SourceDocument; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showFullText, setShowFullText] = useState(false)

  // Add defensive checks for potentially missing data
  const text = doc.text || ""
  const metadata = doc.metadata || {}
  const truncatedText = text.length > 200 ? text.slice(0, 200) + "..." : text
  const displayText = showFullText ? text : truncatedText

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" className="w-full justify-between p-3 h-auto">
          <div className="flex items-center gap-3 text-left">
            {isExpanded ? <ChevronDown className="w-4 h-4 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 flex-shrink-0" />}
            <div className="flex-grow">
              <div className="flex items-center gap-2">
                {metadata.company_ticker && (
                    <Badge variant="outline" className="text-xs">
                        {metadata.company_ticker}
                    </Badge>
                )}
                <span className="font-medium text-slate-900">{metadata.company_name || "Unknown Company"}</span>
              </div>
              <div className="text-sm text-slate-600 mt-1">
                {metadata.call_date} • {metadata.speaker_name || "Unknown Speaker"}
              </div>
            </div>
          </div>
          {doc.score && (
             <Badge variant="secondary" className="ml-2 whitespace-nowrap">
                {(doc.score * 100).toFixed(1)}% match
             </Badge>
          )}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-3 pb-3">
        <div className="mt-3 p-3 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{displayText}</p>
          {text.length > 200 && (
            <Button
              variant="link"
              size="sm"
              onClick={() => setShowFullText(!showFullText)}
              className="mt-2 p-0 h-auto text-blue-600"
            >
              {showFullText ? "Show less" : "Show more"}
            </Button>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}