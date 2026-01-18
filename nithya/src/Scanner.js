import React, { useState } from 'react';
import { QrReader } from 'react-qr-reader';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Scanner() {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleScan = async (result) => {
    if (result?.text) {
      setError('');
      try {
        const res = await axios.get(`http://localhost:3001/courses/${result.text}`);
        if (res.data && res.data._id) {
          navigate(`/payment/${res.data._id}`);
        } else {
          setError('Course not found');
        }
      } catch {
        setError('Course not found');
      }
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: 20 }}>
      <h2>Scan Course QR Code</h2>
      <div style={{ maxWidth: 320, margin: 'auto' }}>
        <QrReader
          constraints={{ facingMode: 'environment' }}
          onResult={(result, error) => {
            if (result) handleScan(result);
            if (error) setError('');
          }}
          style={{ width: '100%' }}
        />
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <p>Point your camera at a course QR code.</p>
    </div>
  );
}

export default Scanner;
