const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const dotenv = require('dotenv');
dotenv.config();

async function seedAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const adminEmail = 'admin@skillbarter.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log(`Admin account [${adminEmail}] already exists.`);
      if (existingAdmin.role !== 'admin') {
        console.log('Updating user role to admin...');
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('Role updated to admin!');
      }
    } else {
      console.log('Creating new admin account...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const newAdmin = await User.create({
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        credits: 99999,
        bio: 'Chief administrator of the SkillBarter ecosystem.'
      });
      console.log('Admin account created successfully!');
      console.log('Email: admin@skillbarter.com');
      console.log('Password: admin123');
    }
  } catch (err) {
    console.error('Error during seeding:', err.message);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

seedAdmin();
