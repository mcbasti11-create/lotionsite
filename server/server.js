import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

// Import models
import User from './models/User.js';
import Class from './models/Class.js';
import Subject from './models/Subject.js';
import Page from './models/Page.js';
import Task from './models/Task.js';
import Settings from './models/Settings.js';
import Template from './models/Template.js';

// Import middleware
import { authenticate } from './middleware/auth.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://77.90.15.134:3000"],
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204
}));

// Handle Preflight (OPTIONS) requests globally
app.options("*", cors());

app.use(express.json({ limit: "50mb" }));


// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ============================================
// AUTH ROUTES
// ============================================

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create new user
    const user = new User({
      email,
      password,
      firstName,
      lastName
    });

    await user.save();

    // Create default settings
    await Settings.create({
      userId: user._id,
      theme: 'dark',
      accentColor: '#3b82f6',
      fontFamily: 'inter',
      fontSize: 'medium'
    });

    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: '30d'
    });

    res.status(201).json({
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error during signup' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: '30d'
    });

    res.json({
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// ============================================
// DATA ROUTES (Protected)
// ============================================

// Get all user data
app.get('/api/data', authenticate, async (req, res) => {
  try {
    const [classes, subjects, pages, tasks, settings, templates] = await Promise.all([
      Class.find(),
      Subject.find(),
      Page.find({ inTrash: false }),
      Task.find(),
      Settings.findOne({ userId: req.user._id }),
      Template.find({ userId: req.user._id })
    ]);

    res.json({
      user: req.user.toJSON(),
      settings: settings || {
        theme: 'dark',
        accentColor: '#3b82f6',
        fontFamily: 'inter',
        fontSize: 'medium'
      },
      classes: classes.map(c => ({
        id: c._id.toString(),
        name: c.name,
        color: c.color,
        teacher: c.teacher
      })),
      subjects: subjects.map(s => ({
        id: s._id.toString(),
        classId: s.classId,
        name: s.name
      })),
      pages: pages.map(p => ({
        id: p._id.toString(),
        subjectId: p.subjectId,
        title: p.title,
        content: p.content,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
        coverImage: p.coverImage,
        pinned: p.pinned,
        comments: p.comments || [],
        activeUsers: p.activeUsers || []
      })),
      tasks: tasks.map(t => ({
        id: t._id.toString(),
        title: t.title,
        dueISO: t.dueISO,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
        completedAt: t.completedAt?.toISOString()
      })),
      templates: templates.map(t => ({
        id: t._id.toString(),
        name: t.name,
        content: t.content
      }))
    });
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});

// Get all users
app.get('/api/users', authenticate, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get all online users
app.get('/api/users/online', authenticate, async (req, res) => {
  try {
    const onlineUsers = await User.find({ isOnline: true }).select('-password');
    res.json(onlineUsers);
  } catch (error) {
    console.error('Error fetching online users:', error);
    res.status(500).json({ error: 'Failed to fetch online users' });
  }
});

// Classes
app.post('/api/classes', authenticate, async (req, res) => {
  try {
    const { name, color } = req.body;
    const newClass = new Class({
      name,
      color,
      createdBy: req.user._id
    });
    await newClass.save();

    const classData = {
      id: newClass._id.toString(),
      name: newClass.name,
      color: newClass.color,
      teacher: newClass.teacher
    };

    // Broadcast to all clients
    io.emit('class:created', classData);

    res.status(201).json(classData);
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ error: 'Failed to create class' });
  }
});

// Subjects
app.post('/api/subjects', authenticate, async (req, res) => {
  try {
    const { classId, name } = req.body;
    const subject = new Subject({
      classId,
      name,
      createdBy: req.user._id
    });
    await subject.save();

    const subjectData = {
      id: subject._id.toString(),
      classId: subject.classId,
      name: subject.name
    };

    io.emit('subject:created', subjectData);

    res.status(201).json(subjectData);
  } catch (error) {
    console.error('Error creating subject:', error);
    res.status(500).json({ error: 'Failed to create subject' });
  }
});

// Pages
app.post('/api/pages', authenticate, async (req, res) => {
  try {
    const { subjectId, title, content } = req.body;
    const page = new Page({
      subjectId,
      title,
      content: content || '',
      createdBy: req.user._id
    });
    await page.save();

    const pageData = {
      id: page._id.toString(),
      subjectId: page.subjectId,
      title: page.title,
      content: page.content,
      createdAt: page.createdAt.toISOString(),
      updatedAt: page.updatedAt.toISOString(),
      coverImage: page.coverImage,
      pinned: page.pinned,
      comments: [],
      activeUsers: []
    };

    io.emit('page:created', pageData);

    res.status(201).json(pageData);
  } catch (error) {
    console.error('Error creating page:', error);
    res.status(500).json({ error: 'Failed to create page' });
  }
});

app.patch('/api/pages/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const page = await Page.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true }
    );

    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }

    const pageData = {
      id: page._id.toString(),
      subjectId: page.subjectId,
      title: page.title,
      content: page.content,
      createdAt: page.createdAt.toISOString(),
      updatedAt: page.updatedAt.toISOString(),
      coverImage: page.coverImage,
      pinned: page.pinned,
      comments: page.comments || [],
      activeUsers: page.activeUsers || []
    };

    // Broadcast update to all clients except sender
    io.emit('page:updated', pageData);

    res.json(pageData);
  } catch (error) {
    console.error('Error updating page:', error);
    res.status(500).json({ error: 'Failed to update page' });
  }
});

