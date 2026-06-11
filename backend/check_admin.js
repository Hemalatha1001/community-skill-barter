const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');
dotenv.config();

async function checkAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const admins = await User.find({ role: 'admin' }).select('email name');
    if (admins.length > 0) {
      console.log('Admin users found:');
      admins.forEach(admin => console.log(`- ${admin.name} (${admin.email})`));
    } else {
      console.log('No admin users found.');
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await mongoose.connection.close();
  }
}
checkAdmin();
