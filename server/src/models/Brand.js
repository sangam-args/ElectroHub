import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    logo: { type: String },
    description: { type: String },
    isActive: { type: Boolean, default: true },
    
    // NEW: Search Keywords
    searchKeywords: { type: [String], default: [] },
  },
  { timestamps: true }
);

brandSchema.pre('validate', function () {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
});

export const Brand = mongoose.model('Brand', brandSchema);