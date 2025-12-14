import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { likePost, unlikePost, commentOnPost } from '../api';
import api from '../api';

function PostDetail() {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    loadPost();
  }, [postId]);

  const loadPost = async () => {
    try {
      const response = await api.get(`/posts/${postId}`);
      setPost(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading post:', error);
      setLoading(false);
    }
  };

  const handleLike = async () => {
    const isLiked = post.likes.includes(currentUserId);
    
    try {
      if (isLiked) {
        await unlikePost(postId);
        setPost({
          ...post,
          likes: post.likes.filter(id => id !== currentUserId)
        });
      } else {
        await likePost(postId);
        setPost({
          ...post,
          likes: [...post.likes, currentUserId]
        });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;

    try {
      const response = await commentOnPost(postId, commentText);
      setPost({
        ...post,
        comments: [...post.comments, response.data.comment]
      });
      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  if (loading) return <div className="loading">Loading post...</div>;
  if (!post) return <div className="loading">Post not found</div>;

  const isLiked = post.likes.includes(currentUserId);

  return (
    <div className="container">
      <nav className="navbar">
        <h1>Post</h1>
        <button onClick={() => navigate('/feed')}>Back to Feed</button>
      </nav>

      <div className="post-detail">
        <div className="post-card">
          <div className="post-header">
            <h3>{post.user.username}</h3>
          </div>
          
          <img src={post.imageUrl} alt="Post" className="post-image" />
          
          <div className="post-actions">
            <button 
              onClick={handleLike}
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
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleComment()}
            />
            <button onClick={handleComment}>Post</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostDetail;
