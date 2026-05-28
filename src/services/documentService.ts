import { query } from '../models/db';
import { Document, DocumentStatus } from '../models/types';
import { AppError } from '../middleware/errorHandler';

export const createDocumentRecord = async (
  tenantId: string,
  filename: string,
  originalName: string,
  mimeType: string,
  fileSize: number
): Promise<Document> => {
  const result = await query<Document>(
    `INSERT INTO documents (tenant_id, filename, original_name, mime_type, file_size)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [tenantId, filename, originalName, mimeType, fileSize]
  );
  return result.rows[0];
};

export const updateDocumentStatus = async (
  id: string,
  status: DocumentStatus,
  chunkCount: number = 0
): Promise<void> => {
  await query(
    `UPDATE documents 
     SET status = $1, chunk_count = $2, updated_at = NOW() 
     WHERE id = $3`,
    [status, chunkCount, id]
  );
};

export const getTenantDocuments = async (tenantId: string): Promise<Document[]> => {
  const result = await query<Document>(
    'SELECT * FROM documents WHERE tenant_id = $1 ORDER BY created_at DESC',
    [tenantId]
  );
  return result.rows;
};

export const deleteDocument = async (tenantId: string, documentId: string): Promise<void> => {
  const result = await query(
    'DELETE FROM documents WHERE id = $1 AND tenant_id = $2 RETURNING id',
    [documentId, tenantId]
  );
  if (result.rowCount === 0) {
    throw new AppError('Document not found or access denied', 404);
  }
};
