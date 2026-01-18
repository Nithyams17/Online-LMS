require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');

// Models (make sure these files exist and are correctly implemented)
const User = require('./models/User');
const AdminUser = require('./models/Adminuser');
const Course = require('./models/Updatedcourses');
const PurchasedCourse = require('./models/PurchasedCourse');
const Comment = require('./models/Comment');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/workspace')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Multer File Upload Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
});
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedVideos = /mp4|mkv|mov|avi/;
    const allowedPdf = /\.pdf$/;
    if (allowedVideos.test(ext) && file.mimetype.startsWith('video/')) cb(null, true);
    else if (allowedPdf.test(ext) && file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only video and PDF files are allowed'));
  },
}).fields([
  { name: 'videos', maxCount: 10 },
  { name: 'pdfs', maxCount: 10 },
]);

// OTP Store (In-memory)
const otpStore = {}; // { email: { otp, expiresAt } }

// Nodemailer Transport
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Routes

// --- Admin OTP Login ---
app.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const admin = await AdminUser.findOne({ email: email.toLowerCase().trim() });
  if (!admin) return res.status(404).json({ error: 'Admin not found' });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Admin OTP Login Code',
      text: `Your OTP is: ${otp}. It is valid for 5 minutes.`,
    });
    res.json({ message: 'OTP sent to email' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

app.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

  const record = otpStore[email];
  if (!record) return res.status(400).json({ error: 'No OTP found for this email' });
  if (Date.now() > record.expiresAt) return res.status(401).json({ error: 'OTP expired' });
  if (record.otp !== otp) return res.status(401).json({ error: 'Invalid OTP' });

  delete otpStore[email];
  const admin = await AdminUser.findOne({ email: email.toLowerCase().trim() });
  res.json({ message: 'Admin login successful', adminId: admin._id });
});

// --- Admin Test Creation (Optional) ---
app.post('/admin/create-test-admin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const exists = await AdminUser.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(400).json({ error: 'Admin already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new AdminUser({ email: email.toLowerCase().trim(), password: hashedPassword });
    await newAdmin.save();
    res.json({ message: 'Test admin created successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create admin' });
  }
});

// --- User Register ---
app.post('/register', async (req, res) => {
  try {
    let { username, email, password } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ error: 'All fields are required' });

    email = email.trim().toLowerCase();
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser)
      return res.status(400).json({ error: 'Username or Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    // ✅ Send email after successful registration
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Registration Successful',
        text: `Hello ${username},\n\nYour registration was successful! You can now log in to your account.\n\nThanks,\nOnline Course Management System`,
      });
    } catch (mailErr) {
      console.error('Failed to send registration email:', mailErr.message);
      // Not returning error so user registration is still considered successful
    }

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// --- User Login ---
app.post('/userlogin', async (req, res) => {
  try {
    let { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
    email = email.trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ message: 'User login successful', userId: user._id, username: user.username });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Course CRUD ---
// Create Course with videos and pdfs upload
app.post('/courses', (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    try {
      const { title, description, duration, price } = req.body;
      if (!title) return res.status(400).json({ error: 'Title is required' });

      // Store only relative paths (uploads/filename)
      const videos = req.files['videos']?.map(f => `uploads/${f.filename}`) || [];
      const pdfs = req.files['pdfs']?.map(f => `uploads/${f.filename}`) || [];

      const course = new Course({ title, description, duration, price, videos, pdfs });
      await course.save();
      res.status(201).json(course);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
});

// Update course
app.put('/courses/:id', (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    try {
      let { title, description, duration, price, keepVideos, keepPdfs } = req.body;
      keepVideos = keepVideos ? JSON.parse(keepVideos) : [];
      keepPdfs = keepPdfs ? JSON.parse(keepPdfs) : [];
      const course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ error: 'Course not found' });

      // Delete removed files from disk (use absolute paths)
      course.videos.filter(v => !keepVideos.includes(v)).forEach(f => {
        fs.unlink(path.join(__dirname, f), () => {});
      });
      course.pdfs.filter(p => !keepPdfs.includes(p)).forEach(f => {
        fs.unlink(path.join(__dirname, f), () => {});
      });

      const newVideos = req.files['videos']?.map(f => `uploads/${f.filename}`) || [];
      const newPdfs = req.files['pdfs']?.map(f => `uploads/${f.filename}`) || [];

      course.title = title || course.title;
      course.description = description || course.description;
      course.duration = duration || course.duration;
      course.price = price || course.price;
      course.videos = keepVideos.concat(newVideos);
      course.pdfs = keepPdfs.concat(newPdfs);
      await course.save();
      res.json(course);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
});

// Get all courses
app.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get course by ID with validation
app.get('/courses/:id', async (req, res) => {
  try {
    const courseId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ error: 'Invalid course ID' });
    }
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch course', details: err.message });
  }
});

// Delete course
app.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    // Delete all associated files with absolute path
    course.videos.forEach(file => {
      fs.unlink(path.join(__dirname, file), () => {});
    });
    course.pdfs.forEach(file => {
      fs.unlink(path.join(__dirname, file), () => {});
    });

    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Purchase Logic ---
// Buy course
app.post('/buy', async (req, res) => {
  try {
    const { userId, courseId } = req.body;
    if (!userId || !courseId) return res.status(400).json({ error: 'User ID and Course ID are required' });
    const alreadyPurchased = await PurchasedCourse.findOne({ userId, courseId });
    if (alreadyPurchased) return res.status(400).json({ error: 'Course already purchased' });
    await new PurchasedCourse({ userId, courseId }).save();
    res.status(200).json({ message: 'Payment successful. Course purchased.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get purchased courses by user
app.get('/purchases/:userId', async (req, res) => {
  try {
    const purchases = await PurchasedCourse.find({ userId: req.params.userId }).select('courseId');
    const purchasedCourseIds = purchases.map(p => p.courseId.toString());
    res.json(purchasedCourseIds);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all purchases for admin
app.get('/admin/purchases', async (req, res) => {
  try {
    const purchases = await PurchasedCourse.find()
      .populate('userId', 'username email')
      .populate('courseId', 'title price');
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Feedback/Comments ---
// Submit comment
app.post('/comments', async (req, res) => {
  try {
    const { name, rating, courseId, courseName, text, date } = req.body;
    if (!name || !rating || !courseId || !text) {
      return res.status(400).json({ error: 'Name, rating, courseId, and text are required' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    const newComment = new Comment({ name, rating, courseId, courseName, text, date });
    await newComment.save();
    res.status(201).json({ message: 'Feedback submitted' });
  } catch (err) {
    console.error('Error saving comment:', err);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

// Get comments for a course
app.get('/comments/:courseId', async (req, res) => {
  try {
    const comments = await Comment.find({ courseId: req.params.courseId })
      .populate('userId', 'username')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Get all comments for admin
app.get('/admin/comments', async (req, res) => {
  try {
    const comments = await Comment.find().sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Start server
const PORT = 3001;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
