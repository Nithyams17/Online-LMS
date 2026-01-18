import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LandPage.css';

function LandPage() {
  const navigate = useNavigate();

  const isAdminLoggedIn = localStorage.getItem('adminuser');
  const isUserLoggedIn = localStorage.getItem('User');

  useEffect(() => {
    if (isAdminLoggedIn) {
      navigate('/AdminDashboard');
    } else if (isUserLoggedIn) {
      navigate('/CourseList');
    }
  }, [navigate, isAdminLoggedIn, isUserLoggedIn]);

  return (
    <div>
      {/* Red banner above */}
      <div className="top-banner">
        <h1>WELCOME TO ONLINE MANAGEMENT SYSTEM</h1>
        {isAdminLoggedIn && (
          <h2 style={{ color: 'white', fontWeight: 'normal' }}>Admin Panel</h2>
        )}
      </div>

      {/* Background image container */}
      <div className="landing-container">
        <div className="btn-group">
          <button onClick={() => navigate('/adminlogin')}>Admin Login</button>
          <button onClick={() => navigate('/login')}>User Login</button>
        </div>
      </div>
    </div>
  );
}

export default LandPage;
