"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, FileText, User, Calendar, Building } from "lucide-react"

interface SourceEntry {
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

interface SourcePopupProps {
  isOpen: boolean
  onClose: () => void
  sourceFile: string
  entryId: string
}

export function SourcePopup({ isOpen, onClose, sourceFile, entryId }: SourcePopupProps) {
  const [sourceData, setSourceData] = useState<SourceEntry | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen || !sourceFile || !entryId) {
      setSourceData(null)
      setError(null)
      return
    }

    const fetchSourceData = async () => {
      setLoading(true)
      setError(null)
      
      try {
        const response = await fetch(`/chunks/${sourceFile}`)
        if (!response.ok) {
          throw new Error(`Failed to fetch source file: ${response.statusText}`)
        }
        
        const text = await response.text()
        const lines = text.trim().split('\n')
        
        // Find entries that match the expected format and have good metadata
        const validEntries: SourceEntry[] = []
        
        for (const line of lines) {
          try {
            const entry = JSON.parse(line) as SourceEntry
            if (entry.id && entry.text && entry.metadata && 
                entry.metadata.company_ticker && entry.metadata.call_date) {
              validEntries.push(entry)
            }
          } catch (e) {
            // Skip invalid JSON lines
            continue
          }
        }
        
        if (validEntries.length === 0) {
          // Fallback: find any valid entry
          for (const line of lines) {
            try {
              const entry = JSON.parse(line) as SourceEntry
              if (entry.id && entry.text && entry.metadata) {
                validEntries.push(entry)
              }
            } catch (e) {
              continue
            }
          }
        }
        
        if (validEntries.length === 0) {
          throw new Error(`No valid entries found in source file`)
        }
        
        // Use the first valid entry
        setSourceData(validEntries[0])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load source data")
      } finally {
        setLoading(false)
      }
    }

    fetchSourceData()
  }, [isOpen, sourceFile, entryId])

  const handleViewFullDoc = () => {
    if (sourceData) {
      const { company_ticker, call_date } = sourceData.metadata
      if (company_ticker && call_date) {
        const url = `/earnings-call/${company_ticker}/${call_date}?source=${sourceFile}`
        window.open(url, '_blank')
      } else {
        // Fallback: just open the source file directly
        window.open(`/chunks/${sourceFile}`, '_blank')
      }
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-gray-900">
            <FileText className="w-5 h-5" />
            Source Reference
          </DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-600">Loading source data...</div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-red-700 text-sm">{error}</div>
          </div>
        )}

        {sourceData && (
          <div className="flex-1 overflow-hidden flex flex-col space-y-4">
            {/* Metadata */}
            <div className="flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg">
              {sourceData.metadata.company_name && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Building className="w-3 h-3" />
                  {sourceData.metadata.company_name}
                  {sourceData.metadata.company_ticker && ` (${sourceData.metadata.company_ticker})`}
                </Badge>
              )}
              {sourceData.metadata.call_date && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {sourceData.metadata.call_date}
                </Badge>
              )}
              {sourceData.metadata.speaker_name && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {sourceData.metadata.speaker_name}
                  {sourceData.metadata.speaker_role && ` (${sourceData.metadata.speaker_role})`}
                </Badge>
              )}
              {sourceData.metadata.fiscal_period && (
                <Badge variant="outline">
                  {sourceData.metadata.fiscal_period}
                </Badge>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 bg-white border border-gray-200 rounded-lg">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {sourceData.text}
                </p>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex justify-between">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {sourceData && sourceData.metadata.company_ticker && sourceData.metadata.call_date ? (
            <Button onClick={handleViewFullDoc} className="bg-gray-900 hover:bg-gray-800 text-white">
              <ExternalLink className="w-4 h-4 mr-2" />
              View Full Document
            </Button>
          ) : sourceData && (
            <div className="text-sm text-gray-500 italic">
              Full document view not available (missing company ticker or date)
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
