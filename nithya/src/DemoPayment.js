import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeCanvas } from 'qrcode.react';

function DemoPayment() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`http://localhost:3001/courses/${courseId}`)
      .then(res => setCourse(res.data))
      .catch(() => {
        alert('Course not found');
        navigate('/usercourselist');
      })
      .finally(() => setLoading(false));
  }, [courseId, navigate]);

  const handlePayment = async () => {
    const storedUser = localStorage.getItem('User');
    if (!storedUser) {
      alert('Please login to proceed.');
      navigate('/login');
      return;
    }

    const { userId, username } = JSON.parse(storedUser);

    try {
      await axios.post('http://localhost:3001/buy', {
        userId,
        courseId
      });

      alert(`Payment successful for course: ${course.title}`);
      navigate('/usercourselist');
    } catch (error) {
      alert(error.response?.data?.error || 'Payment failed. Try again.');
    }
  };

  if (loading) return <p>Loading course info...</p>;

  const storedUser = localStorage.getItem('User');
  const { userId } = storedUser ? JSON.parse(storedUser) : {};

  const qrValue = JSON.stringify({
    payTo: 'DemoCoursePlatform',
    amount: course.price,
    courseId: course._id,
    userId: userId || ''
  });

  return (
    <div style={{ textAlign: 'center', padding: 20 }}>
      <h2>Payment Page</h2>
      <h3>{course.title}</h3>
      <p style={{ color: 'blue' }}>{course.description}</p>
      <p><strong>Price:</strong> ₹{course.price}</p>

      <div style={{ margin: '20px auto', width: 200 }}>
        <QRCodeCanvas value={qrValue} size={200} />
      </div>
      <p>Scan this QR code to pay (Demo)</p>

      <button onClick={handlePayment} style={{ padding: '10px 20px', marginTop: 20 }}>
        I've Paid (Demo)
      </button>
    </div>
  );
}

export default DemoPayment;
