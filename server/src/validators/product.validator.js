import { z } from 'zod';

// Individual pricing slab
const slabSchema = z.object({
  minQty: z.coerce.number().int().min(1, 'Min quantity must be ≥ 1'),
  maxQty: z.coerce.number().int().min(1).nullable().optional(),
  pricePerUnit: z.coerce.number().min(0, 'Price cannot be negative'),
});

// Validate that slabs don't overlap and are ordered
const validateSlabs = (slabs, ctx) => {
  if (!slabs || slabs.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'At least one pricing slab is required',
      path: ['pricingSlabs'],
    });
    return;
  }

  const sorted = [...slabs].sort((a, b) => a.minQty - b.minQty);

  for (let i = 0; i < sorted.length; i++) {
    const slab = sorted[i];

    if (slab.maxQty !== null && slab.maxQty !== undefined) {
      if (slab.maxQty < slab.minQty) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Slab ${i + 1}: maxQty must be ≥ minQty`,
          path: ['pricingSlabs', i, 'maxQty'],
        });
      }
    }

    if (i === sorted.length - 1 && slab.maxQty !== null && slab.maxQty !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Last slab must have maxQty = null (open-ended)',
        path: ['pricingSlabs', i, 'maxQty'],
      });
    }

    if (i > 0) {
      const prev = sorted[i - 1];
      if (prev.maxQty === null || prev.maxQty === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Slab ${i}: previous slab must be open-ended only if it's the last`,
          path: ['pricingSlabs', i],
        });
      } else if (slab.minQty <= prev.maxQty) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Slab ${i + 1}: overlaps with previous slab`,
          path: ['pricingSlabs', i, 'minQty'],
        });
      }
    }

    if (i > 0) {
      const prev = sorted[i - 1];
      if (slab.pricePerUnit > prev.pricePerUnit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Slab ${i + 1}: price per unit should not be higher than previous slab`,
          path: ['pricingSlabs', i, 'pricePerUnit'],
        });
      }
    }
  }
};

const specSchema = z.object({
  key: z.string().trim().min(1),
  value: z.string().trim().min(1),
});

// Base Schema for Product
const baseProductSchema = z.object({
  name: z.string().trim().min(3, 'Name too short').max(120),
  sku: z.string().trim().toUpperCase().min(3, 'SKU too short').max(50),
  description: z.string().trim().min(10, 'Description too short').max(3000),
  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Category ID'),
  brand: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Brand ID'),
  stock: z.coerce.number().int().min(0),
  minOrderQuantity: z.coerce.number().int().min(1).optional(),
  unitType: z.enum(['Piece', 'Box', 'Carton', 'Cello']).optional(),
  piecesPerBox: z.coerce.number().int().min(1).optional(),
  warranty: z.string().trim().max(80).optional(),
  isActive: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),
  isFeatured: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),

  // NEW: Search keywords (comma-separated string from FormData)
  searchKeywords: z.string().max(1000).optional(),

  // Custom parsing for arrays coming from FormData
  pricingSlabs: z.preprocess((val) => typeof val === 'string' ? JSON.parse(val) : val, z.array(slabSchema)),
  specifications: z.preprocess((val) => typeof val === 'string' ? JSON.parse(val) : val, z.array(specSchema)).optional(),
});

// Create Schema (Base + Custom Validation)
export const createProductSchema = baseProductSchema.superRefine((data, ctx) => {
  validateSlabs(data.pricingSlabs, ctx);
});

// Update Schema (Partial Base + Custom Validation)
export const updateProductSchema = baseProductSchema.partial().superRefine((data, ctx) => {
  if (data.pricingSlabs) {
    validateSlabs(data.pricingSlabs, ctx);
  }
});