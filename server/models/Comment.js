const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  name: String,
  rating: Number,
  
  // Only storing the course name (no ObjectId reference)
  courseName: String,

  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },  // still linked to user
  text: String,
  date: Date,
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
