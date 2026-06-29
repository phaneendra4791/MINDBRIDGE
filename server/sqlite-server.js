const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// SQLite Database Setup
const db = new sqlite3.Database('./mindbridge.db');

// Create tables
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    userType TEXT NOT NULL CHECK(userType IN ('student', 'counsellor', 'admin')),
    college TEXT,
    studentId TEXT,
    isActive BOOLEAN DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    lastLogin DATETIME
  )`);

  // Mood entries table
  db.run(`CREATE TABLE IF NOT EXISTS mood_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    mood TEXT NOT NULL,
    value INTEGER NOT NULL,
    note TEXT,
    activities TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users (id)
  )`);

  // Appointments table
  db.run(`CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    studentId INTEGER NOT NULL,
    counsellorId INTEGER,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    status TEXT DEFAULT 'scheduled',
    notes TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (studentId) REFERENCES users (id),
    FOREIGN KEY (counsellorId) REFERENCES users (id)
  )`);

  // Forum posts table
  db.run(`CREATE TABLE IF NOT EXISTS forum_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    isAnonymous BOOLEAN DEFAULT 0,
    likes INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users (id)
  )`);

  // Forum replies table
  db.run(`CREATE TABLE IF NOT EXISTS forum_replies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER NOT NULL,
    userId INTEGER NOT NULL,
    content TEXT NOT NULL,
    isAnonymous BOOLEAN DEFAULT 0,
    likes INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (postId) REFERENCES forum_posts (id),
    FOREIGN KEY (userId) REFERENCES users (id)
  )`);

  // Self test results table
  db.run(`CREATE TABLE IF NOT EXISTS self_test_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    testType TEXT NOT NULL,
    answers TEXT NOT NULL,
    totalScore INTEGER NOT NULL,
    severity TEXT NOT NULL,
    recommendations TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users (id)
  )`);

  // Resources table
  db.run(`CREATE TABLE IF NOT EXISTS resources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('video', 'audio', 'article', 'exercise')),
    language TEXT NOT NULL,
    category TEXT NOT NULL,
    url TEXT NOT NULL,
    thumbnail TEXT,
    duration TEXT,
    rating REAL DEFAULT 0,
    views INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    tags TEXT,
    isPremium BOOLEAN DEFAULT 0,
    isActive BOOLEAN DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Routes

// Health check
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

    // Map history into a simple text transcript
    const historyText = Array.isArray(history)
      ? history
          .map((m) => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${String(m.content || '')}`)
          .join('\n')
      : '';
    const prompt = `${systemPrompt}\n\n${historyText ? historyText + '\n' : ''}User: ${message}\nAssistant:`;

    // Use fetch with a fallback to node-fetch for environments without global fetch
    const fetchFn = (typeof fetch === 'function')
      ? fetch
      : (...args) => import('node-fetch').then(({ default: f }) => f(...args));

    const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

    const body = {
      contents: [
        { role: 'user', parts: [{ text: prompt }] }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 600
      }
    };

    const response = await fetchFn(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return res.status(502).json({ message: 'Gemini request failed', details: text });
    }

    const data = await response.json();
    const content = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text) || '';
    return res.json({ content });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, userType, college, studentId } = req.body;

    // Check if user already exists
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, existingUser) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      try {
        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create user
        db.run(
          'INSERT INTO users (name, email, password, userType, college, studentId) VALUES (?, ?, ?, ?, ?, ?)',
          [name, email, hashedPassword, userType, college, studentId],
          function(err) {
            if (err) {
              return res.status(500).json({ message: 'Failed to create user' });
            }

            // Generate JWT
            const token = jwt.sign(
              { userId: this.lastID, userType: userType },
              JWT_SECRET,
              { expiresIn: '7d' }
            );

            res.status(201).json({
              message: 'User created successfully',
              token,
              user: {
                id: this.lastID,
                name: name,
                email: email,
                userType: userType,
                college: college,
                studentId: studentId
              }
            });
          }
        );
      } catch (hashError) {
        res.status(500).json({ message: 'Password hashing failed' });
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    db.get('SELECT * FROM users WHERE email = ? AND userType = ?', [email, userType], async (err, user) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }

      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      try {
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
          return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Update last login
        db.run('UPDATE users SET lastLogin = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

        // Generate JWT
        const token = jwt.sign(
          { userId: user.id, userType: user.userType },
          JWT_SECRET,
          { expiresIn: '7d' }
        );

        res.json({
          message: 'Login successful',
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            userType: user.userType,
            college: user.college,
            studentId: user.studentId
          }
        });
      } catch (compareError) {
        res.status(500).json({ message: 'Password comparison failed' });
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  db.get('SELECT * FROM users WHERE id = ?', [req.user.userId], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        college: user.college,
        studentId: user.studentId
      }
    });
  });
});

// Mood tracking routes
app.post('/api/mood', authenticateToken, (req, res) => {
  const { mood, value, note, activities } = req.body;
  
  db.run(
    'INSERT INTO mood_entries (userId, mood, value, note, activities) VALUES (?, ?, ?, ?, ?)',
    [req.user.userId, mood, value, note, JSON.stringify(activities)],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Failed to save mood entry' });
      }
      res.json({ message: 'Mood entry saved successfully', id: this.lastID });
    }
  );
});

app.get('/api/mood', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM mood_entries WHERE userId = ? ORDER BY createdAt DESC',
    [req.user.userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to fetch mood entries' });
      }
      res.json(rows);
    }
  );
});

// Appointments routes
app.post('/api/appointments', authenticateToken, (req, res) => {
  const { counsellorId, date, time, notes } = req.body;
  
  db.run(
    'INSERT INTO appointments (studentId, counsellorId, date, time, notes) VALUES (?, ?, ?, ?, ?)',
    [req.user.userId, counsellorId, date, time, notes],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Failed to create appointment' });
      }
      res.json({ message: 'Appointment created successfully', id: this.lastID });
    }
  );
});

app.get('/api/appointments', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM appointments WHERE studentId = ? ORDER BY date DESC',
    [req.user.userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to fetch appointments' });
      }
      res.json(rows);
    }
  );
});

// Forum routes
app.post('/api/forum/posts', authenticateToken, (req, res) => {
  const { title, content, category, isAnonymous } = req.body;
  
  db.run(
    'INSERT INTO forum_posts (userId, title, content, category, isAnonymous) VALUES (?, ?, ?, ?, ?)',
    [req.user.userId, title, content, category, isAnonymous ? 1 : 0],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Failed to create post' });
      }
      res.json({ message: 'Post created successfully', id: this.lastID });
    }
  );
});

app.get('/api/forum/posts', (req, res) => {
  db.all(
    'SELECT fp.*, u.name as authorName FROM forum_posts fp JOIN users u ON fp.userId = u.id ORDER BY fp.createdAt DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to fetch posts' });
      }
      res.json(rows);
    }
  );
});

// Self test routes
app.post('/api/self-test', authenticateToken, (req, res) => {
  const { testType, answers, totalScore, severity, recommendations } = req.body;
  
  db.run(
    'INSERT INTO self_test_results (userId, testType, answers, totalScore, severity, recommendations) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user.userId, testType, JSON.stringify(answers), totalScore, severity, JSON.stringify(recommendations)],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Failed to save test result' });
      }
      res.json({ message: 'Test result saved successfully', id: this.lastID });
    }
  );
});

// Resources routes
app.get('/api/resources', (req, res) => {
  db.all(
    'SELECT * FROM resources WHERE isActive = 1 ORDER BY createdAt DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to fetch resources' });
      }
      res.json(rows);
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`SQLite Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});
