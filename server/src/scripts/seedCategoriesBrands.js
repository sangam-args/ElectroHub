import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';
import { Brand } from '../models/Brand.js';

const categoriesData = [
  { name: 'Fans & Cooling', children: ['Ceiling Fans', 'Table Fans', 'Exhaust Fans', 'Pedestal Fans', 'Air Coolers'] },
  { name: 'Lighting', children: ['LED Bulbs', 'LED Tubes', 'LED Panels', 'Decorative Lamps', 'Emergency Lights', 'Night Lamps'] },
  { name: 'Electrical Accessories', children: ['Electrical Wires', 'Extension Boards', 'Switches', 'Sockets', 'Plugs', 'MCB', 'Electrical Holders', 'Electrical Boards'] },
  { name: 'Kitchen Appliances', children: ['Induction Cooktops', 'Mixer Grinders', 'Electric Kettles', 'Toasters', 'Rice Cookers', 'Electric Choppers'] },
  { name: 'Home Appliances', children: ['Room Heaters', 'Electric Irons', 'Geysers', 'Vacuum Cleaners', 'Water Purifiers'] },
  { name: 'Electronics & Accessories', children: ['Chargers', 'Adapters', 'Speakers', 'Headphones', 'Cables', 'Power Banks'] },
  { name: 'Second-Hand Products', children: ['Used Mobiles', 'Used Laptops'] }
];

const brandsData = [
  'Samsung', 'Apple', 'Xiaomi', 'Redmi', 'Realme', 'Vivo', 'Oppo', 'OnePlus', 'Motorola', 
  'Dell', 'HP', 'Lenovo', 'Acer', 'Asus', 'Boat', 'Sony', 'Havells', 'Philips', 'Bajaj', 'Prestige'
];

const run = async () => {
  await connectDB();
  
  // Purana data delete karein (safe testing ke liye)
  await Category.deleteMany({});
  await Brand.deleteMany({});

  // Brands Insert karein
  const brands = brandsData.map(name => ({ name }));
  await Brand.insertMany(brands);
  console.log(`✅ ${brands.length} Brands seeded.`);

  // Categories aur Subcategories Insert karein
  let count = 0;
  for (const cat of categoriesData) {
    const parent = await Category.create({ name: cat.name });
    count++;
    
    for (const childName of cat.children) {
      await Category.create({ name: childName, parent: parent._id });
      count++;
    }
  }
  console.log(`✅ ${count} Categories & Subcategories seeded.`);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch(e => { console.error(e); process.exit(1); });