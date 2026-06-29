const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindbridge';
const dbName = process.env.DB_NAME || 'mindbridge';

mongoose
  .connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    dbName,
  })
  .then(() => {
    const conn = mongoose.connection;
    console.log(`MongoDB connected: ${conn.host}/${conn.name} (read from MONGODB_URI, dbName=${dbName})`);
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
  });

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userType: { type: String, enum: ['student', 'counsellor', 'admin'], required: true },
  college: { type: String },
  studentId: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date },
  profile: {
    avatar: String,
    phone: String,
    emergencyContact: String,
    preferences: {
      language: { type: String, default: 'en' },
      notifications: { type: Boolean, default: true }
    }
  }
});
// (routes that use models are defined below, after model definitions)

// Mood Entry Schema
const moodEntrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mood: { type: String, required: true },
  value: { type: Number, required: true },
  note: { type: String },
  activities: [String],
  date: { type: Date, default: Date.now }
});

// Appointment Schema
const appointmentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  counsellorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  type: { type: String, enum: ['in-person', 'video'], required: true },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  reason: { type: String },
  urgency: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
  notes: { type: String },
  duration: { type: Number, default: 60 },
  createdAt: { type: Date, default: Date.now }
});

// Forum Post Schema
const forumPostSchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, required: true },
  isAnonymous: { type: Boolean, default: false },
  isPinned: { type: Boolean, default: false },
  tags: [String],
  likes: { type: Number, default: 0 },
  replies: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'hidden', 'deleted'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Forum Reply Schema
const forumReplySchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost', required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  isAnonymous: { type: Boolean, default: false },
  likes: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'hidden', 'deleted'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

// Forum Like Schemas (idempotent likes per user)
const forumPostLikeSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  createdAt: { type: Date, default: Date.now }
});
forumPostLikeSchema.index({ postId: 1, userId: 1 }, { unique: true });

const forumReplyLikeSchema = new mongoose.Schema({
  replyId: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumReply', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  createdAt: { type: Date, default: Date.now }
});
forumReplyLikeSchema.index({ replyId: 1, userId: 1 }, { unique: true });

// Self Test Result Schema
const selfTestResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  testType: { type: String, enum: ['phq9', 'gad7'], required: true },
  answers: { type: Map, of: Number, required: true },
  totalScore: { type: Number, required: true },
  severity: { type: String, required: true },
  recommendations: [String],
  createdAt: { type: Date, default: Date.now }
});

// Resource Schema
const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['video', 'audio', 'article', 'exercise'], required: true },
  language: { type: String, required: true },
  category: { type: String, required: true },
  url: { type: String, required: true },
  thumbnail: { type: String },
  duration: { type: String },
  rating: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },
  tags: [String],
  isPremium: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Create Models
const User = mongoose.model('User', userSchema);
const MoodEntry = mongoose.model('MoodEntry', moodEntrySchema);
const Appointment = mongoose.model('Appointment', appointmentSchema);
const ForumPost = mongoose.model('ForumPost', forumPostSchema);
const ForumReply = mongoose.model('ForumReply', forumReplySchema);
const ForumPostLike = mongoose.model('ForumPostLike', forumPostLikeSchema);
const ForumReplyLike = mongoose.model('ForumReplyLike', forumReplyLikeSchema);
const SelfTestResult = mongoose.model('SelfTestResult', selfTestResultSchema);
const Resource = mongoose.model('Resource', resourceSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Auth Middleware
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Routes

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, userType, college, studentId } = req.body;
    // Basic validation to avoid generic 500s
    if (!name || !email || !password || !userType) {
      return res.status(400).json({
        message: 'Missing required fields',
        required: ['name', 'email', 'password', 'userType']
      });
    }
    if (!['student', 'counsellor', 'admin'].includes(String(userType))) {
      return res.status(400).json({ message: 'Invalid userType' });
    }

    // Light diagnostics (do not log password)
    if (process.env.NODE_ENV !== 'production') {
      console.log('Register attempt:', {
        email,
        userType,
        hasCollege: Boolean(college),
        hasStudentId: Boolean(studentId)
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      userType,
      college,
      studentId
    });

    await user.save();

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, userType: user.userType },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType
      }
    });
  } catch (error) {
    console.error('Register error:', error?.message);
    // Surface duplicate key error clearly
    if (error?.code === 11000) {
      return res.status(400).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    // Find user
    const user = await User.findOne({ email, userType });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, userType: user.userType },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      userType: req.user.userType
    }
  });
});

