import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { followUser, unfollowUser } from '../api';
import api from '../api';

function Profile() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem('userId');
  const isOwnProfile = userId === currentUserId;

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      // Fetch user details and their posts
      const userResponse = await api.get(`/users/${userId}`);
      const postsResponse = await api.get(`/posts/user/${userId}`);
      
      setUser(userResponse.data);
      setPosts(postsResponse.data.posts);
      setIsFollowing(userResponse.data.followers.includes(currentUserId));
      setLoading(false);
    } catch (error) {
      console.error('Error loading profile:', error);
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await unfollowUser(userId);
        setUser({
          ...user,
          followers: user.followers.filter(id => id !== currentUserId)
        });
      } else {
        await followUser(userId);
        setUser({
          ...user,
          followers: [...user.followers, currentUserId]
        });
      }
      setIsFollowing(!isFollowing);
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!user) return <div className="loading">User not found</div>;

  return (
    <div className="container">
      <nav className="navbar">
        <h1>Profile</h1>
        <button onClick={() => navigate('/feed')}>Back to Feed</button>
      </nav>

      <div className="profile">
        <div className="profile-header">
          <h2>{user.username}</h2>
          <div className="profile-stats">
            <span><strong>{posts.length}</strong> posts</span>
            <span><strong>{user.followers.length}</strong> followers</span>
            <span><strong>{user.following.length}</strong> following</span>
          </div>
          {!isOwnProfile && (
            <button onClick={handleFollow} className="follow-btn">
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>

        <div className="profile-posts">
          {posts.length === 0 ? (
            <p>No posts yet</p>
          ) : (
            <div className="posts-grid">
              {posts.map(post => (
                <div key={post._id} className="grid-post" onClick={() => navigate(`/post/${post._id}`)}>
                  <img src={post.imageUrl} alt="Post" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
