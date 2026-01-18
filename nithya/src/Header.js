import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';

function Header() {
  const navigate = useNavigate();

  const isUserLoggedIn = localStorage.getItem('User');
  const isAdminLoggedIn = localStorage.getItem('adminuser');

  const handleUserLogout = () => {
    localStorage.removeItem('User');
    navigate('/login');
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminuser');
    navigate('/adminlogin');
  };

  return (
    <header>
      <h1>ONLINE LEARNING MANAGEMENT SYSTEM</h1>
      <h2>-------Best Platform</h2>
      <nav>
        <ul className="nav-links">
          <li><Link to="/">Home</Link></li>

          {/* Signup only if no one is logged in */}
          {!isUserLoggedIn && !isAdminLoggedIn && (
            <li><Link to="/Register">Signup</Link></li>
          )}

          {/* Logout buttons */}
          {isUserLoggedIn && (
            <li>
              <button
                onClick={handleUserLogout}
                style={{ background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}
              >
                Logout (User)
              </button>
            </li>
          )}

          {isAdminLoggedIn && (
            <li>
              <button
                onClick={handleAdminLogout}
                style={{ background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}
              >
                Logout (Admin)
              </button>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default Header;
