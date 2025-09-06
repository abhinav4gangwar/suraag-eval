import { NextRequest, NextResponse } from 'next/server'
import sqlite3 from 'sqlite3'
import path from 'path'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const exchange = searchParams.get('exchange')
    const filename = searchParams.get('filename')

    console.log('Documents API called with:', { exchange, filename })

    if (!exchange || !filename) {
      console.log('Missing required parameters')
      return NextResponse.json(
        { error: 'Exchange and filename are required' },
        { status: 400 }
      )
    }

    // Determine which database to use based on exchange
    const dbFileName = exchange.toLowerCase() === 'bse' ? 'bse.db' : 'nse.db'
    const dbPath = path.join(process.cwd(), 'public', 'data', dbFileName)

    console.log('Looking for database file:', dbPath)

    if (!require('fs').existsSync(dbPath)) {
      console.log('Database file not found:', dbPath)
      return NextResponse.json(
        { error: `Database file not found: ${dbFileName}` },
        { status: 404 }
      )
    }

    
    // Query the database for the PDF URL
    const pdfUrl = await findPdfUrl(dbPath, filename)

    if (!pdfUrl) {
      console.log('PDF URL not found in database for filename:', filename)
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      )
    }

    console.log('PDF URL found:', pdfUrl)

    return NextResponse.json({
      exchange,
      filename,
      pdf_url: pdfUrl
    })

  } catch (error) {
    console.error('Error fetching document:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function findPdfUrl(dbPath: string, filename: string): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err: any) => {
      if (err) {
        console.error('Error opening database:', err)
        reject(err)
        return
      }

      // Query for the PDF URL using the filename
      db.get(`
        SELECT pdf_url
        FROM data
        WHERE file_name = ?
        LIMIT 1
      `, [filename], async (err: any, row: any) => {
        if (err) {
          console.error('Database query error:', err)
          reject(err)
          return
        }

        if (row && row.pdf_url) {
          console.log('Found PDF URL in database:', row.pdf_url)

          // For BSE files, check if the first URL works, otherwise use the second URL
          if (row.pdf_url.includes('bseindia.com')) {
            const verifiedUrl = await verifyAndGetBseUrl(row.pdf_url)
            resolve(verifiedUrl)
          } else {
            resolve(row.pdf_url)
          }
        } else {
          console.log('No PDF URL found for filename:', filename)
          resolve(null)
        }

        // Close the database connection
        db.close((closeErr: any) => {
          if (closeErr) {
            console.warn('Error closing database:', closeErr)
          }
        })
      })
    })
  })
}

async function verifyAndGetBseUrl(firstUrl: string): Promise<string> {
  try {
    console.log('Verifying BSE URL:', firstUrl)

    // Check if the first URL is accessible
    const response = await fetch(firstUrl, { method: 'HEAD' })

    if (response.ok) {
      console.log('First BSE URL is accessible')
      return firstUrl
    } else {
      console.log('First BSE URL returned status:', response.status, 'trying second URL...')

      // Create the second URL by replacing 'AttachLive' with 'AttachHis'
      const secondUrl = firstUrl.replace('/AttachLive/', '/AttachHis/')
      console.log('Trying second BSE URL:', secondUrl)

      // Check if the second URL is accessible
      const secondResponse = await fetch(secondUrl, { method: 'HEAD' })

      if (secondResponse.ok) {
        console.log('Second BSE URL is accessible')
        return secondUrl
      } else {
        console.log('Second BSE URL also failed, returning first URL as fallback')
        return firstUrl
      }
    }
  } catch (error) {
    console.warn('Error verifying BSE URLs, returning first URL as fallback:', error)
    return firstUrl
  }
}
