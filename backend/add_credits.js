const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');
dotenv.config();

async function addCredits() {
  await mongoose.connect(process.env.MONGO_URI);
  const result = await User.updateOne({ email: 'hima@gmail.com' }, { $set: { credits: 1000 } });
  console.log(`Updated credits for hima: ${JSON.stringify(result)}`);
  await mongoose.connection.close();
}
addCredits();
