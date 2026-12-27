import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

const rl = readline.createInterface({ input, output });

const run = async () => {
  await connectDB();

  // Prevent duplicate admin creation
  if (await User.findOne({ role: 'admin' })) {
    console.log('⚠️  An admin already exists. Aborting.');
    await mongoose.connection.close();
    process.exit(0);
  }

  const name     = (await rl.question('Admin name: ')).trim();
  const email    = (await rl.question('Admin email: ')).trim().toLowerCase();
  const password = await rl.question('Admin password (min 8 chars): ');

  if (!name || !email || password.length < 8) {
    console.error('❌ Invalid input');
    await mongoose.connection.close();
    process.exit(1);
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    isEmailVerified: true,
  });

  console.log(`✅ Admin created: ${admin.email}`);
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});