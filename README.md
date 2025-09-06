# Suraag Eval - Earnings Call Analysis Platform

A Next.js application for analyzing earnings call transcripts with AI-powered search and source linking capabilities.

## Features

### Source Linking System
The application automatically converts source references in three formats into clickable hyperlinks `[1]`, `[2]`, etc.

#### Supported Formats:
1. **Format 1**: `Source=/path/to/file.jsonl` (test format)
2. **Format 2**: `(flattened_20250815_140611_part_6.jsonl)` (parentheses format)
3. **Format 3**: `Source: COMPANY DATE` (simple text format)

#### How it works:
1. **Source Detection**: The system parses answers to find all three source formats
2. **Hyperlink Generation**: Each unique source gets a numbered reference `[1]`, `[2]`, etc.
3. **Source Popup**: Clicking a hyperlink opens a popup showing:
   - Company information (name, ticker, date)
   - Speaker details
   - The specific text content
   - A "View Full Document" button (when metadata is available)
4. **Full Document View**: The "View Full Document" button opens a dedicated page showing the complete earnings call transcript

#### Example Output:
**Format 1:**
```
- Source: DIXON 2024-01-31 Atul Lall, Source=/path/to/flattened_20250815_140611_part_1.jsonl
```

**Format 2:**
```
- Source: TARSONS 2024-05-31 (flattened_20250815_140611_part_12.jsonl)
```

**Format 3:**
```
- Source: DIXON 2024-01-31 (mention of ODM capabilities and EMS context)
```

All become:
```
- Source: DIXON 2024-01-31 Atul Lall, [1]
- Source: TARSONS 2024-05-31 [2]
- Source: DIXON 2024-01-31 [3]
```

### File Structure
- **`/public/chunks/`**: Contains JSONL files with earnings call data
- **`/app/earnings-call/[ticker]/[date]/`**: Dynamic routes for viewing full transcripts
- **`/components/source-popup.tsx`**: Handles source popup display
- **`/components/results-display.tsx`**: Processes and displays search results with source links

### JSONL Format
Each line in the JSONL files contains:
```json
{
  "id": "unique_id",
  "text": "transcript text content",
  "metadata": {
    "company_name": "Company Name",
    "company_ticker": "TICKER",
    "call_date": "YYYY-MM-DD",
    "speaker_name": "Speaker Name",
    "speaker_role": "Role",
    "speaker_type": "management|analyst"
  }
}
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

4. Use the "Show Test Response" button to see the source linking in action

## Usage

1. **Search Interface**: Enter your search query
2. **Results Display**: View the answer with clickable source links `[1]`, `[2]`, etc.
3. **Source Popup**: Click any source link to see the source content
4. **Full Document**: Use "View Full Document" to see the complete transcript

## Technical Details

- **Source Parsing**: Uses regex to find `Source=` patterns and convert them to numbered references
- **Dynamic Routing**: Next.js dynamic routes handle ticker/date combinations
- **State Management**: React hooks manage popup state and source data
- **Error Handling**: Graceful fallbacks for missing or invalid data
- **Responsive Design**: Mobile-friendly UI with proper accessibility
