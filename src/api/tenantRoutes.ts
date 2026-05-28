import { Router, Request, Response, NextFunction } from 'express';
import { createTenant, getTenant } from '../services/tenantService';
import { CreateTenantDto } from '../models/types';

const router = Router();

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data: CreateTenantDto = req.body;
    const tenant = await createTenant(data);
    res.status(201).json({ success: true, data: tenant });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenant = await getTenant(req.params.id as string);
    res.json({ success: true, data: tenant });
  } catch (error) {
    next(error);
  }
});

export default router;
