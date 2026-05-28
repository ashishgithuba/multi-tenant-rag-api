import { Router, Request, Response, NextFunction } from 'express';
import { upload } from '../middleware/uploadMiddleware';
import { validateTenant } from '../middleware/tenantValidator';
import {
  createDocumentRecord,
  updateDocumentStatus,
  getTenantDocuments,
  deleteDocument,
} from '../services/documentService';
import { processDocument } from '../rag/ingestion';
import { AppError } from '../middleware/errorHandler';

const router = Router({ mergeParams: true });

// Ensure tenant is valid for all document routes
router.use(validateTenant);

router.post('/', upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId as string;
    const file = req.file;

    if (!file) {
      throw new AppError('No file uploaded', 400);
    }

    const doc = await createDocumentRecord(
      tenantId,
      file.filename,
      file.originalname,
      file.mimetype,
      file.size
    );

    // Send immediate response
    res.status(202).json({
      success: true,
      message: 'Document uploaded and processing started',
      data: doc,
    });

    // Process in background
    processDocument(tenantId, doc.id, file.path, file.mimetype)
      .then(async (chunkCount) => {
        await updateDocumentStatus(doc.id, 'ready', chunkCount);
      })
      .catch(async (error) => {
        console.error(`Error processing document ${doc.id}:`, error);
        await updateDocumentStatus(doc.id, 'failed');
      });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId as string;
    const docs = await getTenantDocuments(tenantId);
    res.json({ success: true, data: docs });
  } catch (error) {
    next(error);
  }
});

router.delete('/:documentId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId as string;
    const documentId = req.params.documentId as string;
    await deleteDocument(tenantId, documentId);
    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
