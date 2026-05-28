import fs from 'fs/promises';
const pdfParse = require('pdf-parse');
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { OpenAIEmbeddings } from '@langchain/openai';
import { query } from '../models/db';

export const extractText = async (filePath: string, mimeType: string): Promise<string> => {
  if (mimeType === 'application/pdf') {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } else {
    // For text/md files
    return fs.readFile(filePath, 'utf-8');
  }
};

export const processDocument = async (
  tenantId: string,
  documentId: string,
  filePath: string,
  mimeType: string
): Promise<number> => {
  const text = await extractText(filePath, mimeType);

  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const chunks = await textSplitter.createDocuments([text]);
  const embeddings = new OpenAIEmbeddings({
    modelName: 'text-embedding-3-small',
  });

  const chunkCount = chunks.length;

  for (let i = 0; i < chunkCount; i++) {
    const chunkText = chunks[i].pageContent;
    const [vector] = await embeddings.embedDocuments([chunkText]);
    const vectorStr = `[${vector.join(',')}]`;

    await query(
      `INSERT INTO document_chunks (tenant_id, document_id, content, chunk_index, embedding, metadata)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [tenantId, documentId, chunkText, i, vectorStr, { original_index: i }]
    );
  }

  // Cleanup file after processing
  await fs.unlink(filePath).catch(console.error);

  return chunkCount;
};
