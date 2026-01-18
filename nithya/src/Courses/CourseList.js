import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CourseList.css';

function CourseList() {
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('User');
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    axios.get('http://localhost:3001/courses')
      .then(res => setCourses(res.data))
      .catch(err => console.error('Error fetching courses', err));
  }, [navigate]);

  const handleNext = () => {
    navigate('/usercourselist');
  };

  const handleCardClick = (courseId) => {
    navigate(`/course/${courseId}`);
  };

  const filteredCourses = courses
    .filter(course =>
      course.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortOption === 'title') {
        return a.title.localeCompare(b.title);
      } else if (sortOption === 'priceLow') {
        return a.price - b.price;
      } else if (sortOption === 'priceHigh') {
        return b.price - a.price;
      } else {
        return 0;
      }
    });

  return (
    <div className="course-list-container">
      <h2>Available Courses</h2>

      <div className="controls">
        <input
          type="text"
          placeholder="Search by title"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
          <option value="">Sort</option>
          <option value="title">Title A-Z</option>
          <option value="priceLow">Price Low to High</option>
          <option value="priceHigh">Price High to Low</option>
        </select>
      </div>

      <table className="course-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Duration</th>
            <th>Price (₹)</th>
          </tr>
        </thead>
        <tbody>
          {filteredCourses.map(course => (
            <tr key={course._id} onClick={() => handleCardClick(course._id)}>
              <td>{course.title}</td>
              <td>{course.duration}</td>
              <td>{course.price}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button className="next-button" onClick={handleNext}>
        View Full Course Details
      </button>
    </div>
  );
}

export default CourseList;
