# Multi-Tenant RAG System

A multi-tenant Retrieval-Augmented Generation (RAG) API built with Node.js, TypeScript, PostgreSQL (with `pgvector`), and LangChain/OpenAI.

## Features
- **Strict Tenant Isolation**: Data uploaded by one tenant is completely isolated from others using PostgreSQL schemas/queries.
- **Vector Search**: Utilizes `pgvector` for efficient similarity search of embeddings.
- **Guardrails**: Prompt injection prevention and low-confidence fallback handling.
- **Asynchronous Processing**: Immediate API responses for file uploads while text extraction and embedding generation happen in the background.

## Tech Stack
- **Framework**: Express / Node.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Vector Store**: `pgvector`
- **LLM / Embeddings**: OpenAI (`gpt-3.5-turbo`, `text-embedding-3-small`)
- **Orchestration**: LangChain

## Prerequisites
- Node.js >= 18
- Docker and Docker Compose (for PostgreSQL + pgvector)
- OpenAI API Key

## Setup & Running Locally

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Rename `.env.example` to `.env` and add your `OPENAI_API_KEY`.
   ```
   PORT=3000
   DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/rag_db
   OPENAI_API_KEY=sk-your-key
   ```

3. **Start Database**
   ```bash
   docker-compose up -d
   ```
   This will start PostgreSQL and automatically run the `schema.sql` to create the required tables and pgvector extension.

4. **Run Application**
   ```bash
   # Development mode with nodemon
   npm run dev

   # Or compile and run
   npm run build
   npm start
   ```

## APIs

### 1. Create Tenant
`POST /tenant`
```json
{
  "name": "Acme Corp",
  "slug": "acme-corp",
  "description": "A demo tenant"
}
```

### 2. Upload Document
`POST /tenant/:tenantId/documents`
Form-Data:
- `file`: (PDF, TXT, MD file)

### 3. Query Knowledge Base
`POST /tenant/:tenantId/query`
```json
{
  "question": "What is our refund policy?"
}
```

## Architecture Notes
- All vectors are stored in the `document_chunks` table alongside a `tenant_id`.
- The `retrieval.ts` logic strictly enforces `WHERE tenant_id = $1` on all similarity searches.
- The `generation.ts` prompt specifically restricts the LLM from using outside knowledge. If `similarity < 0.70`, a safe fallback is triggered.
