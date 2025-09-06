# Database Setup

This project has been updated to use PostgreSQL instead of SQLite for chunk references.

## Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set up Environment Variables**
   Copy `.env.example` to `.env` and update the DATABASE_URL:
   ```bash
   cp .env.example .env
   ```

   Update the DATABASE_URL in `.env`:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/database_name?schema=dev_schema"
   ```

3. **Generate Prisma Client**
   ```bash
   npm run db:generate
   ```

4. **Push Schema to Database**
   ```bash
   npm run db:push
   ```

## Database Schema

The application expects a PostgreSQL table with the following structure:

- **Table**: `earnings_calls_24_25` in schema `dev_schema`
- **Primary Key**: `id` (string) - used for chunk references like `Chunk=12345`
- **Content**: `content` (text) - the actual transcript content
- **Company Info**: `company_name`, `company_ticker`, `exchange`
- **Call Metadata**: `call_date`, `fiscal_year`, `quarter`, `source_file`
- **Vector Embedding**: `embedding` (float array)
- **Timestamps**: `created_at`, `updated_at`

## Frontend Changes

The frontend now:
1. Handles the new usage format nested in content events
2. Fetches chunk details from PostgreSQL via Prisma
3. Displays company name and date in references instead of raw IDs
4. Shows cost in Indian Rupees (₹) with 85x USD conversion

## Backend Integration

The backend should:
1. Send chunk references as `Chunk=12345` where `12345` is the `id` from the database
2. Send usage data in the new format:
   ```json
   {
     "type": "content",
     "data": {
       "usage": {
         "model": "gpt-5-nano-2025-08-07",
         "cost_float": 0.0034378,
         "input_cost": 0.0001474,
         "output_cost": 0.0032904,
         "prompt_tokens": 2948,
         "completion_tokens": 8226,
         ...
       }
     }
   }
   ```

## Migration from SQLite

If you're migrating from the previous SQLite setup:
1. Export your data from SQLite
2. Transform it to match the new PostgreSQL schema
3. Import into PostgreSQL with the correct `id` values
4. Update your backend to use the new `id` format for chunk references
