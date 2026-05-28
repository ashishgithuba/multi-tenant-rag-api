import { OpenAIEmbeddings } from '@langchain/openai';
import { query } from '../models/db';
import { SourceDocument } from '../models/types';

export const retrieveRelevantChunks = async (
  tenantId: string,
  question: string,
  topK: number = 5
): Promise<SourceDocument[]> => {
  const embeddings = new OpenAIEmbeddings({
    modelName: 'text-embedding-3-small',
  });

  const [questionVector] = await embeddings.embedDocuments([question]);
  const vectorStr = `[${questionVector.join(',')}]`;

  // Use cosine distance (<=>) for similarity search
  // Strict tenant isolation via WHERE tenant_id = $1
  const sql = `
    SELECT 
      dc.id as chunk_id,
      dc.document_id,
      dc.content,
      d.original_name as filename,
      1 - (dc.embedding <=> $2::vector) as similarity
    FROM document_chunks dc
    JOIN documents d ON dc.document_id = d.id
    WHERE dc.tenant_id = $1
      AND d.status = 'ready'
    ORDER BY dc.embedding <=> $2::vector
    LIMIT $3
  `;

  const result = await query<SourceDocument>(sql, [tenantId, vectorStr, topK]);
  return result.rows;
};
