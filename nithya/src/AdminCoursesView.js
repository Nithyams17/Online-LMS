import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminCoursesView.css';

function AdminCoursesView() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3001/courses')
      .then(res => setCourses(res.data))
      .catch(err => console.error('Failed to fetch courses:', err));
  }, []);

  return (
    <div className="admin-view-container">
      <h2>Uploaded Courses</h2>
      {courses.length === 0 ? (
        <p>No courses available</p>
      ) : (
        <table className="course-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Price (₹)</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course._id}>
                <td>{course.title}</td>
                <td>{course.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminCoursesView;
