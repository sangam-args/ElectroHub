import mongoose from 'mongoose';

const usedProductSchema = new mongoose.Schema(
  {
    // Basic Info
    title: { type: String, required: true, trim: true }, // e.g. "iPhone 13 128GB (Used)"
    description: { type: String, required: true, trim: true },
    
    // Categorization
    deviceType: { type: String, enum: ['Mobile', 'Laptop'], required: true, index: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
    model: { type: String, required: true }, // e.g. "iPhone 13", "Dell XPS 13"

    // Pricing & Status
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true }, // Original price for showing "35% off"
    isSold: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    // Images (Local Upload)
    images: [{ type: String, required: true }],

    // Condition Report
    condition: { 
      type: String, 
      enum: ['Like New', 'Excellent', 'Good', 'Fair'], 
      required: true 
    },
    physicalCondition: { type: String, default: 'No scratches' }, // e.g., "Minor scratches on back"
    batteryHealth: { type: Number, min: 0, max: 100, default: null }, // For mobiles/laptops, e.g. 85
    accessories: { type: String, default: 'Device only' }, // e.g. "Original charger, Box"

    // Dynamic Specifications
    specifications: [
      {
        key: { type: String, required: true }, // e.g. "RAM", "Storage", "Processor"
        value: { type: String, required: true }, // e.g. "8GB", "256GB", "Intel i5"
      },
    ],

    // Internal (hidden from public)
    imei: { type: String, select: false }, // Not displayed publicly
    isSample: { type: Boolean, default: false }, // To indicate demo data
  },
  { timestamps: true }
);

export const UsedProduct = mongoose.model('UsedProduct', usedProductSchema);