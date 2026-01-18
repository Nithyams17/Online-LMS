const mongoose = require('mongoose');

const UpdatedcoursesSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  duration: { type: String, required: true },
  price: { type: Number, required: false },
  videos: [{ type: String, required: true }],  // Array of video file paths
  pdfs: [{ type: String }]                      // Array of pdf file paths (optional)
}, {
  timestamps: true // ✅ This adds createdAt and updatedAt fields
});

module.exports = mongoose.model('Updatedcourses', UpdatedcoursesSchema);
