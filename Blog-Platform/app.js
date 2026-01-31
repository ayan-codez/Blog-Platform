
// BLOG PLATFORM APPLICATION
// Professional React implementation with routing and state management


const { useState, useEffect, createContext, useContext } = React;


// MOCK API SERVICE
// Simulates backend API with localStorage persistence


const API = {
  // Configuration
  STORAGE_KEYS: {
    POSTS: 'blog_posts',
    COMMENTS: 'blog_comments',
    POST_ID_COUNTER: 'post_id_counter',
    COMMENT_ID_COUNTER: 'comment_id_counter'
  },

  // Initialize storage if needed
  init() {
    if (!localStorage.getItem(this.STORAGE_KEYS.POSTS)) {
      localStorage.setItem(this.STORAGE_KEYS.POSTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.STORAGE_KEYS.COMMENTS)) {
      localStorage.setItem(this.STORAGE_KEYS.COMMENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.STORAGE_KEYS.POST_ID_COUNTER)) {
      localStorage.setItem(this.STORAGE_KEYS.POST_ID_COUNTER, '1');
    }
    if (!localStorage.getItem(this.STORAGE_KEYS.COMMENT_ID_COUNTER)) {
      localStorage.setItem(this.STORAGE_KEYS.COMMENT_ID_COUNTER, '1');
    }
  },

  // Generate unique ID
  generateId(type) {
    const key = type === 'post' ? this.STORAGE_KEYS.POST_ID_COUNTER : this.STORAGE_KEYS.COMMENT_ID_COUNTER;
    const currentId = parseInt(localStorage.getItem(key));
    localStorage.setItem(key, String(currentId + 1));
    return currentId;
  },

  // Posts API
  posts: {
    getAll() {
      return new Promise((resolve) => {
        setTimeout(() => {
          const posts = JSON.parse(localStorage.getItem(API.STORAGE_KEYS.POSTS) || '[]');
          resolve(posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        }, 300);
      });
    },

    getById(id) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const posts = JSON.parse(localStorage.getItem(API.STORAGE_KEYS.POSTS) || '[]');
          const post = posts.find(p => p.id === parseInt(id));
          if (post) {
            resolve(post);
          } else {
            reject(new Error('Post not found'));
          }
        }, 200);
      });
    },

    create(postData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const posts = JSON.parse(localStorage.getItem(API.STORAGE_KEYS.POSTS) || '[]');
          const newPost = {
            id: API.generateId('post'),
            ...postData,
            createdAt: new Date().toISOString(),
            author: postData.author || 'Anonymous'
          };
          posts.push(newPost);
          localStorage.setItem(API.STORAGE_KEYS.POSTS, JSON.stringify(posts));
          resolve(newPost);
        }, 400);
      });
    },

    update(id, postData) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const posts = JSON.parse(localStorage.getItem(API.STORAGE_KEYS.POSTS) || '[]');
          const index = posts.findIndex(p => p.id === parseInt(id));
          if (index !== -1) {
            posts[index] = { ...posts[index], ...postData, updatedAt: new Date().toISOString() };
            localStorage.setItem(API.STORAGE_KEYS.POSTS, JSON.stringify(posts));
            resolve(posts[index]);
          } else {
            reject(new Error('Post not found'));
          }
        }, 300);
      });
    },

    delete(id) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const posts = JSON.parse(localStorage.getItem(API.STORAGE_KEYS.POSTS) || '[]');
          const filtered = posts.filter(p => p.id !== parseInt(id));
          localStorage.setItem(API.STORAGE_KEYS.POSTS, JSON.stringify(filtered));
          resolve();
        }, 300);
      });
    }
  },

  // Comments API
  comments: {
    getByPostId(postId) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const comments = JSON.parse(localStorage.getItem(API.STORAGE_KEYS.COMMENTS) || '[]');
          const postComments = comments.filter(c => c.postId === parseInt(postId));
          resolve(postComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        }, 200);
      });
    },

    create(commentData) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const comments = JSON.parse(localStorage.getItem(API.STORAGE_KEYS.COMMENTS) || '[]');
          const newComment = {
            id: API.generateId('comment'),
            ...commentData,
            createdAt: new Date().toISOString()
          };
          comments.push(newComment);
          localStorage.setItem(API.STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
          resolve(newComment);
        }, 300);
      });
    }
  }
};

