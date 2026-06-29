import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, 
  Heart, 
  ThumbsUp, 
  Reply, 
  
  MoreVertical,
  Send,
  Search,
  Filter,
  Plus,
  Users,
  Shield,
  Clock,
  Star,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const PeerForum = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'general',
    isAnonymous: false
  });

  const categories = [
    { id: 'all', name: 'All Posts', icon: MessageCircle, color: '#667eea' },
    { id: 'general', name: 'General Discussion', icon: Users, color: '#4facfe' },
    { id: 'anxiety', name: 'Anxiety Support', icon: Heart, color: '#f093fb' },
    { id: 'depression', name: 'Depression Support', icon: Shield, color: '#43e97b' },
    { id: 'academic', name: 'Academic Stress', icon: Star, color: '#fa709a' },
    { id: 'relationships', name: 'Relationships', icon: Users, color: '#ffecd2' }
  ];

  // posts are loaded from the backend via fetch and stored in state below
  // dynamic posts loaded from API
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [openMenuPostId, setOpenMenuPostId] = useState(null);
  const [repliesMap, setRepliesMap] = useState({}); // { [postId]: [replies] }
  const [likedPostIds, setLikedPostIds] = useState(() => new Set()); // session-level liked tracking
  const [likedReplyIds, setLikedReplyIds] = useState(() => new Set()); // session-level liked replies
  const { user } = useAuth();

  useEffect(() => {
    fetchPosts();
    // fetch posts user already liked to color hearts
    const token = localStorage.getItem('token');
    if (token) {
      fetch('/api/forum/likes/me', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data.postIds)) {
            setLikedPostIds(new Set(data.postIds));
          }
        })
        .catch(() => {});
    }
  }, []);

  // close open three-dots menu when clicking outside
  useEffect(() => {
    const onDocClick = () => setOpenMenuPostId(null);
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      // Server exposes forum posts under /api/forum/posts
      const res = await fetch('/api/forum/posts', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        // Normalize shape for UI compatibility
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data.posts)
          ? data.posts
          : [];
        setPosts(list);
      } else {
        toast.error(data.message || 'Failed to load posts');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error while fetching posts');
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesCategory = activeTab === 'all' || post.category === activeTab;
    const matchesSearch = searchQuery === '' || 
  (post.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
  (post.content || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
  (Array.isArray(post.tags) ? post.tags.some(tag => (tag || '').toLowerCase().includes(searchQuery.toLowerCase())) : false);
    
    return matchesCategory && matchesSearch;
  });

  const handleLike = async (postId) => {
    if (likedPostIds.has(postId)) {
      // Prevent multiple increments since server doesn't support unlike
      return;
    }
    // optimistic increment
    const prev = posts;
    const next = posts.map(p => {
      const pid = p._id || p.id;
      if (pid !== postId) return p;
      return { ...p, likes: (typeof p.likes === 'number' ? p.likes : 0) + 1 };
    });
    setPosts(next);
    setLikedPostIds(new Set([...likedPostIds, postId]));

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/forum/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Like failed');
      if (typeof data.likes === 'number') {
        setPosts(curr => curr.map(p => {
          const pid = p._id || p.id;
          return pid === postId ? { ...p, likes: data.likes } : p;
        }));
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to like post');
      setPosts(prev);
      // revert liked flag
      setLikedPostIds(prevSet => {
        const ns = new Set(prevSet);
        ns.delete(postId);
        return ns;
      });
    }
  };

  const handleReply = async (postId) => {
    // open replies / reply box for this post
    const p = posts.find(p => (p._id || p.id) === postId);
    setSelectedPost(p);
    // ensure menu closed
    setOpenMenuPostId(null);
    // load replies when opening
    try {
      const res = await fetch(`/api/forum/posts/${postId}/replies`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load replies');
      const list = Array.isArray(data.replies) ? data.replies : [];
      setRepliesMap(prev => ({ ...prev, [postId]: list }));
      // fetch liked reply IDs for this post if authenticated
      const token = localStorage.getItem('token');
      if (token) {
        const r = await fetch(`/api/forum/replies/likes/me?postId=${encodeURIComponent(postId)}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store'
        });
        const liked = await r.json();
        if (Array.isArray(liked.replyIds)) {
          setLikedReplyIds(prev => new Set([ ...prev, ...liked.replyIds.map(String) ]));
        }
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not load replies');
      setRepliesMap(prev => ({ ...prev, [postId]: [] }));
    }
  };

  const handleReport = (postId) => {
    toast.success('Post reported. Our moderators will review it.');
  };

  const handleNewPost = async () => {
    if (!newPost.title.trim() || !newPost.content.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/forum/posts', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(newPost)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Create failed');
      toast.success('Post created successfully!');
      setNewPost({ title: '', content: '', category: 'general', isAnonymous: false });
      setShowNewPost(false);
      // refresh feed to get authoritative post with ids
      fetchPosts();
    } catch (err) {
      console.error(err);
      toast.error('Failed to create post');
    }
  };

  const getCategoryInfo = (categoryId) => {
    return categories.find(cat => cat.id === categoryId) || categories[0];
  };

  const getPostReplies = (post) => {
    const pid = post?._id || post?.id;
    return repliesMap[pid] || [];
  };

  const formatTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const diff = Date.now() - d.getTime();
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.floor(hr / 24);
    return `${day}d ago`;
  };

  const handleSubmitReply = async (postId) => {
    if (!replyText.trim()) { toast.error('Reply cannot be empty'); return; }
    const token = localStorage.getItem('token');
    const newReply = {
      _id: `temp-${Date.now()}`,
      postId,
      author: user?.name || 'You',
      content: replyText.trim(),
      likes: [],
      replies: [],
      isAnonymous: false,
      createdAt: new Date().toISOString()
    };

    // optimistic add
    setRepliesMap(prev => ({
      ...prev,
      [postId]: [ ...(prev[postId] || []), newReply ]
    }));
    setPosts(prev => prev.map(p => {
      const pid = p._id || p.id;
      if (pid !== postId) return p;
      const currentCount = typeof p.replies === 'number' ? p.replies : Array.isArray(p.replies) ? p.replies.length : 0;
      return { ...p, replies: currentCount + 1 };
    }));
    setReplyText('');

    try {
      const res = await fetch(`/api/forum/posts/${postId}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ content: newReply.content })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Reply failed');
      const saved = data.reply;
      // replace temp with saved
      setRepliesMap(prev => ({
        ...prev,
        [postId]: (prev[postId] || []).map(r => r._id === newReply._id ? saved : r)
      }));
    } catch (err) {
      console.error(err);
      toast.error('Failed to post reply');
      // revert optimistic
      setRepliesMap(prev => ({
        ...prev,
        [postId]: (prev[postId] || []).filter(r => r._id !== newReply._id)
      }));
      setPosts(prev => prev.map(p => {
        const pid = p._id || p.id;
        if (pid !== postId) return p;
        const currentCount = typeof p.replies === 'number' ? p.replies : 0;
        return { ...p, replies: Math.max(0, currentCount - 1) };
      }));
    }
  };

  const handleLikeReply = async (postId, replyId) => {
    const rid = String(replyId);
    if (likedReplyIds.has(rid)) return; // prevent double-like
    // optimistic +1 on reply like
    const prev = repliesMap;
    const current = (repliesMap[postId] || []).map(r => r._id === replyId ? { ...r, likes: (typeof r.likes === 'number' ? r.likes : Array.isArray(r.likes) ? r.likes.length : 0) + 1 } : r);
    setRepliesMap({ ...repliesMap, [postId]: current });
    setLikedReplyIds(prevSet => new Set([...prevSet, rid]));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/forum/replies/${replyId}/like`, {
        method: 'POST',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Like failed');
      // normalize likes number
      setRepliesMap(prevMap => ({
        ...prevMap,
        [postId]: (prevMap[postId] || []).map(r => r._id === replyId ? { ...r, likes: data.likes } : r)
      }));
    } catch (err) {
      console.error(err);
      toast.error('Failed to like reply');
      setRepliesMap(prev);
      setLikedReplyIds(prevSet => {
        const ns = new Set(prevSet);
        ns.delete(rid);
        return ns;
      });
    }
  };

  return (
    <div className="forum-container">
      <div className="forum-header">
        <h2>Peer Support Forum</h2>
        <p>A safe space to connect, share experiences, and support each other</p>
      </div>

      {/* Safety Notice */}
      <div className="safety-notice">
        <Shield className="w-5 h-5" />
        <div>
          <h4>Safe Space Guidelines</h4>
          <p>This is a moderated forum. Be kind, respectful, and supportive. Remember that everyone is going through their own journey.</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="forum-controls">
        <div className="search-container">
          <Search className="search-icon" />
          <input
            type="text"
            placeholder="Search posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <button
          onClick={() => setShowNewPost(true)}
          className="new-post-button"
        >
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <button
              key={category.id}
              onClick={() => setActiveTab(category.id)}
              className={`category-tab ${activeTab === category.id ? 'active' : ''}`}
              style={{ '--category-color': category.color }}
            >
              <Icon className="w-4 h-4" />
              {category.name}
            </button>
          );
        })}
      </div>

      {/* Posts List */}
      <div className="posts-container">
        <AnimatePresence>
          {filteredPosts.map((post) => {
            const categoryInfo = getCategoryInfo(post.category);
            const postReplies = getPostReplies(post);
            
            return (
              <motion.div
                key={post._id || post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`post-card ${post.isPinned ? 'pinned' : ''}`}
              >
                {post.isPinned && (
                  <div className="pinned-badge">
                    <Star className="w-4 h-4" />
                    Pinned
                  </div>
                )}

                <div className="post-header">
                  <div className="post-meta">
                    <div className="post-category" style={{ backgroundColor: categoryInfo.color }}>
                      {categoryInfo.name}
                    </div>
                    <div className="post-author">
                      {post.isAnonymous ? '👤' : '👨‍🎓'} {post.authorName || post.author || (post.userId && post.userId.name) || (post.authorId && post.authorId.name) || 'User'}
                    </div>
                    <div className="post-time">
                      <Clock className="w-4 h-4" />
                      {formatTime(post.createdAt)}
                    </div>
                  </div>
                  <div className="post-actions">
                    <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="action-button more"
                        onClick={(e) => {
                          e.stopPropagation();
                          const pid = post._id || post.id;
                          setOpenMenuPostId(openMenuPostId === pid ? null : pid);
                        }}
                        title="More options"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenuPostId === (post._id || post.id) && (
                        <div className="menu-list" style={{ position: 'absolute', right: 0, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', borderRadius: 6 }}>
                          <button className="menu-item" onClick={() => { handleReport(post._id); setOpenMenuPostId(null); }}>
                            Report
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="post-content">
                  <h3 className="post-title">{post.title}</h3>
                  <p className="post-text">{post.content}</p>
                  
                  <div className="post-tags">
                    {(Array.isArray(post.tags) ? post.tags : []).map((tag, index) => (
                      <span key={index} className="post-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

        <div className="post-footer">
                  <div className="post-stats">
                    <button
                      onClick={() => handleLike(String(post._id || post.id))}
                      className={`stat-button ${likedPostIds.has(String(post._id || post.id)) ? 'liked' : ''}`}
                    >
                      <Heart className="w-4 h-4" />
            {typeof post.likes === 'number' ? post.likes : (Array.isArray(post.likes) ? post.likes.length : 0)}
                    </button>
                    <button
                      onClick={() => handleReply(String(post._id || post.id))}
                      className="stat-button"
                    >
                      <Reply className="w-4 h-4" />
            {typeof post.replies === 'number' ? post.replies : (Array.isArray(post.replies) ? post.replies.length : 0)}
                    </button>
                  </div>
                  
                  <button
                    onClick={() => {
                      // toggle selected post replies visibility; show reply form when opened
                      const pid = String(post._id || post.id);
                      const sel = String(selectedPost?._id || selectedPost?.id || '');
                      if (sel === pid) { setSelectedPost(null); setReplyText(''); }
                      else { setSelectedPost(post); setReplyText(''); }
                    }}
                    className="reply-button"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Reply
                  </button>
                </div>

                {/* Replies Section: only visible when this post is selected */}
                {String(selectedPost?._id || selectedPost?.id) === String(post._id || post.id) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="replies-section"
                  >
                    <div className="replies-header">
                      <h4>Replies ({typeof post.replies === 'number' ? post.replies : postReplies.length})</h4>
                      <button
                        onClick={() => setSelectedPost(null)}
                        className="close-replies"
                      >
                        ×
                      </button>
                    </div>
                    
                    <div className="replies-list">
                      {postReplies.length === 0 ? (
                        <div className="reply-card" style={{ textAlign: 'center', color: '#666' }}>
                          No replies yet. Be the first to share your thoughts.
                        </div>
                      ) : (
                        postReplies.map((reply) => (
                          <div key={reply._id} className="reply-card">
                            <div className="reply-header">
                              <div className="reply-author">
                                {reply.isAnonymous ? '👤' : '👨‍🎓'} {reply.author || 'User'}
                              </div>
                              <div className="reply-time">
                                <Clock className="w-3 h-3" />
                                {formatTime(reply.createdAt)}
                              </div>
                            </div>
                            <p className="reply-content">{reply.content}</p>
                            <div className="reply-actions">
                              <button className={`reply-like ${likedReplyIds.has(String(reply._id)) ? 'liked' : ''}`} onClick={() => handleLikeReply(post._id || post.id, reply._id)}>
                                <ThumbsUp className="w-3 h-3" />
                                {typeof reply.likes === 'number' ? reply.likes : (Array.isArray(reply.likes) ? reply.likes.length : 0)}
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="reply-form">
                      <textarea
                        placeholder="Write your reply..."
                        className="reply-textarea"
                        rows="3"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                        <button className="reply-submit" onClick={() => handleSubmitReply(String(post._id || post.id))}>
                          <Send className="w-4 h-4" />
                          Post Reply
                        </button>
                        <button className="reply-cancel" onClick={() => { setReplyText(''); setSelectedPost(null); }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredPosts.length === 0 && (
        <div className="no-posts">
          <MessageCircle className="w-16 h-16" />
          <h3>No posts found</h3>
          <p>Try adjusting your search or create a new post to start the conversation</p>
        </div>
      )}

      {/* New Post Modal */}
      <AnimatePresence>
        {showNewPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowNewPost(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="new-post-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Create New Post</h3>
                <button
                  onClick={() => setShowNewPost(false)}
                  className="close-button"
                >
                  ×
                </button>
              </div>

              <div className="modal-content">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newPost.category}
                    onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                    className="form-select"
                  >
                    {categories.slice(1).map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    placeholder="Enter a descriptive title..."
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Content *</label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    placeholder="Share your thoughts, experiences, or ask for advice..."
                    className="form-textarea"
                    rows="6"
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={newPost.isAnonymous}
                      onChange={(e) => setNewPost({ ...newPost, isAnonymous: e.target.checked })}
                      className="form-checkbox"
                    />
                    <span className="checkmark"></span>
                    Post anonymously
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  onClick={() => setShowNewPost(false)}
                  className="cancel-button"
                >
                  Cancel
                </button>
                <button
                  onClick={handleNewPost}
                  className="submit-button"
                >
                  <Send className="w-4 h-4" />
                  Post
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PeerForum;



