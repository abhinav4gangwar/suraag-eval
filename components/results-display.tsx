"use client"

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import SourcePopup from './source-popup'

interface ChunkReference {
  chunkId: string
  displayNumber: number
}

interface ResultsDisplayProps {
  answer: string
  merged_results: any[]
}

export default function ResultsDisplay({ answer, merged_results }: ResultsDisplayProps) {
  const [selectedChunk, setSelectedChunk] = useState<string | null>(null)

  const chunkReferences = useMemo(() => {
    const chunkPattern = /Chunk=\{([^}]+)\}/g
    const references: ChunkReference[] = []
    const seenChunks = new Set<string>()
    let counter = 1
    let match

    while ((match = chunkPattern.exec(answer)) !== null) {
      const chunkId = match[1].trim()
      if (chunkId && !seenChunks.has(chunkId)) {
        seenChunks.add(chunkId)
        references.push({
          chunkId,
          displayNumber: counter++
        })
      }
    }

    // DEBUG LOG 1: Check if chunks are being parsed correctly.
    console.log("1. Parsed Chunk References:", references);

    return references
  }, [answer])

  const formatAnswer = useMemo(() => {
    let processedAnswer = answer

    chunkReferences.forEach(chunk => {
      const escapedChunkId = chunk.chunkId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const pattern = new RegExp(`Chunk=\\{${escapedChunkId}\\}`, 'g')
      processedAnswer = processedAnswer.replace(pattern, `[${chunk.displayNumber}]`)
    })

    // DEBUG LOG 2: Check if the replacement is happening.
    console.log("2. Formatted Answer (should have [1], [2]...):", processedAnswer);

    return processedAnswer
  }, [answer, chunkReferences])

  const handleChunkClick = (chunkId: string) => {
    setSelectedChunk(chunkId)
  }

  const closePopup = () => {
    setSelectedChunk(null)
  }

  const processLineWithChunkReferences = (line: string, chunkReferences: ChunkReference[], handleChunkClick: (chunkId: string) => void) => {
    // DEBUG LOG 3: Check the line being rendered.
    console.log("3. Processing line:", line);
    
    let lastIndex = 0
    const elements: React.JSX.Element[] = []
    const sortedReferences = [...chunkReferences].sort((a, b) => {
      const indexA = line.indexOf(`[${a.displayNumber}]`)
      const indexB = line.indexOf(`[${b.displayNumber}]`)
      if (indexA === -1) return 1
      if (indexB === -1) return -1
      return indexA - indexB
    })
    
    sortedReferences.forEach(chunk => {
      const chunkMarker = `[${chunk.displayNumber}]`
      const chunkIndex = line.indexOf(chunkMarker, lastIndex)
      
      if (chunkIndex !== -1) {
        if (chunkIndex > lastIndex) {
          elements.push(
            <span key={`text-${chunk.chunkId}-${chunkIndex}`}>
              {line.substring(lastIndex, chunkIndex)}
            </span>
          )
        }
        elements.push(
          <Button
            key={`chunk-${chunk.chunkId}`}
            variant="link"
            className="p-0 h-auto text-blue-600 hover:text-blue-800 underline"
            onClick={() => handleChunkClick(chunk.chunkId)}
          >
            {chunkMarker}
          </Button>
        )
        lastIndex = chunkIndex + chunkMarker.length
      }
    })
    
    if (lastIndex < line.length) {
      elements.push(
        <span key={`text-end-${line.length}`}>
          {line.substring(lastIndex)}
        </span>
      )
    }
    return elements
  }

  return (
    <div className="space-y-6">
      {/* Answer Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>Answer</span>
            {chunkReferences.length > 0 && (
              <Badge variant="secondary">
                {chunkReferences.length} source{chunkReferences.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
              {formatAnswer.split('\n').map((line, lineIndex) => {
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
                        <div className="flex-1">
                          {processLineWithChunkReferences(line.substring(2), chunkReferences, handleChunkClick)}
                        </div>
                      </div>
                    </div>
                  )
                }
                if (/^\d+\.\s/.test(line)) {
                  return (
                    <div key={lineIndex} className="ml-4 mb-2">
                      <div className="flex items-start gap-2">
                        <span className="text-gray-600 font-medium min-w-[20px]">{line.match(/^\d+/)?.[0]}.</span>
                        <div className="flex-1">
                          {processLineWithChunkReferences(line.replace(/^\d+\.\s/, ''), chunkReferences, handleChunkClick)}
                        </div>
                      </div>
                    </div>
                  )
                }
                if (line.trim() === '') {
                  return <div key={lineIndex} className="h-4"></div>
                }
                return (
                  <div key={lineIndex} className="mb-2">
                    {processLineWithChunkReferences(line, chunkReferences, handleChunkClick)}
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Source References Summary & Popup sections remain the same... */}
      {chunkReferences.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Source References</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {chunkReferences.map((chunk) => (
                <div key={chunk.chunkId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">[{chunk.displayNumber}]</Badge>
                    <span className="font-mono text-sm text-gray-600">{chunk.chunkId}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleChunkClick(chunk.chunkId)}
                  >
                    View Details
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      <SourcePopup
        isOpen={selectedChunk !== null}
        onClose={closePopup}
        chunkId={selectedChunk || ''}
      />
    </div>
  )
}