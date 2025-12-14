import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFeed, likePost, unlikePost, commentOnPost } from '../api';

function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState({});
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    try {
      const response = await getFeed();
      setPosts(response.data.posts);
      setLoading(false);
    } catch (error) {
      console.error('Error loading feed:', error);
      setLoading(false);
    }
  };

  const handleLike = async (postId, isLiked) => {
    try {
      if (isLiked) {
        await unlikePost(postId);
      } else {
        await likePost(postId);
      }
      
      // Update UI
      setPosts(posts.map(post => {
        if (post._id === postId) {
          return {
            ...post,
            likes: isLiked 
              ? post.likes.filter(id => id !== currentUserId)
              : [...post.likes, currentUserId]
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleComment = async (postId) => {
    const text = commentText[postId];
    if (!text || !text.trim()) return;

    try {
      const response = await commentOnPost(postId, text);
      
      // Update UI
      setPosts(posts.map(post => {
        if (post._id === postId) {
          return {
            ...post,
            comments: [...post.comments, response.data.comment]
          };
        }
        return post;
      }));
      
      // Clear input
      setCommentText({ ...commentText, [postId]: '' });
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  if (loading) return <div className="loading">Loading feed...</div>;

  return (
    <div className="container">
      <nav className="navbar">
        <h1>Mini Instagram</h1>
        <div>
          <button onClick={() => navigate('/create-post')}>Create Post</button>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="feed">
        {posts.length === 0 ? (
          <p>No posts yet. Follow users to see their posts!</p>
        ) : (
          posts.map(post => {
            const isLiked = post.likes.includes(currentUserId);
            
            return (
              <div key={post._id} className="post-card">
                <div className="post-header">
                  <h3>{post.user.username}</h3>
                </div>
                
                <img src={post.imageUrl} alt="Post" className="post-image" />
                
                <div className="post-actions">
                  <button 
                    onClick={() => handleLike(post._id, isLiked)}
                    className={isLiked ? 'liked' : ''}
                  >
                    {isLiked ? '❤️' : '🤍'} {post.likes.length}
                  </button>
                </div>
                
                <div className="post-caption">
                  <strong>{post.user.username}</strong> {post.caption}
                </div>
                
                <div className="post-comments">
                  {post.comments.map((comment, index) => (
                    <div key={index} className="comment">
                      <strong>{comment.user.username}</strong> {comment.text}
                    </div>
                  ))}
                </div>
                
                <div className="comment-input">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={commentText[postId] || ''}
                    onChange={(e) => setCommentText({ ...commentText, [postId]: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && handleComment(post._id)}
                  />
                  <button onClick={() => handleComment(post._id)}>Post</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Feed;
