import React from 'react';
import { Link } from 'react-router-dom';
import './UserHeader.css';  // assuming you have a CSS file, adjust if needed

function UserHeader() {
  return (
    <header>
      <h1>ONLINE LEARNING MANAGEMENT SYSTEM</h1>
      <h2>-------Best Platform</h2>
      <nav>
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/courses">Courses</Link></li>
          <li><Link to="/register">Register</Link></li>
          <li><Link to="/view">View Application</Link></li>
          <li><Link to="/login">Login</Link></li>
        </ul>
      </nav>
    </header>
  );
}

export default UserHeader;
