import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const parseJsonSafe = async (res) => {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: `Unexpected response (${res.status}) from ${API_BASE}` };
  }
};

const BlogManagement = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Search & Pagination States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);

  // Form & Modal States
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // Input Fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('Draft');
  const [coverImage, setCoverImage] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState(''); // input comma-separated

  const navigate = useNavigate();
  const textareaRef = useRef(null);

  const fetchBlogs = async () => {
    const token = localStorage.getItem('shrix_admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/blogs?search=${search}&status=${statusFilter}&page=${page}&limit=5`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await parseJsonSafe(res);

      if (!res.ok) {
        throw new Error(data.message || 'Failed to retrieve blog posts.');
      }

      setBlogs(data.blogs || []);
      setTotalPages(data.pages || 1);
      setTotalBlogs(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [search, statusFilter, page, navigate]);

  // Auto-generate slug from title
  const handleTitleChange = (val) => {
    setTitle(val);
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // remove non-word chars
      .replace(/[\s_-]+/g, '-') // replace spaces/underscores with single dash
      .replace(/^-+|-+$/g, ''); // trim starting/ending dashes
    setSlug(generatedSlug);
  };

  // Convert Cover Image to Base64
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Cover image size must be less than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleOpenCreate = () => {
    setEditMode(false);
    setSelectedId(null);
    setTitle('');
    setSlug('');
    setContent('');
    setStatus('Draft');
    setCoverImage('');
    setSeoTitle('');
    setSeoDescription('');
    setSeoKeywords('');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleOpenEdit = (blog) => {
    setEditMode(true);
    setSelectedId(blog._id);
    setTitle(blog.title);
    setSlug(blog.slug);
    setContent(blog.content);
    setStatus(blog.status);
    setCoverImage(blog.coverImage || '');
    setSeoTitle(blog.seoTitle || '');
    setSeoDescription(blog.seoDescription || '');
    setSeoKeywords(blog.seoKeywords ? blog.seoKeywords.join(', ') : '');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  // Text formatting helpers for lightweight rich text editor
  const insertText = (before, after = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selection = textarea.value.substring(start, end);
    const replacement = before + selection + after;

    const newContent = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    setContent(newContent);

    // Refocus
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selection.length);
    }, 50);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = localStorage.getItem('shrix_admin_token');
    const url = editMode ? `${API_BASE}/admin/blogs/${selectedId}` : `${API_BASE}/admin/blogs`;
    const method = editMode ? 'PUT' : 'POST';

    // Parse keywords
    const keywordsArr = seoKeywords
      .split(',')
      .map(k => k.trim())
      .filter(Boolean);

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          slug,
          content,
          status,
          coverImage,
          seoTitle,
          seoDescription,
          seoKeywords: keywordsArr
        })
      });

      const data = await parseJsonSafe(res);

      if (!res.ok) {
        throw new Error(data.message || 'Operation failed');
      }

      setSuccess(editMode ? 'Blog post updated successfully!' : 'New blog post published successfully!');
      setShowModal(false);
      fetchBlogs();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this blog post?')) return;
    
    setError('');
    setSuccess('');
    const token = localStorage.getItem('shrix_admin_token');

    try {
      const res = await fetch(`${API_BASE}/admin/blogs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await parseJsonSafe(res);

      if (!res.ok) {
        throw new Error(data.message || 'Delete operation failed');
      }

      setSuccess('Blog post deleted successfully!');
      fetchBlogs();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {success && (
        <div style={{ background: 'rgba(46,160,67,0.15)', border: '1px solid rgba(46,160,67,0.4)', color: '#56d364', padding: '1rem', borderRadius: '8px' }}>
          ✓ {success}
        </div>
      )}

      {error && (
        <div style={{ background: 'rgba(248,81,73,0.15)', border: '1px solid rgba(248,81,73,0.4)', color: '#ff7b72', padding: '1rem', borderRadius: '8px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Filter Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap',
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '12px',
        padding: '1rem'
      }}>
        <div style={{ display: 'flex', gap: '0.75rem', flex: 1, minWidth: '280px' }}>
          <input
            type="text"
            placeholder="🔍 Search blogs by title..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{
              flex: 1,
              background: '#0d1117',
              border: '1px solid #30363d',
              borderRadius: '8px',
              color: '#fff',
              padding: '0.5rem 0.8rem',
              fontSize: '0.85rem',
              outline: 'none'
            }}
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            style={{
              background: '#0d1117',
              border: '1px solid #30363d',
              borderRadius: '8px',
              color: '#fff',
              padding: '0.5rem 0.5rem',
              fontSize: '0.85rem',
              outline: 'none'
            }}
          >
            <option value="">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <button
          onClick={handleOpenCreate}
          style={{
            background: '#28a745',
            color: '#fff',
            border: 'none',
            padding: '0.55rem 1.2rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.85rem'
          }}
        >
          ✍️ Compose Blog
        </button>
      </div>

      {/* Blogs Table */}
      <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
        {loading ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '2rem' }}>Loading posts...</div>
        ) : blogs.length === 0 ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '2rem' }}>No blog posts matching filters.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                    <th style={{ padding: '0.8rem 1rem' }}>Cover</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Title & Slug</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Author</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Created</th>
                    <th style={{ padding: '0.8rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((b) => (
                    <tr key={b._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                      <td style={{ padding: '0.8rem 1rem' }}>
                        {b.coverImage ? (
                          <img src={b.coverImage} alt={b.title} style={{ width: '50px', height: '35px', borderRadius: '4px', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '50px', height: '35px', borderRadius: '4px', background: '#30363d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#8b949e' }}>No image</div>
                        )}
                      </td>
                      <td style={{ padding: '0.8rem 1rem' }}>
                        <strong style={{ color: '#fff', fontSize: '0.95rem' }}>{b.title}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: '2px' }}>/{b.slug}</div>
                      </td>
                      <td style={{ padding: '0.8rem 1rem' }}>{b.author ? b.author.name : 'Unknown Author'}</td>
                      <td style={{ padding: '0.8rem 1rem' }}>
                        <span style={{
                          background: b.status === 'Published' ? 'rgba(46,160,67,0.15)' : 'rgba(210,153,34,0.15)',
                          color: b.status === 'Published' ? '#56d364' : '#d29922',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold'
                        }}>{b.status}</span>
                      </td>
                      <td style={{ padding: '0.8rem 1rem', color: '#8b949e' }}>{new Date(b.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '0.8rem 1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', minHeight: '60px', alignItems: 'center' }}>
                        <button
                          onClick={() => handleOpenEdit(b)}
                          style={smallBtnStyle('#58a6ff', 'rgba(88,166,255,0.1)')}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(b._id)}
                          style={smallBtnStyle('#ff7b72', 'rgba(248,81,73,0.1)')}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', borderTop: '1px solid #30363d', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>Showing page {page} of {totalPages} ({totalBlogs} blogs total)</span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    style={{ background: '#21262d', border: '1px solid #30363d', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: page === 1 ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}
                  >
                    Previous
                  </button>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    style={{ background: '#21262d', border: '1px solid #30363d', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: page === totalPages ? 'not-allowed' : 'pointer', fontSize: '0.8rem' }}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Editor Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 200,
          padding: '1rem'
        }}>
          <div style={{
            background: '#161b22',
            border: '1px solid #30363d',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '850px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            color: '#fff',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{editMode ? 'Edit Blog Publication' : 'Compose Blog Publication'}</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Article Title</label>
                  <input type="text" value={title} onChange={(e) => handleTitleChange(e.target.value)} required style={inputStyle} placeholder="Enter catchy title..." />
                </div>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>URL Slug (Auto-generated)</label>
                  <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} required style={inputStyle} placeholder="url-slug-format" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Publishing Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} style={selectStyle}>
                    <option value="Draft">Draft / Private</option>
                    <option value="Published">Publish Live 🚀</option>
                  </select>
                </div>
                
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Cover Image (Format: JPG/PNG, Max 2MB)</label>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} id="blog-image-picker" />
                    <label htmlFor="blog-image-picker" style={{ background: '#21262d', border: '1px solid #30363d', padding: '0.55rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                      📸 Select Image
                    </label>
                    {coverImage && (
                      <div style={{ position: 'relative' }}>
                        <img src={coverImage} alt="Thumbnail preview" style={{ width: '60px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                        <button type="button" onClick={() => setCoverImage('')} style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#da3633', border: 'none', borderRadius: '50%', width: '16px', height: '16px', color: '#fff', fontSize: '0.6rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Rich Text Markdown Formatting Helpers */}
              <div style={inputGroupStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={labelStyle}>Article Body Content</label>
                  {/* Formatting Buttons */}
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button type="button" onClick={() => insertText('### ', '\n')} style={formatBtnStyle} title="Header 3">H3</button>
                    <button type="button" onClick={() => insertText('**', '**')} style={formatBtnStyle} title="Bold text">B</button>
                    <button type="button" onClick={() => insertText('*', '*')} style={formatBtnStyle} title="Italics text">I</button>
                    <button type="button" onClick={() => insertText('[', '](url)')} style={formatBtnStyle} title="Link">🔗</button>
                    <button type="button" onClick={() => insertText('- ', '\n')} style={formatBtnStyle} title="Bullet List">List</button>
                  </div>
                </div>
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows="10"
                  placeholder="Draft your blog using markdown formatting tags here..."
                  style={{
                    ...inputStyle,
                    fontFamily: 'Courier New, Courier, monospace',
                    lineHeight: '1.5',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* Blog SEO Section */}
              <div style={{ borderTop: '1px solid #30363d', paddingTop: '1rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '0.95rem', color: '#58a6ff', fontWeight: 600 }}>SEO Optimization Metadata</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={inputGroupStyle}>
                    <label style={labelStyle}>Custom SEO Title (Fallback: Title)</label>
                    <input type="text" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} style={inputStyle} placeholder="Custom Google title..." />
                  </div>
                  <div style={inputGroupStyle}>
                    <label style={labelStyle}>Keywords (Comma-separated)</label>
                    <input type="text" value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} style={inputStyle} placeholder="javascript, web development, shrix" />
                  </div>
                </div>

                <div style={inputGroupStyle}>
                  <label style={labelStyle}>SEO Meta Description</label>
                  <textarea value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} rows="2" style={inputStyle} placeholder="Google preview description snippet (Max 160 characters)..." maxLength="160" />
                </div>
              </div>

              <button
                type="submit"
                style={{
                  background: '#28a745',
                  color: '#fff',
                  border: 'none',
                  padding: '0.8rem',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  marginTop: '0.5rem'
                }}
              >
                {editMode ? 'Save Blog Changes' : 'Publish Blog Post 🚀'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const smallBtnStyle = (color, bg) => ({
  background: bg,
  color: color,
  border: `1px solid ${color}50`,
  padding: '0.35rem 0.7rem',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '0.75rem',
  fontWeight: 600,
  transition: 'all 0.2s ease',
  outline: 'none'
});

const formatBtnStyle = {
  background: '#21262d',
  border: '1px solid #30363d',
  color: '#c9d1d9',
  padding: '2px 8px',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '0.75rem',
  fontWeight: 600
};

const inputGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.35rem'
};

const labelStyle = {
  fontSize: '0.8rem',
  color: '#8b949e',
  fontWeight: 500
};

const inputStyle = {
  background: '#0d1117',
  border: '1px solid #30363d',
  borderRadius: '8px',
  color: '#fff',
  padding: '0.65rem 0.8rem',
  fontSize: '0.9rem',
  outline: 'none'
};

const selectStyle = {
  ...inputStyle,
  padding: '0.65rem 0.5rem'
};

export default BlogManagement;
