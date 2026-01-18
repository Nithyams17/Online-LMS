import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UserCourseList.css';

function UserCourseList() {
  const [courses, setCourses] = useState([]);
  const [purchasedCourses, setPurchasedCourses] = useState([]);
  const [enlargedVideo, setEnlargedVideo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const userData = JSON.parse(localStorage.getItem('User'));

  useEffect(() => {
    if (!userData) {
      navigate('/login');
      return;
    }

    axios.get('http://localhost:3001/courses')
      .then(res => setCourses(res.data))
      .catch(err => console.error('Error fetching courses', err));

    axios.get(`http://localhost:3001/purchases/${userData.userId}`)
      .then(res => setPurchasedCourses(res.data))
      .catch(err => console.error('Error fetching purchases', err));
  }, [navigate, userData]);

  const handleBuy = (courseId) => {
    navigate(`/payment/${courseId}`);
  };

  const handleFeedback = (courseId) => {
    navigate(`/feedback/${courseId}`);
  };

  const toggleVideoSize = (index) => {
    setEnlargedVideo(enlargedVideo === index ? null : index);
  };

  // Filter courses by search term (title, description, duration)
  const filteredCourses = courses.filter(course => {
    const term = searchTerm.toLowerCase();
    return (
      course.title.toLowerCase().includes(term) ||
      course.description.toLowerCase().includes(term) ||
      course.duration.toLowerCase().includes(term)
    );
  });

  return (
    <div className="full-container">
      <h2>Available Courses</h2>

      <input
        type="text"
        placeholder="Search courses by title, description or duration..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        className="search-input"
      />

      {filteredCourses.length === 0 && <p>No courses found.</p>}

      <ul className="course-list">
        {filteredCourses.map(course => {
          const isPurchased = purchasedCourses.includes(course._id);
          return (
            <li key={course._id} className="course-card">
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <p><strong>Duration:</strong> {course.duration}</p>
              <p><strong>Price:</strong> ₹{course.price}</p>

              {!isPurchased ? (
                <button onClick={() => handleBuy(course._id)} className="buy-button">
                  Buy Now
                </button>
              ) : (
                <div className="course-content">
                  <h4>Course Content:</h4>

                  <div className="videos-section">
                    <h5>Videos:</h5>
                    <div className="video-grid">
                      {course.videos.map((video, i) => (
                        <video
                          key={i}
                          controls
                          className={enlargedVideo === i ? 'video-large' : 'video-small'}
                          onClick={() => toggleVideoSize(i)}
                          title="Click to enlarge/reduce"
                        >
                          <source src={`http://localhost:3001/${video}`} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      ))}
                    </div>
                  </div>

                  <div className="pdfs-section">
                    <h5>PDFs:</h5>
                    {course.pdfs.map((pdf, i) => (
                      <a
                        key={i}
                        href={`http://localhost:3001/${pdf}`}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="pdf-link"
                      >
                        View / Download PDF {i + 1}
                      </a>
                    ))}
                  </div>

                  <div className="feedback-section">
                    <button onClick={() => handleFeedback(course._id)} className="feedback-button">
                      Give Feedback
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default UserCourseList;
