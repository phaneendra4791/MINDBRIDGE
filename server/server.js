require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('./models/Appointment');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// POST /api/appointments
app.post('/api/appointments', async (req, res) => {
  try {
    const { name, date, time, message } = req.body;
    if (!name || !date || !time) {
      return res.status(400).json({ error: 'Name, date, and time are required.' });
    }
    const appointment = new Appointment({ name, date, time, message });
    await appointment.save();
    res.status(201).json({ message: 'Appointment booked successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
