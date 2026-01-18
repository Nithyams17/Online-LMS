import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('adminuser');
    if (isLoggedIn) {
      navigate('/AdminDashboard'); // Redirect if already logged in
    }
  }, [navigate]);

  const sendOtp = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch('http://localhost:3001/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message);
        setStep(2);
      } else {
        setErrorMsg(data.error || 'Failed to send OTP.');
      }
    } catch (err) {
      setErrorMsg('Something went wrong.');
    }
  };

  const verifyOtp = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch('http://localhost:3001/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message);
        localStorage.setItem('adminuser', 'true');
        setTimeout(() => navigate('/AdminDashboard'), 1000);
      } else {
        setErrorMsg(data.error || 'Invalid OTP.');
      }
    } catch (err) {
      setErrorMsg('Something went wrong.');
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={e => e.preventDefault()}>
        <h2>Admin OTP Login</h2>

        {errorMsg && <p className="error-message">{errorMsg}</p>}
        {successMsg && <p className="success-message">{successMsg}</p>}

        {step === 1 && (
          <>
            <input
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <button type="button" onClick={sendOtp}>Send OTP</button>
          </>
        )}

        {step === 2 && (
          <>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={e => setOtp(e.target.value)}
              required
            />
            <button type="button" onClick={verifyOtp}>Verify OTP</button>
          </>
        )}
      </form>
    </div>
  );
}

export default LoginPage;

 