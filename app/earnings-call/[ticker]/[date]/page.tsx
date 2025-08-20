"use client"

import { useState, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Building, Calendar, User, FileText } from "lucide-react"
import Link from "next/link"

interface EarningsCallEntry {
  id: string
  text: string
  metadata: {
    company_name: string
    company_ticker: string
    call_date: string
    speaker_name: string
    speaker_role?: string
    speaker_type?: string
    fiscal_period?: string
    fiscal_year?: string
    quarter?: string
  }
}

export default function EarningsCallPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const ticker = params.ticker as string
  const date = params.date as string
  const sourceFile = searchParams.get('source')
  
  const [entries, setEntries] = useState<EarningsCallEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [callInfo, setCallInfo] = useState<EarningsCallEntry['metadata'] | null>(null)

  useEffect(() => {
    if (!sourceFile) {
      setError("No source file specified")
      setLoading(false)
      return
    }

    const fetchEarningsCall = async () => {
      try {
        const response = await fetch(`/chunks/${sourceFile}`)
        if (!response.ok) {
          throw new Error(`Failed to fetch earnings call: ${response.statusText}`)
        }
        
        const text = await response.text()
        const lines = text.trim().split('\n')
        const parsedEntries: EarningsCallEntry[] = []
        
        // First try to find entries for this specific call
        for (const line of lines) {
          try {
            const entry = JSON.parse(line) as EarningsCallEntry
            if (entry.metadata.company_ticker === ticker && entry.metadata.call_date === date) {
              parsedEntries.push(entry)
            }
          } catch (e) {
            // Skip invalid JSON lines
            continue
          }
        }
        
        // If no specific entries found, show all entries from the file
        if (parsedEntries.length === 0) {
          console.log(`No specific entries found for ${ticker} on ${date}, showing all entries from file`)
          for (const line of lines) {
            try {
              const entry = JSON.parse(line) as EarningsCallEntry
              if (entry.id && entry.text && entry.metadata) {
                parsedEntries.push(entry)
              }
            } catch (e) {
              // Skip invalid JSON lines
              continue
            }
          }
        }
        
        if (parsedEntries.length === 0) {
          throw new Error(`No entries found in source file`)
        }
        
        // Sort entries by some logical order (e.g., by speaker type or chronologically)
        parsedEntries.sort((a, b) => {
          // Prioritize management speakers
          if (a.metadata.speaker_type === 'management' && b.metadata.speaker_type !== 'management') return -1
          if (b.metadata.speaker_type === 'management' && a.metadata.speaker_type !== 'management') return 1
          return 0
        })
        
        setEntries(parsedEntries)
        setCallInfo(parsedEntries[0].metadata)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load earnings call")
      } finally {
        setLoading(false)
      }
    }

    fetchEarningsCall()
  }, [sourceFile, ticker, date])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading earnings call...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-6 max-w-md">
          <div className="text-center">
            <div className="text-red-600 mb-2">Error</div>
            <div className="text-gray-700">{error}</div>
            <Link href="/" className="mt-4 inline-block">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Search
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Search
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Earnings Call Transcript</h1>
                {callInfo && (
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Building className="w-4 h-4" />
                      {callInfo.company_name} ({callInfo.company_ticker})
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      {callInfo.call_date}
                    </div>
                    {callInfo.fiscal_period && (
                      <Badge variant="outline">{callInfo.fiscal_period}</Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {entries.map((entry, index) => (
            <Card key={entry.id || index} className="border-gray-200">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="font-medium text-gray-900">{entry.metadata.speaker_name}</span>
                  {entry.metadata.speaker_role && (
                    <Badge variant="outline" className="text-xs">
                      {entry.metadata.speaker_role}
                    </Badge>
                  )}
                  {entry.metadata.speaker_type && (
                    <Badge variant="secondary" className="text-xs">
                      {entry.metadata.speaker_type}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {entry.text}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}
