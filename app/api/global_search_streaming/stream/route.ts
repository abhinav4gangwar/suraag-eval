import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, debug, ...parameters } = body

    // Set up SSE headers
    const encoder = new TextEncoder()
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Send metadata event first
          const metadataEvent = {
            type: 'metadata',
            data: {
              search_query: text,
              parameters,
              debug_mode: debug,
              timestamp: new Date().toISOString()
            }
          }
          
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(metadataEvent)}\n\n`))

          // Try to make the actual API call to your backend
          const apiBaseUrl = process.env.NEXT_PUBLIC_PROJ_ENV == 'local' ? 'http://210.89.37.6:8000' : ""
          const apiUrl = apiBaseUrl ? `${apiBaseUrl}/global_search_streaming` : "/global_search_streaming"

          try {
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

            // Handle streaming response from backend
            if (response.body) {
              const reader = response.body.getReader()
              const decoder = new TextDecoder()

              try {
                while (true) {
                  const { done, value } = await reader.read()
                  if (done) break

                  const chunk = decoder.decode(value, { stream: true })
                  const lines = chunk.split('\n')

                  for (const line of lines) {
                    if (line.trim() && line.startsWith('data: ')) {
                      try {
                        const data = JSON.parse(line.substring(6))
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
                      } catch (e) {
                        console.error('Error parsing SSE data:', e)
                      }
                    }
                  }
                }
              } finally {
                reader.releaseLock()
              }
            }
          } catch (apiError) {
            console.error('Backend API error:', apiError)
            // For now, simulate streaming content for demonstration
            const sampleContent = `Based on the search query "${text}", here is a sample streaming response that demonstrates how the content would appear in real-time. This simulates the actual streaming behavior you would get from your backend API.

The streaming implementation includes:
- Real-time content delivery
- Smooth typing animation
- Proper error handling
- Progress indicators
- Source reference parsing

This is just a demonstration. In production, you would connect to your actual streaming backend API.`
            
            // Split content into smaller, more manageable chunks to prevent text corruption
            const words = sampleContent.split(' ')
            const chunkSize = 5 // Send 5 words at a time for smoother streaming
            
            for (let i = 0; i < words.length; i += chunkSize) {
              await new Promise(resolve => setTimeout(resolve, 150)) // Faster streaming
              const chunk = words.slice(i, i + chunkSize).join(' ')
              const contentEvent = {
                type: 'content',
                data: chunk + (i + chunkSize < words.length ? ' ' : '')
              }
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(contentEvent)}\n\n`))
            }
          }

          // Send completion event
          const doneEvent = { type: 'done', data: { timestamp: new Date().toISOString() } }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(doneEvent)}\n\n`))
          
        } catch (error) {
          console.error('Streaming error:', error)
          const errorEvent = { 
            type: 'error', 
            data: { 
              message: error instanceof Error ? error.message : 'An error occurred during streaming',
              timestamp: new Date().toISOString()
            } 
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorEvent)}\n\n`))
        } finally {
          controller.close()
        }
      }
    })

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
