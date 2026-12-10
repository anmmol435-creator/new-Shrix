import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../config/api';

// All possible page routes on the public site
const PAGE_ROUTES = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About Us' },
  { path: '/contact', label: 'Contact' },
  { path: '/internship', label: 'Internship' },
  { path: '/python-course', label: 'Python Course' },
  { path: '/javascript-fullstack', label: 'JavaScript Fullstack' },
  { path: '/cpp-training', label: 'C++ Training' },
  { path: '/salesforce-training', label: 'Salesforce Training' },
  { path: '/services', label: 'Software Development' },
  { path: '/crm', label: 'CRM Solutions' },
  { path: '/marketing', label: 'Digital Marketing' },
  { path: '/consulting', label: 'IT Consulting' },
  { path: '/uiux-design', label: 'UI/UX Design' },
  { path: '/register', label: 'Registration / Enroll' }
];

const SeoManagement = () => {
  const [seoEntries, setSeoEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Edit form state
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [pagePath, setPagePath] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState([]);

  const navigate = useNavigate();

  const getToken = () => {
    const token = localStorage.getItem('shrix_admin_token');
    if (!token) {
      navigate('/admin/login');
      return null;
    }
    return token;
  };

  const fetchSeoEntries = async () => {
    const token = getToken();
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/admin/seo`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch SEO settings');

      const data = await res.json();
      setSeoEntries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeoEntries();
  }, []);

  const getPageLabel = (path) => {
    const found = PAGE_ROUTES.find(r => r.path === path);
    return found ? found.label : path;
  };

  const getConfiguredPaths = () => seoEntries.map(e => e.pagePath);

  const openCreateForm = () => {
    setEditingEntry(null);
    setPagePath('');
    setSeoTitle('');
    setSeoDescription('');
    setKeywords([]);
    setKeywordInput('');
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const openEditForm = (entry) => {
    setEditingEntry(entry);
    setPagePath(entry.pagePath);
    setSeoTitle(entry.title);
    setSeoDescription(entry.description);
    setKeywords(entry.keywords || []);
    setKeywordInput('');
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const handleAddKeyword = () => {
    const kw = keywordInput.trim().toLowerCase();
    if (kw && !keywords.includes(kw)) {
      setKeywords([...keywords, kw]);
    }
    setKeywordInput('');
  };

  const handleRemoveKeyword = (kw) => {
    setKeywords(keywords.filter(k => k !== kw));
  };

  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = getToken();
    if (!token) return;

    if (!pagePath || !seoTitle.trim() || !seoDescription.trim()) {
      setError('Page path, title, and description are all required.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/seo`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          pagePath,
          title: seoTitle.trim(),
          description: seoDescription.trim(),
          keywords
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save SEO settings');

      setSuccess(`SEO settings for "${getPageLabel(pagePath)}" saved successfully!`);
      setShowForm(false);
      fetchSeoEntries();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (entry) => {
    if (deletingId || !window.confirm(`Are you sure you want to delete SEO settings for "${getPageLabel(entry.pagePath)}"?`)) {
      return;
    }

    setError('');
    setSuccess('');
    setDeletingId(entry._id);

    const token = getToken();
    if (!token) {
      setDeletingId(null);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/seo/${entry._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) throw new Error(data.message || 'Failed to delete SEO settings');

      setSuccess(`SEO settings for "${getPageLabel(entry.pagePath)}" deleted successfully!`);
      fetchSeoEntries();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Calculate coverage
  const configuredCount = seoEntries.length;
  const totalCount = PAGE_ROUTES.length;
  const coveragePercent = Math.round((configuredCount / totalCount) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {success && (
        <div style={alertStyle('#2ea043', '#56d364')}>✓ {success}</div>
      )}
      {error && (
        <div style={alertStyle('#f85149', '#ff7b72')}>⚠️ {error}</div>
      )}

      {/* Header + Coverage Indicator */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '12px',
        padding: '1.25rem 1.5rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>
            🔍 SEO Metadata Manager
          </h3>
          <p style={{ color: '#8b949e', fontSize: '0.8rem', margin: '4px 0 0' }}>
            Configure title tags, meta descriptions, and keywords per page.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Coverage Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>
              Coverage: {configuredCount}/{totalCount} pages ({coveragePercent}%)
            </span>
            <div style={{
              width: '160px',
              height: '6px',
              background: '#21262d',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${coveragePercent}%`,
                height: '100%',
                background: coveragePercent === 100 ? '#56d364' : coveragePercent >= 50 ? '#d29922' : '#f85149',
                borderRadius: '3px',
                transition: 'width 0.5s ease'
              }} />
            </div>
          </div>
          <button onClick={openCreateForm} style={primaryBtnStyle}>
            ➕ Add SEO Entry
          </button>
        </div>
      </div>

      {/* SEO Entries Table */}
      <div style={{
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '12px',
        padding: '1.5rem',
        overflowX: 'auto'
      }}>
        {loading ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '2rem' }}>Loading SEO settings...</div>
        ) : seoEntries.length === 0 ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '2rem' }}>
            No SEO metadata configured yet. Click "Add SEO Entry" to start optimizing your pages.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                <th style={thStyle}>Page</th>
                <th style={thStyle}>Title Tag</th>
                <th style={thStyle}>Meta Description</th>
                <th style={thStyle}>Keywords</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {seoEntries.map((entry) => (
                <tr key={entry._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{getPageLabel(entry.pagePath)}</strong>
                      <code style={{ fontSize: '0.7rem', color: '#6e7681', background: '#0d1117', padding: '1px 4px', borderRadius: '3px' }}>
                        {entry.pagePath}
                      </code>
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      color: entry.title.length > 60 ? '#f85149' : '#c9d1d9',
                      fontSize: '0.85rem'
                    }}>
                      {entry.title}
                    </span>
                    <div style={{ fontSize: '0.7rem', color: '#6e7681', marginTop: '2px' }}>
                      {entry.title.length}/60 chars
                    </div>
                  </td>
                  <td style={{ ...tdStyle, maxWidth: '250px' }}>
                    <span style={{
                      color: entry.description.length > 160 ? '#f85149' : '#c9d1d9',
                      fontSize: '0.8rem',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {entry.description}
                    </span>
                    <div style={{ fontSize: '0.7rem', color: '#6e7681', marginTop: '2px' }}>
                      {entry.description.length}/160 chars
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {(entry.keywords || []).slice(0, 4).map((kw, i) => (
                        <span key={i} style={tagStyle}>{kw}</span>
                      ))}
                      {(entry.keywords || []).length > 4 && (
                        <span style={{ color: '#6e7681', fontSize: '0.7rem' }}>
                          +{entry.keywords.length - 4}
                        </span>
                      )}
                      {(!entry.keywords || entry.keywords.length === 0) && (
                        <span style={{ color: '#6e7681', fontSize: '0.75rem', fontStyle: 'italic' }}>None</span>
                      )}
                    </div>
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button onClick={() => openEditForm(entry)} style={smallBtnStyle('#58a6ff', 'rgba(88,166,255,0.1)')}>
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(entry)}
                      disabled={deletingId === entry._id}
                      style={{
                        ...smallBtnStyle('#ff7b72', 'rgba(248,81,73,0.1)'),
                        opacity: deletingId === entry._id ? 0.6 : 1,
                        cursor: deletingId === entry._id ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {deletingId === entry._id ? 'Deleting...' : '🗑️ Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Unconfigured Pages Quick List */}
      {!loading && (
        (() => {
          const unconfigured = PAGE_ROUTES.filter(r => !getConfiguredPaths().includes(r.path));
          if (unconfigured.length === 0) return null;
          return (
            <div style={{
              background: '#161b22',
              border: '1px solid #30363d',
              borderRadius: '12px',
              padding: '1.25rem 1.5rem'
            }}>
              <h4 style={{ color: '#d29922', fontSize: '0.9rem', fontWeight: 600, margin: '0 0 0.75rem' }}>
                ⚠️ Pages Without SEO Configuration ({unconfigured.length})
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {unconfigured.map((route) => (
                  <button
                    key={route.path}
                    onClick={() => {
                      setEditingEntry(null);
                      setPagePath(route.path);
                      setSeoTitle(`${route.label} | Shrix Technologies`);
                      setSeoDescription('');
                      setKeywords([]);
                      setKeywordInput('');
                      setError('');
                      setSuccess('');
                      setShowForm(true);
                    }}
                    style={{
                      background: 'rgba(210,153,34,0.08)',
                      color: '#d29922',
                      border: '1px solid rgba(210,153,34,0.3)',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      fontWeight: 600
                    }}
                  >
                    ➕ {route.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })()
      )}

      {/* SEO Entry Form Modal */}
      {showForm && (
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
            maxWidth: '620px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            color: '#fff',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                {editingEntry ? '✏️ Edit SEO Settings' : '➕ Add SEO Entry'}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Page Path */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Target Page *</label>
                {editingEntry ? (
                  <div style={{
                    ...inputStyle,
                    background: '#21262d',
                    cursor: 'not-allowed',
                    opacity: 0.7
                  }}>
                    {getPageLabel(pagePath)} <code style={{ fontSize: '0.75rem', color: '#6e7681' }}>({pagePath})</code>
                  </div>
                ) : (
                  <select value={pagePath} onChange={(e) => setPagePath(e.target.value)} style={selectStyle} required>
                    <option value="">Select a page...</option>
                    {PAGE_ROUTES.map(r => (
                      <option key={r.path} value={r.path}>
                        {r.label} ({r.path})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Title Tag */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>
                  Title Tag * <span style={{ fontSize: '0.7rem', color: seoTitle.length > 60 ? '#f85149' : '#6e7681' }}>
                    ({seoTitle.length}/60 recommended)
                  </span>
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="e.g., Python Course in Chandigarh | Shrix Technologies"
                  style={inputStyle}
                  required
                />
              </div>

              {/* Meta Description */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>
                  Meta Description * <span style={{ fontSize: '0.7rem', color: seoDescription.length > 160 ? '#f85149' : '#6e7681' }}>
                    ({seoDescription.length}/160 recommended)
                  </span>
                </label>
                <textarea
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Compelling description for search engine results..."
                  rows="3"
                  style={inputStyle}
                  required
                />
              </div>

              {/* Keywords */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Keywords</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    placeholder="Type keyword and press Enter"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <button type="button" onClick={handleAddKeyword} style={{
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#c9d1d9',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.8rem'
                  }}>
                    Add
                  </button>
                </div>
                {keywords.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                    {keywords.map((kw, i) => (
                      <span key={i} style={{
                        ...tagStyle,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        {kw}
                        <button
                          type="button"
                          onClick={() => handleRemoveKeyword(kw)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#f85149',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            padding: 0,
                            lineHeight: 1
                          }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* SERP Preview */}
              <div style={{
                background: '#0d1117',
                border: '1px solid #30363d',
                borderRadius: '10px',
                padding: '1rem'
              }}>
                <label style={{ ...labelStyle, marginBottom: '0.5rem', display: 'block' }}>🔍 Google Search Preview</label>
                <div style={{ fontFamily: 'Arial, sans-serif' }}>
                  <div style={{ color: '#8ab4f8', fontSize: '1.05rem', fontWeight: 400, marginBottom: '2px', cursor: 'pointer' }}>
                    {seoTitle || 'Page Title Here'}
                  </div>
                  <div style={{ color: '#bdc1c6', fontSize: '0.8rem', marginBottom: '4px' }}>
                    shrixtechnologies.com{pagePath || '/'}
                  </div>
                  <div style={{ color: '#969ba1', fontSize: '0.82rem', lineHeight: '1.4' }}>
                    {seoDescription || 'Your meta description will appear here in search results...'}
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" style={{
                background: 'linear-gradient(135deg, #238636, #2ea043)',
                color: '#fff',
                border: 'none',
                padding: '0.85rem',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.95rem',
                marginTop: '0.25rem'
              }}>
                💾 Save SEO Configuration
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Shared Styles ──────────────────────────

const alertStyle = (borderColor, textColor) => ({
  background: `${borderColor}18`,
  border: `1px solid ${borderColor}66`,
  color: textColor,
  padding: '1rem',
  borderRadius: '8px'
});

const primaryBtnStyle = {
  background: 'linear-gradient(135deg, #238636, #2ea043)',
  color: '#fff',
  border: 'none',
  padding: '0.6rem 1.4rem',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 700,
  fontSize: '0.85rem',
  whiteSpace: 'nowrap'
};

const smallBtnStyle = (color, bg) => ({
  background: bg,
  color: color,
  border: `1px solid ${color}50`,
  padding: '0.4rem 0.8rem',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '0.75rem',
  fontWeight: 600,
  outline: 'none'
});

const tagStyle = {
  background: 'rgba(88,166,255,0.08)',
  color: '#58a6ff',
  padding: '2px 8px',
  borderRadius: '4px',
  fontSize: '0.7rem',
  fontWeight: 600
};

const thStyle = {
  padding: '0.8rem 1rem',
  fontSize: '0.8rem',
  fontWeight: 600
};

const tdStyle = {
  padding: '0.8rem 1rem'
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
  outline: 'none',
  fontFamily: 'inherit'
};

const selectStyle = {
  ...inputStyle,
  padding: '0.65rem 0.5rem'
};

export default SeoManagement;
