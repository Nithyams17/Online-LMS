import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPass] = useState('');
  const navigate = useNavigate();

  // Prevent showing login page if user already logged in
  useEffect(() => {
    const user = localStorage.getItem('User');
    if (user) {
      navigate('/CourseList');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:3001/userlogin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        // ✅ Save userId and username from backend response
        localStorage.setItem(
          'User',
          JSON.stringify({ userId: data.userId, username: data.username })
        );

        alert(data.message);
        navigate('/CourseList');
      } else {
        alert(data.error || data.message || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      alert('Something went wrong');
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>User Login</h2>
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPass(e.target.value)}
        />
        <button type="submit">Login</button>
        <p className="register-link">
          Don't have an account?{' '}
          <span
            onClick={() => navigate('/register')}
            style={{ cursor: 'pointer', color: 'blue' }}
          >
            Register here
          </span>
        </p>
      </form>
    </div>
  );
}

export default Login;
