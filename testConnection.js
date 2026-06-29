require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('✅ MongoDB connected');
  process.exit(0);
}).catch(err => {
  console.error('❌ Connection error:', err.message);
  process.exit(1);
});
