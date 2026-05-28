import { Router, Request, Response, NextFunction } from 'express';
import { validateTenant } from '../middleware/tenantValidator';
import { generateAnswer } from '../rag/generation';
import { QueryRequest } from '../models/types';
import { AppError } from '../middleware/errorHandler';

const router = Router({ mergeParams: true });

router.use(validateTenant);

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.params.tenantId as string;
    const { question, topK }: QueryRequest = req.body;

    if (!question) {
      throw new AppError('Question is required', 400);
    }

    const response = await generateAnswer(tenantId, question, topK);
    res.json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
});

export default router;
