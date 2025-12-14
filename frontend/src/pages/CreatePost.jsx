import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost } from '../api';

function CreatePost() {
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await createPost({ imageUrl, caption });
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    }
  };

  return (
    <div className="container">
      <nav className="navbar">
        <h1>Create Post</h1>
        <button onClick={() => navigate('/feed')}>Back to Feed</button>
      </nav>

      <div className="create-post-form">
        <h2>Share a new post</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="url"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required
          />
          <textarea
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows="4"
          />
          <button type="submit">Post</button>
        </form>
      </div>
    </div>
  );
}

export default CreatePost;
