import { query } from '../models/db';
import { CreateTenantDto, Tenant } from '../models/types';
import { AppError } from '../middleware/errorHandler';

export const createTenant = async (data: CreateTenantDto): Promise<Tenant> => {
  const { name, slug, description } = data;
  
  const existing = await query('SELECT id FROM tenants WHERE slug = $1', [slug]);
  if (existing.rows.length > 0) {
    throw new AppError('Tenant slug already exists', 400);
  }

  const result = await query<Tenant>(
    `INSERT INTO tenants (name, slug, description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, slug, description]
  );
  return result.rows[0];
};

export const getTenant = async (id: string): Promise<Tenant> => {
  const result = await query<Tenant>('SELECT * FROM tenants WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw new AppError('Tenant not found', 404);
  }
  return result.rows[0];
};
