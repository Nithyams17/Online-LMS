import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './FeedbackForm.css';

function FeedbackForm() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [rating, setRating] = useState('5');  // default 5 stars
  const [comment, setComment] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:3001/courses/${courseId}`)
      .then(res => setCourse(res.data))
      .catch(err => console.error('Failed to fetch course:', err));
  }, [courseId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Please enter your name');
      return;
    }
    if (!rating) {
      alert('Please select a rating');
      return;
    }
    if (!comment.trim()) {
      alert('Please enter your feedback comment');
      return;
    }

    setLoading(true);

    try {
      const now = new Date().toISOString();

      await axios.post('http://localhost:3001/comments', {
        name: name.trim(),
        rating: parseInt(rating, 10),
        courseId,
        courseName: course?.title || '',
        text: comment.trim(),
        date: now,
      });

      alert('Feedback submitted!');
      setName('');
      setRating('5');
      setComment('');
      navigate('/usercourselist'); // redirect after submission
    } catch (err) {
      console.error('Submit error:', err);
      alert('Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-container">
      <h2>Give Feedback</h2>
      {course && (
        <>
          <h3>Course: {course.title}</h3>
          <p>Date: {new Date().toLocaleString()}</p>
        </>
      )}
      <form onSubmit={handleSubmit} className="feedback-form">
        <label>
          Name:<br />
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            disabled={loading}
            placeholder="Your name"
          />
        </label>

        <label>
          Rating:<br />
          <select
            value={rating}
            onChange={e => setRating(e.target.value)}
            required
            disabled={loading}
          >
            <option value="">Select rating</option>
            {[1, 2, 3, 4, 5].map(num => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
        </label>

        <label>
          Feedback:<br />
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Enter your feedback here..."
            required
            rows={5}
            disabled={loading}
          />
        </label>

        <button type="submit" disabled={loading || !comment.trim()}>
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
}

export default FeedbackForm;
