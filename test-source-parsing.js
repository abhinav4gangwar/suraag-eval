// Test the source parsing logic with both patterns
const testAnswer = `Here are the Indian companies that are described as either ODM or EMS (or both) in the provided earnings-call transcripts. For each item, I note whether it's ODM, EMS, or both, with the relevant source(s) cited.

- Macpower CNC Machines Ltd (MACPOWER) — EMS
  - Evidence: "For EMS in India, very less revenue has been generated…" (Macpower) 
  - Source: MACPOWER 2024-08-14 (flattened_20250815_140611_part_6.jsonl)

- Dixon Technologies (India) Limited — EMS (and exploring ODM)
  - Evidence: Explicit reference to progress on the EMS front; mentions ODM/related capabilities or exploration
  - Sources:
    - 2024-07-30 (flattened_20250815_142023_part_4.jsonl)
    - 2024-01-31 (flattened_20250815_140611_part_1.jsonl)
    - 2025-01-20 (flattened_20250815_142023_part_4.jsonl)  [JV/ODM exploration context]

- IKIO Lighting — ODM (and EMS)
  - Evidence: "ODM -- this is complete ODM product." and later discussions about EMS mix
  - Sources:
    - IKIO 2025-05-14 (flattened_20250815_142023_part_7.jsonl)
    - IKIO 2024-11-11 (flattened_20250815_120346_part_4.jsonl)
    - IKIO 2025-02-10 (flattened_20250815_140611_part_4.jsonl)

- Dixon Technologies (India) Limited
  - Status: EMS (and related EMS-focused discussions)
  - Evidence: "For margins, Bharat, because large growth is coming from EMS prescriptive business" (EMS context explicitly referenced)
  - Source: DIXON 2024-01-31 Atul Lall, Source=/Users/raunit/Desktop/investor-sidekick-data/earnings_calls_processed/processed_data_chunks/flattened_20250815_140611_part_1.jsonl`;

// Display original text
console.log("Original text:", testAnswer);

// Parse sources using both patterns
const sources = [];
const sourceMap = new Map();
let sourceCounter = 1;

// Pattern 1: "Source=/path/to/file.jsonl" format
const sourcePattern1 = /Source=([^,\n]+)/g;
let match;
while ((match = sourcePattern1.exec(testAnswer)) !== null) {
    const sourcePath = match[1].trim();
    
    if (sourcePath && sourcePath !== 'None') {
        const filename = sourcePath.split('/').pop();
        if (filename && filename.endsWith('.jsonl')) {
            if (!sourceMap.has(filename)) {
                sourceMap.set(filename, sourceCounter);

                sources.push({
                    id: sourceCounter.toString(),
                    filename,
                    entryId: filename.replace('.jsonl', '_sample_1'),
                    displayText: filename
                });
                sourceCounter++;
            }
        }
    }
}

// Pattern 2: "(flattened_20250815_140611_part_6.jsonl)" format
const sourcePattern2 = /\(([^)]+\.jsonl)\)/g;
while ((match = sourcePattern2.exec(testAnswer)) !== null) {
    const filename = match[1].trim();
    
    if (filename && filename.endsWith('.jsonl')) {
        if (!sourceMap.has(filename)) {
            sourceMap.set(filename, sourceCounter);

            sources.push({
                id: sourceCounter.toString(),
                filename,
                entryId: filename.replace('.jsonl', '_sample_1'),
                displayText: filename
            });
            sourceCounter++;
        }
    }
}

console.log("Parsed sources:", sources);

// Process the answer
let processedAnswer = testAnswer;
sources.forEach((source) => {
    const sourceNumber = parseInt(source.id);
    
    // Replace pattern 1: "Source=/path/to/file.jsonl"
    const sourcePattern1 = new RegExp(`Source=([^,\\n]*${source.filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^,\\n]*)`, 'g');
    processedAnswer = processedAnswer.replace(sourcePattern1, `[${sourceNumber}]`);
    
    // Replace pattern 2: "(flattened_20250815_140611_part_6.jsonl)"
    const sourcePattern2 = new RegExp(`\\(([^)]*${source.filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^)]*)\\)`, 'g');
    processedAnswer = processedAnswer.replace(sourcePattern2, `[${sourceNumber}]`);
});

console.log("\nProcessed answer:");
console.log(processedAnswer);
