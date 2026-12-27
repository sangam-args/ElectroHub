import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { UsedProduct } from '../models/UsedProduct.js';
import { Brand } from '../models/Brand.js';

const run = async () => {
  await connectDB();

  // 1. Koi existing brand dhundo (Apple ya Samsung)
  let appleBrand = await Brand.findOne({ name: 'Apple' });
  let samsungBrand = await Brand.findOne({ name: 'Samsung' });
  let dellBrand = await Brand.findOne({ name: 'Dell' });

  if (!appleBrand) appleBrand = await Brand.findOne(); // Fallback
  if (!samsungBrand) samsungBrand = appleBrand;

  // Purana test data delete karein (safe testing)
  await UsedProduct.deleteMany({ isSample: true });

  // 2. Sample Products Insert Karein
  const products = [
    {
      title: "iPhone 13 128GB (Used)",
      description: "Good condition iPhone 13, all functions working perfectly. Minor scratches on the back which are barely visible.",
      deviceType: "Mobile",
      brand: appleBrand._id,
      model: "iPhone 13",
      price: 38000,
      mrp: 59900,
      condition: "Excellent",
      physicalCondition: "Minor scratch on back, screen is flawless",
      batteryHealth: 87,
      accessories: "Original charger + box",
      specifications: [
        { key: "RAM", value: "4GB" },
        { key: "Storage", value: "128GB" },
        { key: "Screen", value: "6.1 inch OLED" }
      ],
      images: ["https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=500"],
      isSold: false,
      isActive: true,
      isSample: true
    },
    {
      title: "Samsung Galaxy S21 5G (Used)",
      description: "Great phone for daily use. Battery holds up well.",
      deviceType: "Mobile",
      brand: samsungBrand._id,
      model: "Galaxy S21",
      price: 28000,
      mrp: 69900,
      condition: "Good",
      physicalCondition: "Small dent on frame, screen has minor scratches",
      batteryHealth: 78,
      accessories: "Device only",
      specifications: [
        { key: "RAM", value: "8GB" },
        { key: "Storage", value: "128GB" }
      ],
      images: ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500"],
      isSold: false,
      isActive: true,
      isSample: true
    },
    {
      title: "Dell XPS 13 Laptop (Used)",
      description: "Powerful laptop for professionals. Intel i7, 16GB RAM.",
      deviceType: "Laptop",
      brand: dellBrand ? dellBrand._id : appleBrand._id,
      model: "XPS 13 9310",
      price: 55000,
      mrp: 110000,
      condition: "Like New",
      physicalCondition: "Flawless, hardly used",
      batteryHealth: 92,
      accessories: "Original 65W charger",
      specifications: [
        { key: "Processor", value: "Intel Core i7 11th Gen" },
        { key: "RAM", value: "16GB" },
        { key: "Storage", value: "512GB SSD" }
      ],
      images: ["https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500"],
      isSold: false,
      isActive: true,
      isSample: true
    }
  ];

  await UsedProduct.insertMany(products);
  console.log(`✅ ${products.length} Used Products seeded successfully!`);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch(e => { console.error(e); process.exit(1); });