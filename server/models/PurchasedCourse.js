const mongoose = require('mongoose');

const PurchasedCourseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Updatedcourses' },
});

module.exports = mongoose.model('PurchasedCourse', PurchasedCourseSchema);
