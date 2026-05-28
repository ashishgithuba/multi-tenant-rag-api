import { Request, Response, NextFunction } from 'express';
import { query } from '../models/db';
import { AppError } from './errorHandler';

/**
 * Validates that a tenant exists for the given :tenantId param.
 * Also ensures the tenant is active.
 */
export const validateTenant = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tenantId = req.params.tenantId as string;
    if (!tenantId) return next(new AppError('Tenant ID is required', 400));

    const result = await query(
      'SELECT id, is_active FROM tenants WHERE id = $1',
      [tenantId]
    );

    if (!result.rows.length) {
      return next(new AppError('Tenant not found', 404));
    }

    const tenant = result.rows[0] as { id: string; is_active: boolean };
    if (!tenant.is_active) {
      return next(new AppError('Tenant is deactivated', 403));
    }

    next();
  } catch (err) {
    next(err);
  }
};
