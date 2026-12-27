import mongoose from 'mongoose';

const pricingSlabSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true, min: 1 },
    maxQty: { type: Number, default: null },
    pricePerUnit: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const specSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, required: true },

    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },

    images: [{ type: String, required: true }],

    stock: { type: Number, required: true, default: 0, min: 0 },
    minOrderQuantity: { type: Number, default: 1, min: 1 },

    unitType: { type: String, enum: ['Piece', 'Box', 'Carton', 'Cello'], default: 'Piece' },
    piecesPerBox: { type: Number, default: 1 },

    pricingSlabs: {
      type: [pricingSlabSchema],
      validate: [function (val) { return val.length > 0; }, 'At least one pricing slab is required.'],
    },

    specifications: [specSchema],
    warranty: { type: String, default: 'No Warranty' },

    // NEW: Search Keywords for smart search
    searchKeywords: { type: [String], default: [], index: true },

    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.pre('validate', function () {
  if (this.name && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }
});

export const Product = mongoose.model('Product', productSchema);