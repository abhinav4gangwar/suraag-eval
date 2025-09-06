import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ chunkId: string }> }
) {
  try {
    const { chunkId } = await params

    console.log(`Looking for chunk ID: ${chunkId}`)

    const chunk = await findChunkById(chunkId)

    if (!chunk) {
      return NextResponse.json(
        { error: 'Chunk not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(chunk)
  } catch (error) {
    console.error('Error fetching chunk:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function findChunkById(targetId: string): Promise<any> {
  try {
    console.log(`Looking for chunk ID: ${targetId}`)

    // Try exact match first using Prisma
    const chunk = await prisma.earningsCall.findUnique({
      where: {
        id: targetId
      }
    })

    if (chunk) {
      console.log(`Found exact match: ${chunk.id}`)

      // Transform the data to match the expected frontend format
      return {
        id: chunk.id,
        text: chunk.content,
        company_name: chunk.company_name,
        company_ticker: chunk.company_ticker,
        call_date: chunk.call_date,
        fiscal_year: chunk.fiscal_year,
        quarter: chunk.quarter,
        exchange: chunk.exchange,
        source_file: chunk.source_file,
        file_name: chunk.source_file, // Use source_file as file_name
        // Set default values for fields not in the new schema
        chunk_index: 0,
        char_start: 0,
        char_end: chunk.content?.length || 0,
        num_chars: chunk.content?.length || 0,
        num_tokens: Math.ceil((chunk.content?.length || 0) / 4), // Rough estimate
        total_chunks: 1,
        primary_speaker: '',
        primary_speaker_type: '',
        primary_speaker_role: '',
        section_guess: '',
        speaker_spans: [], // Empty array since this data isn't in the new schema
        created_at: chunk.created_at,
        updated_at: chunk.updated_at
      }
    }

    console.log('No exact match found')
    return null

  } catch (error) {
    console.error('Error querying database:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}
