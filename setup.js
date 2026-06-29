const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userType: { type: String, enum: ['student', 'counsellor', 'admin'], required: true },
  college: { type: String, required: true },
  year: { type: String },
  phone: { type: String },
  specialization: { type: String },
  experience: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function createSampleUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mindbridge');
    console.log('Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create sample users
    const users = [
      {
        name: 'John Student',
        email: 'john@student.com',
        password: 'password123',
        userType: 'student',
        college: 'ABC University',
        year: '3rd Year',
        phone: '1234567890'
      },
      {
        name: 'Dr. Sarah Smith',
        email: 'sarah@counsellor.com',
        password: 'password123',
        userType: 'counsellor',
        college: 'ABC University',
        specialization: 'Clinical Psychology',
        experience: '5 years',
        phone: '1234567891'
      },
      {
        name: 'Admin User',
        email: 'admin@mindbridge.com',
        password: 'admin123',
        userType: 'admin',
        college: 'MindBridge Platform',
        phone: '1234567892'
      }
    ];

    // Hash passwords and create users
    for (let userData of users) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      console.log(`Created ${userData.userType}: ${userData.email}`);
    }

    console.log('\n✅ Sample users created successfully!');
    console.log('\nTest Credentials:');
    console.log('Student: john@student.com / password123');
    console.log('Counsellor: sarah@counsellor.com / password123');
    console.log('Admin: admin@mindbridge.com / admin123');
    
  } catch (error) {
    console.error('Error creating sample users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

createSampleUsers();