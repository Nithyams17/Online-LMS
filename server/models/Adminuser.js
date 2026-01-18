

const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({ 
  email: { type: String, required: true, unique: true },
  password: { type: String, required: false }
}, { collection: 'adminuser' });

module.exports = mongoose.model('Adminuser', UserSchema);

