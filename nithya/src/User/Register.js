import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import './Register.css';


function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPass] = useState('');
  const navigate = useNavigate();



  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:3001/register', {
        method:'POST',
        headers:{'Content-Type': 'application/json'},
        body: JSON.stringify({username,email,password})
      });

      const data = await res.json();

      if (res.ok) {
        alert(data.message);
         navigate('/Login');
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Something went wrong');
    }
  };

  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input 
          type="text" 
          placeholder="Username" 
          required
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
        />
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
        <button type="submit">Register</button>
      </form>
    </div>
  )
}

export default Register;
