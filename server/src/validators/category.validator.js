import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 chars').max(50),
  parent: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Parent ID').nullable().optional(),
  image: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isActive: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();