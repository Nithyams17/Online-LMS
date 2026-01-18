import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Courses.css';

function Courses() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [price, setPrice] = useState('');
  const [videos, setVideos] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('adminuser') 

    if (!isLoggedIn) {
      navigate('/login'); 
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('duration', duration);
    formData.append('price', price);

    for (let i = 0; i < videos.length; i++) {
      formData.append('videos', videos[i]);
    }

    for (let i = 0; i < pdfs.length; i++) {
      formData.append('pdfs', pdfs[i]);
    }

    try {
      const response = await axios.post('http://localhost:3001/courses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      console.log('Course uploaded:', response.data);

      setTitle('');
      setDescription('');
      setDuration('');
      setPrice('');
      setVideos([]);
      setPdfs([]);

      navigate('/view');
    } catch (error) {
      console.error('Error uploading course:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="course-form">
      <h2>Add New Course</h2>

      <label>Title:</label>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <label>Description:</label>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />

      <label>Duration:</label>
      <input
        type="text"
        value={duration}
        onChange={(e) => setDuration(e.target.value)}
        required
      />

      <label>Price (₹):</label>
      <input
        type="number"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        required
      />

      <label>Upload Videos:</label>
      <input
        type="file"
        accept="video/*"
        multiple
        onChange={(e) => setVideos(e.target.files)}
      />

      <label>Upload PDFs:</label>
      <input
        type="file"
        accept="application/pdf"
        multiple
        onChange={(e) => setPdfs(e.target.files)}
      />

      <button type="submit">Add Course</button>
    </form>
  );
}

export default Courses;
