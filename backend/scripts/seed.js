import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.model.js';

dotenv.config();

/**
 * Seed script to create ADMIN and SUPPORT users safely
 * Checks if users exist before creating
 * Run with: npm run seed
 */

const seedUsers = [
  {
    phoneNumber: '+919876543210',
    role: 'ADMIN',
  },
  {
    phoneNumber: '+919876543211',
    role: 'SUPPORT',
  },
  {
    phoneNumber: '+919876543212',
    role: 'SUPPORT',
  },
];

const seed = async () => {
  try {
    console.log('🌱 Starting seed process...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check and create ADMIN user
    const adminExists = await User.findOne({ role: 'ADMIN' });
    if (!adminExists) {
      const adminUser = await User.create({
        phoneNumber: '+919876543210',
        role: 'ADMIN',
      });
      console.log(`✅ Created ADMIN user: ${adminUser.phoneNumber}`);
    } else {
      console.log(`ℹ️  ADMIN user already exists: ${adminExists.phoneNumber}`);
    }

    // Check and create SUPPORT user
    const supportExists = await User.findOne({ role: 'SUPPORT' });
    if (!supportExists) {
      const supportUser = await User.create({
        phoneNumber: '+919876543211',
        role: 'SUPPORT',
      });
      console.log(`✅ Created SUPPORT user: ${supportUser.phoneNumber}`);
    } else {
      console.log(`ℹ️  SUPPORT user already exists: ${supportExists.phoneNumber}`);
    }

    // Create additional seed users if they don't exist
    for (const userData of seedUsers) {
      const existingUser = await User.findOne({
        phoneNumber: userData.phoneNumber,
      });

      if (existingUser) {
        // Update role if user exists and role is different
        if (existingUser.role !== userData.role) {
          existingUser.role = userData.role;
          await existingUser.save();
          console.log(`✅ Updated user: ${userData.phoneNumber} (${userData.role})`);
        }
      } else {
        // Create new user only if it doesn't exist
        const user = await User.create(userData);
        console.log(`✅ Created user: ${user.phoneNumber} (${user.role})`);
      }
    }

    console.log('\n📋 Seed process completed:');
    console.log('ADMIN: +919876543210');
    console.log('SUPPORT: +919876543211, +919876543212');
    console.log('\n💡 Use these phone numbers with OTP 123456 (mock mode) to login');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();

