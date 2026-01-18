import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminComment.css'; // Import your new CSS file

function AdminComment() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const isAdminLoggedIn = localStorage.getItem('adminuser');
    if (!isAdminLoggedIn) {
      navigate('/adminlogin');
    } else {
      axios.get('http://localhost:3001/admin/comments')
        .then(res => {
          setComments(res.data);
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to load comments');
          setLoading(false);
        });
    }
  }, [navigate]);

  if (loading) return <p>Loading comments...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div className="admin-comments-container">
      <h2>User Comments</h2>
      {comments.length === 0 ? (
        <p>No comments found.</p>
      ) : (
        <div className="comment-grid">
          <div className="grid-header">
            <div>Course</div>
            <div>User</div>
            <div>Rating</div>
            <div>Comment</div>
            <div>Date</div>
          </div>
          {comments.map((comment) => (
            <div className="grid-row" key={comment._id}>
              <div>{comment.courseName || 'Unknown'}</div>
              <div>{comment.name || 'N/A'}</div>
              <div>{comment.rating} / 5</div>
              <div>{comment.text}</div>
              <div>{new Date(comment.date || comment.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminComment;