// Public Counsellors listing (minimal fields, active only)
app.get('/api/counsellors', async (req, res) => {
  try {
    const { scope, college } = req.query;
    // Treat users without isActive field as active. If isActive exists and is false, exclude.
    const activeFilter = { $or: [{ isActive: { $exists: false } }, { isActive: true }] };
    let query = { userType: 'counsellor', ...activeFilter };

    // Helper to escape regex special chars
    const escapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (college && typeof college === 'string') {
      const rx = new RegExp(`^${escapeRegExp(college.trim())}$`, 'i');
      if (scope === 'college') {
        // Same-college (case-insensitive exact match)
        query = { ...query, college: rx };
      } else if (scope === 'others') {
        // Different colleges (case-insensitive not match) or no college
        query = { ...query, $or: [ { college: { $not: rx } }, { college: { $exists: false } } ] };
      }
    }

    const counsellors = await User.find(query)
      .select('_id name email college createdAt specialization yearsOfExperience rating about');
    res.json({ count: counsellors.length, counsellors });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Mood Tracker Routes
app.post('/api/mood', authenticateToken, async (req, res) => {
  try {
    const { mood, value, note, activities } = req.body;

    const moodEntry = new MoodEntry({
      userId: req.user._id,
      mood,
      value,
      note,
      activities
    });

    await moodEntry.save();
    res.status(201).json({ message: 'Mood recorded successfully', moodEntry });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/mood', authenticateToken, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    const days = period === 'week' ? 7 : period === 'month' ? 30 : 365;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const moodEntries = await MoodEntry.find({
      userId: req.user._id,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    res.json({ moodEntries });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Appointment Routes
app.post('/api/appointments', authenticateToken, async (req, res) => {
  try {
    const { counsellorId, date, time, type, reason, urgency } = req.body;

    const appointment = new Appointment({
      studentId: req.user._id,
      counsellorId,
      date: new Date(date),
      time,
      type,
      reason,
      urgency
    });

    await appointment.save();
    res.status(201).json({ message: 'Appointment booked successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/appointments', authenticateToken, async (req, res) => {
  try {
    const appointments = await Appointment.find({
      [req.user.userType === 'student' ? 'studentId' : 'counsellorId']: req.user._id
    })
    .populate(req.user.userType === 'student' ? 'counsellorId' : 'studentId', 'name email')
    .sort({ date: 1 });

    res.json({ appointments });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Counsellor-specific: list all appointments for a counsellor
app.get('/api/counsellor/:id/appointments', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (String(req.user._id) !== String(id) && req.user.userType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const list = await Appointment.find({ counsellorId: id }).sort({ date: -1, createdAt: -1 });
    return res.json({ count: list.length, appointments: list });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Counsellor-specific: mark appointment completed
app.patch('/api/appointments/:id/complete', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const appt = await Appointment.findById(id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    if (appt.counsellorId && String(appt.counsellorId) !== String(req.user._id) && req.user.userType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    appt.status = 'completed';
    await appt.save();
    return res.json({ appointment: appt });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Forum Routes
app.get('/api/forum/posts', async (req, res) => {
  try {
    const { category = 'all', page = 1, limit = 10 } = req.query;
    const query = category === 'all' ? {} : { category };

    const rawPosts = await ForumPost.find(query)
      .populate('authorId', 'name')
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Recompute replies count from ForumReply collection to reflect any DB-side deletions
    const posts = await Promise.all(
      rawPosts.map(async (p) => {
        const repliesCount = await ForumReply.countDocuments({ postId: p._id, status: 'active' });
        const likesCount = await ForumPostLike.countDocuments({ postId: p._id });
        return {
          ...p.toObject(),
          replies: repliesCount,
          likes: likesCount
        };
      })
    );

    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.post('/api/forum/posts', authenticateToken, async (req, res) => {
  try {
    const { title, content, category, isAnonymous, tags } = req.body;

    const post = new ForumPost({
      authorId: req.user._id,
      title,
      content,
      category,
      isAnonymous,
      tags
    });

    await post.save();
    res.status(201).json({ message: 'Post created successfully', post });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Forum: Get replies for a post
app.get('/api/forum/posts/:id/replies', async (req, res) => {
  try {
    const { id } = req.params;
    const replies = await ForumReply.find({ postId: id, status: 'active' })
      .populate('authorId', 'name')
      .sort({ createdAt: 1 });
    // Normalize to dictionary-like format requested by client
    const mapped = replies.map(r => ({
      _id: r._id,
      postId: r.postId,
      author: r.isAnonymous ? 'Anonymous' : (r.authorId && r.authorId.name) || 'User',
      content: r.content,
      likes: [],
      replies: [],
      isAnonymous: r.isAnonymous,
      createdAt: r.createdAt
    }));
    return res.json({ replies: mapped });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Forum: Create a reply for a post
app.post('/api/forum/posts/:id/replies', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { content, isAnonymous = false } = req.body || {};
    if (!content || !String(content).trim()) {
      return res.status(400).json({ message: 'Content is required' });
    }
    // Ensure post exists
    const post = await ForumPost.findById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const reply = new ForumReply({
      postId: id,
      authorId: req.user._id,
      content: String(content).trim(),
      isAnonymous: Boolean(isAnonymous)
    });
    await reply.save();

    // increment replies count on post
    post.replies = (post.replies || 0) + 1;
    await post.save();

    const payload = {
      _id: reply._id,
      postId: reply.postId,
      author: reply.isAnonymous ? 'Anonymous' : req.user.name,
      content: reply.content,
      likes: [],
      replies: [],
      isAnonymous: reply.isAnonymous,
      createdAt: reply.createdAt
    };
    return res.status(201).json({ message: 'Reply created', reply: payload });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Forum: Like a post (idempotent per user)
app.post('/api/forum/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const post = await ForumPost.findById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    try {
      await ForumPostLike.create({ postId: id, userId: req.user._id });
    } catch (e) {
      // duplicate like -> ignore to keep idempotent
      if (e.code !== 11000) throw e;
      return res.status(200).json({ message: 'Already liked' });
    }
    const likes = await ForumPostLike.countDocuments({ postId: id });
    return res.json({ message: 'Post liked', likes });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Forum: Like a reply (idempotent per user)
app.post('/api/forum/replies/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const reply = await ForumReply.findById(id);
    if (!reply) return res.status(404).json({ message: 'Reply not found' });
    try {
      await ForumReplyLike.create({ replyId: id, userId: req.user._id });
    } catch (e) {
      if (e.code !== 11000) throw e;
      return res.status(200).json({ message: 'Already liked' });
    }
    const likes = await ForumReplyLike.countDocuments({ replyId: id });
    return res.json({ message: 'Reply liked', likes });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Forum: Get post IDs liked by current user (to color hearts on load)
app.get('/api/forum/likes/me', authenticateToken, async (req, res) => {
  try {
    const likes = await ForumPostLike.find({ userId: req.user._id }).select('postId');
    const postIds = likes.map(l => String(l.postId));
    return res.json({ postIds });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Forum: Get reply IDs liked by current user (optionally filter by postId)
app.get('/api/forum/replies/likes/me', authenticateToken, async (req, res) => {
  try {
    const { postId } = req.query;
    let filter = { userId: req.user._id };
    if (postId) {
      // find replies under this post, then restrict likes to those reply IDs
      const replies = await ForumReply.find({ postId, status: 'active' }).select('_id');
      const replyIds = replies.map(r => r._id);
      filter = { ...filter, replyId: { $in: replyIds } };
    }
    const likes = await ForumReplyLike.find(filter).select('replyId');
    const replyIds = likes.map(l => String(l.replyId));
    return res.json({ replyIds });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Self Test Routes
app.post('/api/self-test', authenticateToken, async (req, res) => {
  try {
    const { testType, answers, totalScore, severity, recommendations } = req.body;

    const testResult = new SelfTestResult({
      userId: req.user._id,
      testType,
      answers,
      totalScore,
      severity,
      recommendations
    });

    await testResult.save();
    res.status(201).json({ message: 'Test result saved successfully', testResult });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Resource Routes
// ======================= ROUTES =======================

// Resource Routes
app.get('/api/resources', async (req, res) => {
  try {
    const { category = 'all', language = 'all', search = '' } = req.query;
    const query = { isActive: true };

    if (category !== 'all') query.category = category;
    if (language !== 'all') query.language = language;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Fetch resources
    const resources = await Resource.find(query).sort({ createdAt: -1 });

    // 👇 Add "watch" alias pointing to url so frontend can use it
    const updatedResources = resources.map(r => ({
      ...r.toObject(),
      watch: r.url
    }));

    res.json({ resources: updatedResources });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// (removed duplicate health check and duplicate app.listen block)

// Admin Routes
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalAppointments = await Appointment.countDocuments();
    const totalPosts = await ForumPost.countDocuments();
    const totalMoodEntries = await MoodEntry.countDocuments();

    res.json({
      totalUsers,
      activeUsers,
      totalAppointments,
      totalPosts,
      totalMoodEntries
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Gemini Chat Proxy Route
// Securely forwards chat requests to Google Gemini using server-side API key
app.post('/api/ai/chat', async (req, res) => {
  try {
    const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!geminiApiKey) {
      return res.status(500).json({ message: 'GEMINI_API_KEY (or GOOGLE_API_KEY) is not configured on server' });
    }

    const { message, history } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ message: 'Missing required field: message' });
    }

    const systemPrompt =
      "You are a warm, friendly, and supportive mental health companion for college students. " +
      "Respond like a caring friend who genuinely wants to help. Be conversational, empathetic, and understanding. " +
      "Use natural, human-like language with occasional emojis - avoid being overly clinical or robotic. " +
      "When students say 'hi', 'hello', or casual greetings, respond warmly with variations like 'Hey there!', 'Hi!', 'Hello!', and ask how they're doing. " +
      "Show personality - be encouraging, use casual language, and make them feel comfortable. " +
      "For mental health concerns, provide gentle guidance and encourage professional help when needed. " +
      "If someone expresses thoughts of self-harm, immediately encourage them to contact emergency services or crisis hotlines. " +
      "Keep responses conversational, supportive, and easy to understand. Show genuine care and interest in their wellbeing. " +
      "Use contractions (I'm, you're, it's) and casual expressions to sound more human and approachable.";

    const historyContents = Array.isArray(history)
      ? history.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.content || '') }]
        }))
      : [];

    const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

    const body = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [
        ...historyContents,
        { role: 'user', parts: [{ text: message }] }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 600
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      // Normalize 429 quota errors to a friendly payload
      if (response.status === 429) {
        // Try to extract retry delay from response JSON
        let retryAfterSeconds = 60;
        try {
          const parsed = JSON.parse(text);
          const retryInfo = parsed?.error?.details?.find(d => d['@type']?.includes('RetryInfo'));
          if (retryInfo?.retryDelay) {
            const m = String(retryInfo.retryDelay).match(/(\d+)/);
            if (m) retryAfterSeconds = parseInt(m[1], 10);
          }
        } catch (_) {}
        res.set('Retry-After', String(retryAfterSeconds));
        return res.status(429).json({
          message: 'Gemini quota exceeded. Please wait and try again.',
          retryAfterSeconds,
          raw: text
        });
      }
      return res.status(response.status).json({ message: 'Gemini request failed', details: text });
    }

    const data = await response.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return res.json({ content });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});


// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

module.exports = app;