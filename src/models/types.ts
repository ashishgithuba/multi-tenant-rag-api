// Tenant types
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateTenantDto {
  name: string;
  slug: string;
  description?: string;
}

// Document types
export type DocumentStatus = 'processing' | 'ready' | 'failed';

export interface Document {
  id: string;
  tenant_id: string;
  filename: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  status: DocumentStatus;
  chunk_count: number;
  created_at: Date;
  updated_at: Date;
}

// Chunk types
export interface DocumentChunk {
  id: string;
  tenant_id: string;
  document_id: string;
  content: string;
  chunk_index: number;
  embedding?: number[];
  metadata: Record<string, unknown>;
  created_at: Date;
}

// Query types
export interface QueryRequest {
  question: string;
  topK?: number;
}

export interface SourceDocument {
  document_id: string;
  chunk_id: string;
  filename: string;
  content: string;
  similarity: number;
}

export interface QueryResponse {
  answer: string;
  sources: SourceDocument[];
  guardrail_triggered?: string;
}

// API Response wrapper
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
