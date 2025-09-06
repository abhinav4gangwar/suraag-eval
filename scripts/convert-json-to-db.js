const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const dbPath = path.join(__dirname, '..', 'public', 'data', 'chunks.db');

// JSON file path
const jsonPath = path.join(__dirname, '..', 'public', 'data', 'chunks.json');

console.log('Starting JSON to Database conversion...');
console.log('JSON file:', jsonPath);
console.log('Database file:', dbPath);

// Create database connection
const db = new sqlite3.Database(dbPath);

// Create tables
function createTables() {
  return new Promise((resolve, reject) => {
    // Main chunks table with ALL metadata fields
    db.run(`
      CREATE TABLE IF NOT EXISTS chunks (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        company_name TEXT,
        company_ticker TEXT,
        call_date TEXT,
        fiscal_year INTEGER,
        quarter TEXT,
        exchange TEXT,
        source_file TEXT,
        file_name TEXT,
        chunk_index INTEGER,
        char_start INTEGER,
        char_end INTEGER,
        num_chars INTEGER,
        num_tokens INTEGER,
        total_chunks INTEGER,
        primary_speaker TEXT,
        primary_speaker_type TEXT,
        primary_speaker_role TEXT,
        section_guess TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creating chunks table:', err);
        reject(err);
        return;
      }
      console.log('✓ Chunks table created');
    });

    // Speaker spans table (for the complex speaker_spans data)
    db.run(`
      CREATE TABLE IF NOT EXISTS speaker_spans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        chunk_id TEXT NOT NULL,
        speaker_name TEXT,
        speaker_type TEXT,
        speaker_role TEXT,
        start_position INTEGER,
        end_position INTEGER,
        coverage_ratio REAL,
        FOREIGN KEY (chunk_id) REFERENCES chunks(id) ON DELETE CASCADE
      )
    `, (err) => {
      if (err) {
        console.error('Error creating speaker_spans table:', err);
        reject(err);
        return;
      }
      console.log('✓ Speaker spans table created');
      resolve();
    });
  });
}

// Insert chunk data with ALL metadata
function insertChunk(chunk) {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO chunks (
        id, text, company_name, company_ticker, call_date, fiscal_year, quarter,
        exchange, source_file, file_name, chunk_index, char_start, char_end, num_chars,
        num_tokens, total_chunks, primary_speaker, primary_speaker_type,
        primary_speaker_role, section_guess
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run([
      chunk.id,
      chunk.text,
      chunk.metadata.company_name,
      chunk.metadata.company_ticker,
      chunk.metadata.call_date,
      chunk.metadata.fiscal_year,
      chunk.metadata.quarter,
      chunk.metadata.exchange,
      chunk.metadata.source_file,
      chunk.metadata.file_name || chunk.metadata.source_file, // Use file_name if available, fallback to source_file
      chunk.metadata.chunk_index,
      chunk.metadata.char_start,
      chunk.metadata.char_end,
      chunk.metadata.num_chars,
      chunk.metadata.num_tokens,
      chunk.metadata.total_chunks,
      chunk.metadata.primary_speaker,
      chunk.metadata.primary_speaker_type,
      chunk.metadata.primary_speaker_role,
      chunk.metadata.section_guess
    ], function(err) {
      if (err) {
        console.error('Error inserting chunk:', err);
        reject(err);
        return;
      }
      resolve(this.lastID);
    });

    stmt.finalize();
  });
}

// Insert speaker spans
function insertSpeakerSpans(chunkId, speakerSpans) {
  if (!speakerSpans || !Array.isArray(speakerSpans)) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const stmt = db.prepare(`
      INSERT INTO speaker_spans (
        chunk_id, speaker_name, speaker_type, speaker_role, start_position, end_position, coverage_ratio
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    let completed = 0;
    let hasError = false;

    speakerSpans.forEach(span => {
      stmt.run([
        chunkId,
        span.speaker_name,
        span.speaker_type,
        span.speaker_role,
        span.start,
        span.end,
        span.coverage_ratio
      ], function(err) {
        if (err && !hasError) {
          console.error('Error inserting speaker span:', err);
          hasError = true;
          reject(err);
          return;
        }
        
        completed++;
        if (completed === speakerSpans.length && !hasError) {
          resolve();
        }
      });
    });

    stmt.finalize();
  });
}

// Stream and parse JSON file to avoid memory issues
async function processJsonFileStreaming() {
  try {
    console.log('Reading JSON file using streaming...');
    
    // Create read stream
    const readStream = fs.createReadStream(jsonPath, { 
      encoding: 'utf8',
      highWaterMark: 64 * 1024 // 64KB chunks
    });
    
    let buffer = '';
    let processedCount = 0;
    let inArray = false;
    let braceCount = 0;
    let inString = false;
    let escapeNext = false;
    let currentObject = '';
    
    return new Promise((resolve, reject) => {
      readStream.on('data', async (chunk) => {
        buffer += chunk;
        
        // Process the buffer character by character
        for (let i = 0; i < buffer.length; i++) {
          const char = buffer[i];
          
          if (escapeNext) {
            escapeNext = false;
            continue;
          }
          
          if (char === '\\') {
            escapeNext = true;
            continue;
          }
          
          if (char === '"' && !escapeNext) {
            inString = !inString;
            continue;
          }
          
          if (!inString) {
            if (char === '[' && !inArray) {
              // Start of array
              inArray = true;
              continue;
            }
            
            if (char === '{' && inArray) {
              if (braceCount === 0) {
                // Start of new object
                currentObject = '{';
              } else {
                currentObject += char;
              }
              braceCount++;
            } else if (char === '}' && inArray) {
              currentObject += char;
              braceCount--;
              
              if (braceCount === 0) {
                // Complete object found
                try {
                  const parsed = JSON.parse(currentObject);
                  processedCount++;
                  
                  // Process the chunk
                  await insertChunk(parsed);
                  
                  // Insert speaker spans if they exist
                  if (parsed.metadata.speaker_spans) {
                    await insertSpeakerSpans(parsed.id, parsed.metadata.speaker_spans);
                  }
                  
                  if (processedCount % 100 === 0) {
                    console.log(`✓ Processed ${processedCount} chunks`);
                  }
                } catch (parseError) {
                  console.warn('Failed to parse JSON object:', parseError.message);
                }
                
                currentObject = '';
              }
            } else if (braceCount > 0) {
              currentObject += char;
            }
          } else if (braceCount > 0) {
            currentObject += char;
          }
        }
        
        // Keep only the last incomplete object in buffer
        if (braceCount > 0) {
          const lastBraceIndex = currentObject.lastIndexOf('{');
          if (lastBraceIndex !== -1) {
            buffer = currentObject.substring(lastBraceIndex);
          } else {
            buffer = '';
          }
        } else {
          buffer = '';
        }
      });
      
      readStream.on('end', () => {
        console.log(`\n🎉 Conversion complete! Processed ${processedCount} chunks`);
        resolve(processedCount);
      });
      
      readStream.on('error', (error) => {
        console.error('Stream error:', error);
        reject(error);
      });
    });
  } catch (error) {
    console.error('Error processing JSON file:', error);
    throw error;
  }
}

// Create indexes for better query performance
function createIndexes() {
  return new Promise((resolve, reject) => {
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_company_ticker ON chunks(company_ticker)',
      'CREATE INDEX IF NOT EXISTS idx_call_date ON chunks(call_date)',
      'CREATE INDEX IF NOT EXISTS idx_exchange ON chunks(exchange)',
      'CREATE INDEX IF NOT EXISTS idx_section_guess ON chunks(section_guess)',
      'CREATE INDEX IF NOT EXISTS idx_source_file ON chunks(source_file)',
      'CREATE INDEX IF NOT EXISTS idx_file_name ON chunks(file_name)',
      'CREATE INDEX IF NOT EXISTS idx_chunk_id ON speaker_spans(chunk_id)'
    ];
    
    let completed = 0;
    
    indexes.forEach(indexSql => {
      db.run(indexSql, (err) => {
        if (err) {
          console.error('Error creating index:', err);
        } else {
          completed++;
        }
        
        if (completed === indexes.length) {
          console.log('✓ All indexes created');
          resolve();
        }
      });
    });
  });
}

// Close database connection
function closeDatabase() {
  return new Promise((resolve) => {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('✓ Database connection closed');
      }
      resolve();
    });
  });
}

// Main execution
async function main() {
  try {
    // Create tables first
    await createTables();
    
    // Process JSON file using streaming
    await processJsonFileStreaming();
    
    // Create indexes for better performance
    console.log('Creating indexes...');
    await createIndexes();
    
    console.log('✅ Database ready for use!');
    
    // Close database
    await closeDatabase();
    console.log('\n🚀 Script completed successfully!');
  } catch (error) {
    console.error('Script failed:', error);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { createTables, insertChunk, insertSpeakerSpans };
