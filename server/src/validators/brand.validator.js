import { z } from 'zod';

export const createBrandSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 chars').max(50),
  logo: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  description: z.string().max(500).optional(),
  isActive: z.boolean().optional(),
});

export const updateBrandSchema = createBrandSchema.partial();