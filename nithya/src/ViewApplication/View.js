import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // for redirecting if unauthorized
import axios from 'axios';
import './View.css';

function View() {
  const [courses, setCourses] = useState([]);
  const [editCourseId, setEditCourseId] = useState(null);
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    duration: '',
    price: '',
    keepVideos: [],
    keepPdfs: [],
    newVideos: [],
    newPdfs: []
  });

  const navigate = useNavigate();

  // ✅ Admin access check
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('adminuser')
    const role = localStorage.getItem('role');

    if (!isLoggedIn) {
      navigate('/login'); 
    } else {
      fetchCourses(); // ✅ fetch courses only if authorized
    }
  }, [navigate]);

  const fetchCourses = async () => {
    try {
      const res = await axios.get('http://localhost:3001/courses');
      setCourses(res.data);
    } catch (error) {
      console.error('Error fetching courses', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/courses/${id}`);
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course', error);
    }
  };

  const handleEdit = (course) => {
    setEditCourseId(course._id);
    setEditData({
      title: course.title || '',
      description: course.description || '',
      duration: course.duration || '',
      price: course.price || '',
      keepVideos: course.videos ? [...course.videos] : [],
      keepPdfs: course.pdfs ? [...course.pdfs] : [],
      newVideos: [],
      newPdfs: []
    });
  };

  const cancelEdit = () => {
    setEditCourseId(null);
    setEditData({
      title: '',
      description: '',
      duration: '',
      price: '',
      keepVideos: [],
      keepPdfs: [],
      newVideos: [],
      newPdfs: []
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  };

  const toggleKeepVideo = (videoPath) => {
    setEditData(prev => {
      const keepVideos = prev.keepVideos.includes(videoPath)
        ? prev.keepVideos.filter(v => v !== videoPath)
        : [...prev.keepVideos, videoPath];
      return { ...prev, keepVideos };
    });
  };

  const toggleKeepPdf = (pdfPath) => {
    setEditData(prev => {
      const keepPdfs = prev.keepPdfs.includes(pdfPath)
        ? prev.keepPdfs.filter(p => p !== pdfPath)
        : [...prev.keepPdfs, pdfPath];
      return { ...prev, keepPdfs };
    });
  };

  const handleNewVideos = (e) => {
    setEditData(prev => ({ ...prev, newVideos: e.target.files }));
  };

  const handleNewPdfs = (e) => {
    setEditData(prev => ({ ...prev, newPdfs: e.target.files }));
  };

  const handleUpdate = async (id) => {
    try {
      const formData = new FormData();
      formData.append('title', editData.title);
      formData.append('description', editData.description);
      formData.append('duration', editData.duration);
      formData.append('price', editData.price);
      formData.append('keepVideos', JSON.stringify(editData.keepVideos));
      formData.append('keepPdfs', JSON.stringify(editData.keepPdfs));

      for (let i = 0; i < editData.newVideos.length; i++) {
        formData.append('videos', editData.newVideos[i]);
      }

      for (let i = 0; i < editData.newPdfs.length; i++) {
        formData.append('pdfs', editData.newPdfs[i]);
      }

      await axios.put(`http://localhost:3001/courses/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setEditCourseId(null);
      fetchCourses();
    } catch (error) {
      console.error('Error updating course', error);
    }
  };

  return (
    <div className="view-container">
      <h2>All Courses</h2>
      {courses.length === 0 && <p>No courses available</p>}
      <ul className="course-list">
        {courses.map(course => (
          <li key={course._id} className="course-card">
            {editCourseId === course._id ? (
              <div className="edit-section">
                <input type="text" name="title" value={editData.title} onChange={handleChange} placeholder="Title" /><br />
                <textarea name="description" value={editData.description} onChange={handleChange} placeholder="Description" /><br />
                <input type="text" name="duration" value={editData.duration} onChange={handleChange} placeholder="Duration" /><br />
                <input type="number" name="price" value={editData.price} onChange={handleChange} placeholder="Price" /><br />

                <h4>Existing Videos (check to keep):</h4>
                {(course.videos || []).map((video, i) => (
                  <div key={i}>
                    <input
                      type="checkbox"
                      checked={editData.keepVideos.includes(video)}
                      onChange={() => toggleKeepVideo(video)}
                    />
                    <label>{video.split('/').pop()}</label>
                  </div>
                ))}

                <h4>Upload New Videos:</h4>
                <input type="file" accept="video/*" multiple onChange={handleNewVideos} />

                <h4>Existing PDFs (check to keep):</h4>
                {(course.pdfs || []).map((pdf, i) => (
                  <div key={i}>
                    <input
                      type="checkbox"
                      checked={editData.keepPdfs.includes(pdf)}
                      onChange={() => toggleKeepPdf(pdf)}
                    />
                    <label>{pdf.split('/').pop()}</label>
                  </div>
                ))}

                <h4>Upload New PDFs:</h4>
                <input type="file" accept="application/pdf" multiple onChange={handleNewPdfs} />

                <button onClick={() => handleUpdate(course._id)}>Save</button>
                <button onClick={cancelEdit} style={{ marginLeft: 10 }}>Cancel</button>
              </div>
            ) : (
              <div>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <p><strong>Duration:</strong> {course.duration}</p>
                <p><strong>Price:</strong> ₹{course.price}</p>

                {course.videos?.map((video, i) => (
                  <div key={i} className="video-container">
                    <video width="320" height="240" controls>
                      <source src={`http://localhost:3001/${video}`} type="video/mp4" />
                    </video>
                  </div>
                ))}

                {course.pdfs?.map((pdf, i) => (
                  <div key={i} className="pdf-container">
                    <a href={`http://localhost:3001/${pdf}`} target="_blank" rel="noreferrer" download>
                      View / Download PDF {i + 1}
                    </a>
                  </div>
                ))}

                <button onClick={() => handleEdit(course)}>Edit</button>
                <button onClick={() => handleDelete(course._id)} style={{ marginLeft: 10 }}>Delete</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default View;
