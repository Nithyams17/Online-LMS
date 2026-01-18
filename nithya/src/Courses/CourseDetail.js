import React, { useEffect, useState } from 'react';
import axios from 'axios';

function CourseDetail({ courseId, currentUser }) {
  const [course, setCourse] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:3001/courses`)
      .then(res => {
        const found = res.data.find(c => c._id === courseId);
        setCourse(found);
      });

    fetchComments();
  }, [courseId]);

  const fetchComments = () => {
    axios.get(`http://localhost:3001/comments/${courseId}`)
      .then(res => setComments(res.data));
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    await axios.post('http://localhost:3001/comments', {
      courseId,
      userId: currentUser._id,
      comment: newComment,
    });
    setNewComment('');
    fetchComments();
  };

  const handleEdit = async (commentId) => {
    await axios.put(`http://localhost:3001/comments/${commentId}`, {
      userId: currentUser._id,
      comment: editingText,
    });
    setEditingId(null);
    setEditingText('');
    fetchComments();
  };

  const handleDelete = async (commentId) => {
    await axios.delete(`http://localhost:3001/comments/${commentId}`, {
      data: { userId: currentUser._id },
    });
    fetchComments();
  };

  return (
    <div className="course-detail">
      {course && (
        <>
          <h2>{course.title}</h2>
          <p>{course.description}</p>

          <h3>Comments</h3>
          <div className="comment-box">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment"
            />
            <button onClick={handleAddComment}>Post</button>
          </div>

          {comments.map((c) => (
            <div key={c._id} className="comment">
              <strong>{c.userId?.username || 'User'}:</strong>
              {editingId === c._id ? (
                <>
                  <textarea
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                  />
                  <button onClick={() => handleEdit(c._id)}>Save</button>
                  <button onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <p>{c.comment}</p>
                  {c.userId?._id === currentUser._id && (
                    <div>
                      <button onClick={() => {
                        setEditingId(c._id);
                        setEditingText(c.comment);
                      }}>Edit</button>
                      <button onClick={() => handleDelete(c._id)}>Delete</button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default CourseDetail;
