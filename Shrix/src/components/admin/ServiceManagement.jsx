import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const ICON_OPTIONS = ['💻', '🌐', '📱', '🛡️', '📊', '🎨', '⚙️', '🚀', '📈', '🤖', '☁️', '🔧', '📡', '🗄️', '🔐', '💡'];

const ServiceManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('💻');
  const [features, setFeatures] = useState('');
  const [status, setStatus] = useState('Active');

  const navigate = useNavigate();

  const getToken = () => {
    const token = localStorage.getItem('shrix_admin_token');
    if (!token) {
      navigate('/admin/login');
      return null;
    }
    return token;
  };

  const fetchServices = async () => {
    const token = getToken();
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/admin/services`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch services');

      const data = await res.json();
      setServices(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openCreateModal = () => {
    setEditingService(null);
    setTitle('');
    setDescription('');
    setIcon('💻');
    setFeatures('');
    setStatus('Active');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setTitle(service.title);
    setDescription(service.description);
    setIcon(service.icon);
    setFeatures(service.features ? service.features.join(', ') : '');
    setStatus(service.status);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = getToken();
    if (!token) return;

    if (!title.trim() || !description.trim()) {
      setError('Title and description are required.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      icon,
      features: features.split(',').map(f => f.trim()).filter(f => f),
      status
    };

    try {
      const url = editingService
        ? `${API_BASE}/admin/services/${editingService._id}`
        : `${API_BASE}/admin/services`;

      const res = await fetch(url, {
        method: editingService ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Operation failed');

      setSuccess(editingService ? 'Service updated successfully!' : 'Service created successfully!');
      setShowModal(false);
      fetchServices();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, serviceTitle) => {
    if (!window.confirm(`Delete service "${serviceTitle}"? This action cannot be undone.`)) return;

    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE}/admin/services/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Delete failed');

      setSuccess(`Service "${serviceTitle}" deleted.`);
      fetchServices();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {success && (
        <div style={alertStyle('#2ea043', '#56d364')}>✓ {success}</div>
      )}
      {error && (
        <div style={alertStyle('#f85149', '#ff7b72')}>⚠️ {error}</div>
      )}

      {/* Header with Create Button */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '12px',
        padding: '1.25rem 1.5rem'
      }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>
            Services Configuration
          </h3>
          <p style={{ color: '#8b949e', fontSize: '0.8rem', margin: '4px 0 0' }}>
            Manage the services displayed on the public website. {services.length} service{services.length !== 1 ? 's' : ''} registered.
          </p>
        </div>
        <button onClick={openCreateModal} style={primaryBtnStyle}>
          ➕ Add Service
        </button>
      </div>

      {/* Service Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1rem'
      }}>
        {loading ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '3rem', gridColumn: '1 / -1' }}>
            Loading services...
          </div>
        ) : services.length === 0 ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '3rem', gridColumn: '1 / -1' }}>
            No services configured yet. Click "Add Service" to begin.
          </div>
        ) : (
          services.map((s) => (
            <div key={s._id} style={{
              background: '#161b22',
              border: '1px solid #30363d',
              borderRadius: '12px',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              transition: 'border-color 0.2s ease',
              position: 'relative'
            }}>
              {/* Status Badge */}
              <div style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: s.status === 'Active' ? 'rgba(46,160,67,0.15)' : 'rgba(139,148,158,0.15)',
                color: s.status === 'Active' ? '#56d364' : '#8b949e',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.3px'
              }}>
                {s.status === 'Active' ? '● Active' : '○ Inactive'}
              </div>

              {/* Icon & Title */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: 'rgba(88,166,255,0.1)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  flexShrink: 0
                }}>
                  {s.icon}
                </div>
                <h4 style={{ color: '#fff', fontSize: '1.05rem', fontWeight: 700, margin: 0, paddingRight: '60px' }}>
                  {s.title}
                </h4>
              </div>

              {/* Description */}
              <p style={{
                color: '#8b949e',
                fontSize: '0.85rem',
                lineHeight: '1.5',
                margin: 0,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
                {s.description}
              </p>

              {/* Features */}
              {s.features && s.features.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {s.features.slice(0, 5).map((f, i) => (
                    <span key={i} style={{
                      background: 'rgba(88,166,255,0.08)',
                      color: '#58a6ff',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 600
                    }}>
                      {f}
                    </span>
                  ))}
                  {s.features.length > 5 && (
                    <span style={{ color: '#6e7681', fontSize: '0.7rem', fontWeight: 600, padding: '2px 4px' }}>
                      +{s.features.length - 5} more
                    </span>
                  )}
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid #21262d' }}>
                <button onClick={() => openEditModal(s)} style={smallBtnStyle('#58a6ff', 'rgba(88,166,255,0.1)')}>
                  ✏️ Edit
                </button>
                <button onClick={() => handleDelete(s._id, s.title)} style={smallBtnStyle('#f85149', 'rgba(248,81,73,0.1)')}>
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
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
            maxWidth: '600px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            color: '#fff',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                {editingService ? '✏️ Edit Service' : '➕ Create New Service'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Icon Picker */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Service Icon</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {ICON_OPTIONS.map((ic) => (
                    <button
                      type="button"
                      key={ic}
                      onClick={() => setIcon(ic)}
                      style={{
                        width: '40px',
                        height: '40px',
                        fontSize: '1.2rem',
                        background: icon === ic ? 'rgba(88,166,255,0.2)' : '#0d1117',
                        border: icon === ic ? '2px solid #58a6ff' : '1px solid #30363d',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Service Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Fullstack Web Development"
                  style={inputStyle}
                  required
                />
              </div>

              {/* Description */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Description *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed description of the service offering..."
                  rows="4"
                  style={inputStyle}
                  required
                />
              </div>

              {/* Features (comma-separated) */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Key Features (comma-separated)</label>
                <input
                  type="text"
                  value={features}
                  onChange={(e) => setFeatures(e.target.value)}
                  placeholder="e.g., React, Node.js, MongoDB, REST APIs"
                  style={inputStyle}
                />
                <span style={{ fontSize: '0.7rem', color: '#6e7681' }}>
                  Separate each feature with a comma
                </span>
              </div>

              {/* Status */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Visibility Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} style={selectStyle}>
                  <option value="Active">Active — Visible on website</option>
                  <option value="Inactive">Inactive — Hidden from website</option>
                </select>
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
                marginTop: '0.5rem',
                transition: 'opacity 0.2s ease'
              }}>
                {editingService ? '💾 Save Changes' : '🚀 Create Service'}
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
  transition: 'opacity 0.2s ease',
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
  transition: 'all 0.2s ease',
  outline: 'none'
});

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

export default ServiceManagement;
