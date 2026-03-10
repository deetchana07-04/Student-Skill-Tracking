require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const SkillCategory = require('../models/SkillCategory');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-skill-tracking');
};

async function seed() {
  await connectDB();

  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    await User.create({
      name: 'Admin',
      email: 'admin@skilltrack.edu',
      password: 'admin123',
      role: 'admin'
    });
    console.log('Admin created: admin@skilltrack.edu / admin123');
  }

  const cats = ['Programming', 'Design', 'Communication', 'Data Science', 'Leadership'];
  for (const name of cats) {
    await SkillCategory.findOneAndUpdate(
      { name },
      { name, description: `${name} skills` },
      { upsert: true }
    );
  }
  console.log('Categories seeded');

  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
