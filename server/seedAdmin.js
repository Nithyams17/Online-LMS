const mongoose = require('mongoose');
const AdminUser = require('./models/Adminuser');
require('dotenv').config();

mongoose.connect('mongodb://127.0.0.1:27017/workspace')  // 👈 connect to workspace DB
  .then(() => {
    return AdminUser.create({
      email: 'nithyagowdaaa1723@gmail.com'  // 👈 use your admin email
      // password not needed if schema allows it to be optional
    });
  })
  .then(() => {
    console.log('Admin created in workspace DB!');
    process.exit();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit();
  });