// Initialize API
API.init();


// ROUTING CONTEXT
// Simple client-side routing implementation


const RouterContext = createContext();

const Router = ({ children }) => {
  const [currentPath, setCurrentPath] = useState(window.location.hash.slice(1) || '/');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash.slice(1) || '/');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path) => {
    window.location.hash = path;
  };

  return (
    <RouterContext.Provider value={{ currentPath, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within Router');
  }
  return context;
};


// UTILITY FUNCTIONS
// ============================================

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};


// COMPONENTS
// ============================================

// Header Component
const Header = () => {
  const { currentPath, navigate } = useRouter();

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="logo-icon">✒️</span>
          <h1>Inkwell</h1>
        </div>
        <nav>
          <ul className="nav-links">
            <li
              className={`nav-link ${currentPath === '/' ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              Home
            </li>
            <li
              className={`nav-link ${currentPath === '/create' ? 'active' : ''}`}
              onClick={() => navigate('/create')}
            >
              Create Post
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

// Post Card Component
const PostCard = ({ post, onClick }) => {
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    API.comments.getByPostId(post.id).then(comments => {
      setCommentCount(comments.length);
    });
  }, [post.id]);

  return (
    <article className="post-card" onClick={onClick}>
      <div className="post-card-header">
        <h3 className="post-card-title">{post.title}</h3>
        <div className="post-card-meta">
          <span>By {post.author}</span>
          <span>•</span>
          <span>{formatDate(post.createdAt)}</span>
        </div>
      </div>
      <div className="post-card-body">
        <p className="post-card-excerpt">
          {truncateText(post.content, 150)}
        </p>
      </div>
      <div className="post-card-footer">
        <span className="read-more">
          Read More →
        </span>
        <span className="comment-count">
          💬 {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
        </span>
      </div>
    </article>
  );
};

// Home Page Component
const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { navigate } = useRouter();

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const fetchedPosts = await API.posts.getAll();
      setPosts(fetchedPosts);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <section className="hero-section">
        <h1 className="hero-title">Welcome to Inkwell</h1>
        <p className="hero-subtitle">
          A modern platform for sharing stories, ideas, and insights with the world.
        </p>
        <button className="cta-button" onClick={() => navigate('/create')}>
          Start Writing ✍️
        </button>
      </section>

      {posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3>No posts yet</h3>
          <p>Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="posts-grid">
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onClick={() => navigate(`/post/${post.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Create Post Page Component
const CreatePostPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { navigate } = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.title.trim()) {
      setError('Please enter a title for your post');
      return;
    }
    if (!formData.content.trim()) {
      setError('Please enter some content for your post');
      return;
    }

    setLoading(true);

    try {
      const newPost = await API.posts.create({
        title: formData.title.trim(),
        author: formData.author.trim() || 'Anonymous',
        content: formData.content.trim()
      });

      setSuccess(true);
      setTimeout(() => {
        navigate(`/post/${newPost.id}`);
      }, 1000);
    } catch (error) {
      setError('Failed to create post. Please try again.');
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className="create-post-container">
      <h2 className="page-title">Create New Post</h2>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">Post created successfully! Redirecting...</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title" className="form-label">Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            className="form-input"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter an engaging title for your post"
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="author" className="form-label">Author</label>
          <input
            type="text"
            id="author"
            name="author"
            className="form-input"
            value={formData.author}
            onChange={handleChange}
            placeholder="Your name (optional, defaults to Anonymous)"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="content" className="form-label">Content *</label>
          <textarea
            id="content"
            name="content"
            className="form-textarea"
            value={formData.content}
            onChange={handleChange}
            placeholder="Share your thoughts, stories, and ideas..."
            disabled={loading}
            required
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Publishing...' : 'Publish Post'} 📤
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

// Post Detail Page Component
const PostDetailPage = ({ postId }) => {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentFormData, setCommentFormData] = useState({
    author: '',
    text: ''
  });
  const [commentError, setCommentError] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const { navigate } = useRouter();

  useEffect(() => {
    loadPostAndComments();
  }, [postId]);

  const loadPostAndComments = async () => {
    setLoading(true);
    try {
      const [fetchedPost, fetchedComments] = await Promise.all([
        API.posts.getById(postId),
        API.comments.getByPostId(postId)
      ]);
      setPost(fetchedPost);
      setComments(fetchedComments);
    } catch (error) {
      console.error('Error loading post:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleCommentChange = (e) => {
    const { name, value } = e.target;
    setCommentFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setCommentError('');
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setCommentError('');

    if (!commentFormData.text.trim()) {
      setCommentError('Please enter a comment');
      return;
    }

    setSubmittingComment(true);

    try {
      const newComment = await API.comments.create({
        postId: parseInt(postId),
        author: commentFormData.author.trim() || 'Anonymous',
        text: commentFormData.text.trim()
      });

      setComments(prev => [newComment, ...prev]);
      setCommentFormData({ author: '', text: '' });
    } catch (error) {
      setCommentError('Failed to post comment. Please try again.');
      console.error('Error posting comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="empty-state">
        <h3>Post not found</h3>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div className="post-detail-container">
      <a className="back-link" onClick={() => navigate('/')}>
        ← Back to all posts
      </a>

      <article>
        <header className="post-detail-header">
          <h1 className="post-detail-title">{post.title}</h1>
          <div className="post-detail-meta">
            <span className="meta-item">
              <strong>By:</strong> {post.author}
            </span>
            <span className="meta-item">
              <strong>Published:</strong> {formatDate(post.createdAt)}
            </span>
            <span className="meta-item">
              <strong>Comments:</strong> {comments.length}
            </span>
          </div>
        </header>

        <div className="post-detail-content">
          {post.content.split('\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </article>

      <section className="comments-section">
        <div className="comments-header">
          <h2 className="comments-title">Comments ({comments.length})</h2>
        </div>

        <div className="comment-form">
          <h3 className="comment-form-title">Leave a Comment</h3>
          {commentError && <div className="error-message">{commentError}</div>}
          <form onSubmit={handleCommentSubmit}>
            <div className="form-group">
              <label htmlFor="comment-author" className="form-label">Name</label>
              <input
                type="text"
                id="comment-author"
                name="author"
                className="form-input"
                value={commentFormData.author}
                onChange={handleCommentChange}
                placeholder="Your name (optional)"
                disabled={submittingComment}
              />
            </div>
            <div className="form-group">
              <label htmlFor="comment-text" className="form-label">Comment *</label>
              <textarea
                id="comment-text"
                name="text"
                className="form-textarea"
                value={commentFormData.text}
                onChange={handleCommentChange}
                placeholder="Share your thoughts..."
                disabled={submittingComment}
                required
                style={{ minHeight: '120px' }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submittingComment}
            >
              {submittingComment ? 'Posting...' : 'Post Comment'} 💬
            </button>
          </form>
        </div>

        {comments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💭</div>
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="comments-list">
            {comments.map(comment => (
              <div key={comment.id} className="comment-card">
                <div className="comment-header">
                  <span className="comment-author">{comment.author}</span>
                  <span className="comment-date">{formatDateTime(comment.createdAt)}</span>
                </div>
                <p className="comment-text">{comment.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};


const App = () => {
  const { currentPath } = useRouter();

  // Route matching
  const renderPage = () => {
    if (currentPath === '/') {
      return <HomePage />;
    } else if (currentPath === '/create') {
      return <CreatePostPage />;
    } else if (currentPath.startsWith('/post/')) {
      const postId = currentPath.split('/')[2];
      return <PostDetailPage postId={postId} />;
    } else {
      return <HomePage />;
    }
  };

  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
};



const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <Router>
    <App />
  </Router>
);