app.delete('/api/pages/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const page = await Page.findByIdAndUpdate(
      id,
      { inTrash: true, deletedAt: new Date() },
      { new: true }
    );

    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }

    io.emit('page:deleted', { id: page._id.toString() });

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting page:', error);
    res.status(500).json({ error: 'Failed to delete page' });
  }
});

// Tasks
app.post('/api/tasks', authenticate, async (req, res) => {
  try {
    const { title, dueISO } = req.body;
    const task = new Task({
      title,
      dueISO,
      status: 'todo',
      createdBy: req.user._id
    });
    await task.save();

    const taskData = {
      id: task._id.toString(),
      title: task.title,
      dueISO: task.dueISO,
      status: task.status,
      createdAt: task.createdAt.toISOString()
    };

    io.emit('task:created', taskData);

    res.status(201).json(taskData);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.patch('/api/tasks/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const task = await Task.findByIdAndUpdate(id, updates, { new: true });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const taskData = {
      id: task._id.toString(),
      title: task.title,
      dueISO: task.dueISO,
      status: task.status,
      createdAt: task.createdAt.toISOString(),
      completedAt: task.completedAt?.toISOString()
    };

    io.emit('task:updated', taskData);

    res.json(taskData);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Settings
app.patch('/api/settings', authenticate, async (req, res) => {
  try {
    const updates = req.body;
    let settings = await Settings.findOne({ userId: req.user._id });

    if (!settings) {
      settings = new Settings({ userId: req.user._id, ...updates });
    } else {
      Object.assign(settings, updates);
    }

    await settings.save();
    res.json(settings);
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Templates
app.post('/api/templates', authenticate, async (req, res) => {
  try {
    const { name, content } = req.body;
    const template = new Template({
      name,
      content,
      userId: req.user._id
    });
    await template.save();

    res.status(201).json({
      id: template._id.toString(),
      name: template.name,
      content: template.content
    });
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

// ============================================
// WEBSOCKET HANDLERS
// ============================================

const userSockets = new Map(); // userId -> socketId

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return next(new Error('Authentication error'));
    }

    socket.userId = user._id.toString();
    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', async (socket) => {
  console.log(`✅ User connected: ${socket.user.email}`);

  // Set user as online
  await User.findByIdAndUpdate(socket.userId, {
    isOnline: true,
    lastSeen: new Date()
  });

  userSockets.set(socket.userId, socket.id);

  // Broadcast online users
  const onlineUsers = await User.find({ isOnline: true }).select('-password');
  io.emit('users:online', onlineUsers);

  // Join page room
  socket.on('page:join', async (pageId) => {
    socket.join(`page:${pageId}`);
    
    // Add user to active users list
    await Page.findByIdAndUpdate(pageId, {
      $addToSet: {
        activeUsers: {
          userId: socket.userId,
          email: socket.user.email,
          firstName: socket.user.firstName,
          lastName: socket.user.lastName
        }
      }
    });

    const page = await Page.findById(pageId);
    if (page) {
      io.to(`page:${pageId}`).emit('page:users', page.activeUsers);
    }
  });

  // Leave page room
  socket.on('page:leave', async (pageId) => {
    socket.leave(`page:${pageId}`);
    
    // Remove user from active users list
    await Page.findByIdAndUpdate(pageId, {
      $pull: { activeUsers: { userId: socket.userId } }
    });

    const page = await Page.findById(pageId);
    if (page) {
      io.to(`page:${pageId}`).emit('page:users', page.activeUsers);
    }
  });

  // Real-time content updates
  socket.on('page:content', async ({ pageId, content, cursorPosition }) => {
    // Update page content
    await Page.findByIdAndUpdate(pageId, {
      content,
      updatedAt: new Date()
    });

    // Broadcast to others in the same page
    socket.to(`page:${pageId}`).emit('page:content:update', {
      pageId,
      content,
      userId: socket.userId,
      user: {
        email: socket.user.email,
        firstName: socket.user.firstName,
        lastName: socket.user.lastName
      }
    });
  });

  // Cursor position updates
  socket.on('cursor:move', async ({ pageId, position }) => {
    socket.to(`page:${pageId}`).emit('cursor:update', {
      userId: socket.userId,
      user: {
        email: socket.user.email,
        firstName: socket.user.firstName,
        lastName: socket.user.lastName
      },
      position
    });
  });

  // Handle disconnect
  socket.on('disconnect', async () => {
    console.log(`❌ User disconnected: ${socket.user.email}`);

    // Set user as offline
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: false,
      lastSeen: new Date()
    });

    // Remove from all pages
    await Page.updateMany(
      { 'activeUsers.userId': socket.userId },
      { $pull: { activeUsers: { userId: socket.userId } } }
    );

    userSockets.delete(socket.userId);

    // Broadcast updated online users
    const onlineUsers = await User.find({ isOnline: true }).select('-password');
    io.emit('users:online', onlineUsers);
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});