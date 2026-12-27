import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Brand } from '../models/Brand.js';

const run = async () => {
  await connectDB();

  // Purana data clear karein
  await Product.deleteMany({});

  // 1. Havells Ceiling Fan
  const fansCat = await Category.findOne({ name: 'Ceiling Fans' });
  const havellsBrand = await Brand.findOne({ name: 'Havells' });
  
  const fan = await Product.create({
    name: 'Havells Stealth Air Ceiling Fan',
    sku: 'HAV-FAN-001',
    description: 'Premium decorative ceiling fan with remote control and BLDC motor.',
    category: fansCat._id,
    brand: havellsBrand._id,
    images: ['https://example.com/sample-fan.jpg'],
    stock: 150,
    specifications: [
      { key: 'Color', value: 'Matte Black' },
      { key: 'Power', value: '32W' },
      { key: 'Sweep', value: '1250mm' }
    ],
    warranty: '2 Years',
    pricingSlabs: [
      { minQty: 1, maxQty: 9, pricePerUnit: 3200 },
      { minQty: 10, maxQty: 49, pricePerUnit: 2950 },
      { minQty: 50, maxQty: null, pricePerUnit: 2750 }
    ]
  });

  // 2. Philips LED Bulb
  const bulbCat = await Category.findOne({ name: 'LED Bulbs' });
  const philipsBrand = await Brand.findOne({ name: 'Philips' });
  
  const bulb = await Product.create({
    name: 'Philips 9W Cool Day LED Bulb',
    sku: 'PHI-LED-009',
    description: 'Energy saving 9W LED bulb with 6500K cool daylight.',
    category: bulbCat._id,
    brand: philipsBrand._id,
    images: ['https://example.com/sample-bulb.jpg'],
    stock: 1200,
    specifications: [
      { key: 'Wattage', value: '9W' },
      { key: 'Color', value: 'Cool Day Light' },
      { key: 'Base', value: 'B22' }
    ],
    warranty: '1 Year',
    pricingSlabs: [
      { minQty: 1, maxQty: 9, pricePerUnit: 110 },
      { minQty: 10, maxQty: 49, pricePerUnit: 95 },
      { minQty: 50, maxQty: 99, pricePerUnit: 85 },
      { minQty: 100, maxQty: null, pricePerUnit: 75 }
    ]
  });

  // 3. Bajaj Mixer Grinder
  const mixerCat = await Category.findOne({ name: 'Mixer Grinders' });
  const bajajBrand = await Brand.findOne({ name: 'Bajaj' });
  
  const mixer = await Product.create({
    name: 'Bajaj Rex 500W Mixer Grinder',
    sku: 'BAJ-MIX-500',
    description: '500W mixer grinder with 3 jars for all your kitchen needs.',
    category: mixerCat._id,
    brand: bajajBrand._id,
    images: ['https://example.com/sample-mixer.jpg'],
    stock: 45,
    specifications: [
      { key: 'Power', value: '500W' },
      { key: 'Jars', value: '3' }
    ],
    warranty: '2 Years',
    pricingSlabs: [
      { minQty: 1, maxQty: 4, pricePerUnit: 2499 },
      { minQty: 5, maxQty: 19, pricePerUnit: 2299 },
      { minQty: 20, maxQty: null, pricePerUnit: 2100 }
    ]
  });

  // 4. Samsung 25W Charger
  const chargerCat = await Category.findOne({ name: 'Chargers' });
  const samsungBrand = await Brand.findOne({ name: 'Samsung' });
  
  const charger = await Product.create({
    name: 'Samsung 25W Type-C Fast Charger',
    sku: 'SAM-CHG-025',
    description: 'Original Samsung 25W travel adapter with Type-C cable.',
    category: chargerCat._id,
    brand: samsungBrand._id,
    images: ['https://example.com/sample-charger.jpg'],
    stock: 300,
    specifications: [
      { key: 'Output', value: '25W' },
      { key: 'Port', value: 'USB Type-C' }
    ],
    warranty: '6 Months',
    pricingSlabs: [
      { minQty: 1, maxQty: 9, pricePerUnit: 1299 },
      { minQty: 10, maxQty: 99, pricePerUnit: 1150 },
      { minQty: 100, maxQty: null, pricePerUnit: 999 }
    ]
  });

  // 5. Boat Headphones
  const headphoneCat = await Category.findOne({ name: 'Headphones' });
  const boatBrand = await Brand.findOne({ name: 'Boat' });
  
  const headphone = await Product.create({
    name: 'Boat Rockerz 450 Bluetooth Headphone',
    sku: 'BOA-HPH-450',
    description: 'Wireless Bluetooth headphone with 15 hours playback.',
    category: headphoneCat._id,
    brand: boatBrand._id,
    images: ['https://example.com/sample-headphone.jpg'],
    stock: 80,
    specifications: [
      { key: 'Battery', value: '15 Hours' },
      { key: 'Connectivity', value: 'Bluetooth 5.0' }
    ],
    warranty: '1 Year',
    pricingSlabs: [
      { minQty: 1, maxQty: 9, pricePerUnit: 1499 },
      { minQty: 10, maxQty: null, pricePerUnit: 1350 }
    ]
  });

  console.log('✅ 5 Sample Products seeded successfully!');
  
  // Example: Calculate price for 60 fans
  console.log('\n--- Pricing Engine Test ---');
  console.log('Product: Havells Fan');
  console.log('Quantity: 60');
  const qty = 60;
  const activeSlab = fan.pricingSlabs.find(s => qty >= s.minQty && (s.maxQty === null || qty <= s.maxQty));
  console.log(`Price per unit: ₹${activeSlab.pricePerUnit}`);
  console.log(`Total Price: ₹${activeSlab.pricePerUnit * qty}`);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch(e => { console.error(e); process.exit(1); });