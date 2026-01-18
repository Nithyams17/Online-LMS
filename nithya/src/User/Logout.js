import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Logout() {
  const [email, setEmail] = useState('');  // <-- use email here
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogout = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:3001/userlogin', { // or adminlogin if admin logout
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),  // send email & password
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.clear();
        alert('Logged out successfully.');
        navigate('/login');
      } else {
        setError(data.error || data.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('Something went wrong.');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '50px auto', padding: 20, border: '1px solid #ccc' }}>
      <h2>Confirm Logout</h2>
      <p>Please enter your email and password to logout.</p>
      <form onSubmit={handleLogout}>
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={{ width: '100%', padding: '8px', margin: '8px 0' }}
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ width: '100%', padding: '8px', margin: '8px 0' }}
        />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#0077cc', color: '#fff', border: 'none' }}>
          Confirm Logout
        </button>
      </form>
    </div>
  );
}

export default Logout;
