import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    const isAdminLoggedIn = localStorage.getItem('adminuser');
    if (!isAdminLoggedIn) {
      navigate('/adminlogin');
    } else {
      fetchPurchasesWithComments();
    }
  }, [navigate]);

  const fetchPurchasesWithComments = async () => {
    try {
      const res = await axios.get('http://localhost:3001/admin/purchases');
      setPurchases(res.data);
    } catch (err) {
      console.error('Failed to fetch purchases/comments:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminuser');
    navigate('/adminlogin');
  };

  return (
    <div className="dashboard-container">
      <h2>Welcome, Admin!</h2>

      <div className="button-group">
        <button onClick={() => navigate('/courses')}>➕ Add Course</button>
        <button onClick={() => navigate('/View')}>📚 View Courses</button>
        <button onClick={() => navigate('/AdminPurchases')}>🧾 View Purchases</button>
        <button onClick={() => navigate('/AdminComment')}>🧾 View comments</button>
      </div>
    </div>
  );
}

export default AdminDashboard;
