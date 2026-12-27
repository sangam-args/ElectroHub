import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category } from '../models/Category.js';

// Comprehensive keyword map for all categories
const CATEGORY_KEYWORDS = {
  // ============ FANS & COOLING ============
  'Fans & Cooling': ['fan', 'cooling', 'air', 'breeze', 'cool'],
  'Ceiling Fans': ['fan', 'ceiling', 'chandelier', 'room', 'overhead', 'fan light'],
  'Table Fans': ['fan', 'table', 'desk', 'portable', 'small fan'],
  'Exhaust Fans': ['fan', 'exhaust', 'kitchen', 'bathroom', 'chimney', 'ventilation', 'vent'],
  'Pedestal Fans': ['fan', 'pedestal', 'standing', 'tall', 'tower'],
  'Air Coolers': ['cooler', 'air cooler', 'cooling', 'desert', 'water', 'breeze'],
  
  // ============ LIGHTING ============
  'Lighting': ['light', 'lamp', 'bulb', 'lighting', 'glow', 'illumination', 'lighten'],
  'LED Bulbs': ['led', 'bulb', 'lamp', 'light', 'energy', 'saving', 'glow', 'led light'],
  'LED Tubes': ['led', 'tube', 'light', 'lamp', 'tubelight', 'batten', 'rod light', 'strip light'],
  'LED Panels': ['led', 'panel', 'light', 'lamp', 'false ceiling', 'downlight', 'spot light'],
  'Decorative Lamps': ['lamp', 'decorative', 'light', 'diya', 'home', 'decor', 'fancy light', 'night lamp'],
  'Emergency Lights': ['emergency', 'light', 'lamp', 'torch', 'rechargeable', 'backup'],
  'Night Lamps': ['night', 'lamp', 'light', 'sleep', 'small', 'bedside', 'bed light'],
  
  // ============ ELECTRICAL ============
  'Electrical Accessories': ['electrical', 'accessories', 'wiring', 'electric', 'wires', 'electric item'],
  'Electrical Wires': ['wire', 'cable', 'electrical', 'copper', 'wiring', 'cord', 'wire cable'],
  'Extension Boards': ['extension', 'board', 'spike', 'socket', 'power', 'strip', 'multi plug', 'extension cord'],
  'Switches': ['switch', 'button', 'electric', 'wall', 'modular', 'toggle', 'on off'],
  'Sockets': ['socket', 'plug', 'power', 'electric', 'outlet', 'point', 'power socket'],
  'Plugs': ['plug', 'socket', 'power', 'connector', 'pin', 'power plug'],
  'MCB': ['mcb', 'circuit', 'breaker', 'switch', 'protection', 'trip', 'circuit breaker'],
  'Electrical Holders': ['holder', 'bulb', 'socket', 'light', 'pendant', 'fitting', 'lamp holder'],
  'Electrical Boards': ['board', 'panel', 'distribution', 'electric', 'db', 'distribution board'],
  
  // ============ KITCHEN ============
  'Kitchen Appliances': ['kitchen', 'appliance', 'cooking', 'food', 'cook', 'kitchen item'],
  'Induction Cooktops': ['induction', 'cooktop', 'stove', 'cooking', 'kitchen', 'hot plate', 'induction stove'],
  'Mixer Grinders': ['mixer', 'grinder', 'blender', 'juicer', 'kitchen', 'grind', 'mixer grinder'],
  'Electric Kettles': ['kettle', 'electric', 'boil', 'water', 'tea', 'coffee', 'electric kettle'],
  'Toasters': ['toaster', 'bread', 'toast', 'breakfast', 'sandwich', 'sandwich maker'],
  'Rice Cookers': ['rice', 'cooker', 'cooking', 'electric', 'kitchen', 'steam', 'rice cooker'],
  'Electric Choppers': ['chopper', 'electric', 'cut', 'vegetable', 'kitchen', 'chop', 'food chopper'],
  
  // ============ HOME ============
  'Home Appliances': ['home', 'appliance', 'household', 'domestic', 'home item'],
  'Room Heaters': ['heater', 'room', 'warm', 'winter', 'electric', 'heat', 'blow', 'room heater'],
  'Electric Irons': ['iron', 'press', 'clothes', 'electric', 'wrinkle', 'steam', 'iron press'],
  'Geysers': ['geyser', 'water', 'heater', 'hot', 'bathroom', 'water heater', 'hot water'],
  'Vacuum Cleaners': ['vacuum', 'cleaner', 'cleaning', 'dust', 'suck', 'sweep', 'vacuum cleaner'],
  'Water Purifiers': ['purifier', 'water', 'ro', 'filter', 'drink', 'clean water', 'water filter'],
  
  // ============ ELECTRONICS ============
  'Electronics & Accessories': ['electronics', 'gadget', 'accessory', 'digital', 'electronic item'],
  'Chargers': ['charger', 'charging', 'adapter', 'power', 'usb', 'cable', 'fast charger', 'mobile charger'],
  'Adapters': ['adapter', 'converter', 'power', 'connector', 'plug', 'power adapter'],
  'Speakers': ['speaker', 'sound', 'audio', 'music', 'bluetooth', 'party', 'bluetooth speaker'],
  'Headphones': ['headphone', 'earphone', 'headset', 'audio', 'earbuds', 'head set', 'ear phone'],
  'Cables': ['cable', 'wire', 'usb', 'connector', 'data', 'cord', 'usb cable'],
  'Power Banks': ['powerbank', 'battery', 'charging', 'portable', 'power', 'bank', 'power bank'],
  
  // ============ SECOND-HAND ============
  'Second-Hand Products': ['used', 'second hand', 'pre-owned', 'refurbished', 'old', 'preowned'],
  'Used Mobiles': ['mobile', 'phone', 'smartphone', 'cellphone', 'android', 'iphone', 'used', 'second hand', 'cell', 'smart phone', 'mobile phone'],
  'Used Laptops': ['laptop', 'computer', 'notebook', 'used', 'portable', 'pc', 'macbook', 'laptop computer'],
};

const run = async () => {
  try {
    await connectDB();

    let updatedCount = 0;
    let autoCount = 0;

    // Find all categories
    const categories = await Category.find({});
    console.log(`📁 Found ${categories.length} categories`);

    for (const cat of categories) {
      const keywords = CATEGORY_KEYWORDS[cat.name];

      if (keywords && keywords.length > 0) {
        await Category.findByIdAndUpdate(cat._id, {
          $set: { searchKeywords: keywords },
        });
        console.log(`  ✅ ${cat.name} → ${keywords.length} keywords added`);
        updatedCount++;
      } else {
        // Auto-generate basic keywords from category name
        const autoKeywords = cat.name
          .toLowerCase()
          .split(/[\s&\-]+/)
          .filter((w) => w.length > 2);
        
        await Category.findByIdAndUpdate(cat._id, {
          $set: { searchKeywords: autoKeywords },
        });
        console.log(`  ⚡ ${cat.name} → auto-generated: ${autoKeywords.join(', ')}`);
        autoCount++;
      }
    }

    console.log('\n=====================================');
    console.log(`✅ Done!`);
    console.log(`   Updated with predefined keywords: ${updatedCount}`);
    console.log(`   Auto-generated keywords: ${autoCount}`);
    console.log(`   Total categories processed: ${categories.length}`);
    console.log('=====================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
};

run();