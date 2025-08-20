# Chunks Directory

This directory contains the JSONL files with earnings call transcripts.

Place your .jsonl files here to make them accessible for source popups and full document viewing.

Each JSONL file should contain entries in this format:
```json
{
  "id": "unique_id",
  "text": "transcript text",
  "metadata": {
    "company_name": "Company Name",
    "company_ticker": "TICKER",
    "call_date": "YYYY-MM-DD",
    "speaker_name": "Speaker Name",
    "speaker_role": "Role",
    "speaker_type": "management|analyst",
    "fiscal_period": "Q4 FY'25",
    "fiscal_year": "FY'25",
    "quarter": "Q4"
  }
}
```
