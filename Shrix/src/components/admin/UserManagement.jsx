import { useState, useEffect } from 'react';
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

const formatFetchError = (err, fallback) => {
  if (err instanceof TypeError || err?.message === 'Failed to fetch') {
    return `Failed to reach backend API (${API_BASE}). Ensure the backend server is running and VITE_API_BASE_URL is configured for production.`;
  }
  return err?.message || fallback;
};

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('shrix_admin_user') || 'null');
  } catch {
    return null;
  }
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const currentUser = getStoredUser();
  const isManager = currentUser?.role === 'Manager';
  const availableRoles = isManager ? ['Staff', 'Manager'] : ['Staff', 'Manager', 'Admin'];
  
  // Form States
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [salaryPassword, setSalaryPassword] = useState('');
  const [role, setRole] = useState('Staff');
  const [status, setStatus] = useState('Active');

  const navigate = useNavigate();

  const fetchUsers = async () => {
    const token = localStorage.getItem('shrix_admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setError('Access Denied: Admin or Manager authorization required.');
          return;
        }
        throw new Error('Failed to retrieve user accounts');
      }

      const data = await parseJsonSafe(res);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(formatFetchError(err, 'Failed to retrieve user accounts'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [navigate]);

  const handleOpenCreate = () => {
    setEditMode(false);
    setSelectedUser(null);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setSalaryPassword('');
    setRole('Staff');
    setStatus('Active');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleOpenEdit = (user) => {
    if (isManager && user.role === 'Admin') return;
    setEditMode(true);
    setSelectedUser(user);
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone || '');
    setPassword('');
    setSalaryPassword('');
    setRole(user.role);
    setStatus(user.status);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccess('');
    setSubmitting(true);

    const token = localStorage.getItem('shrix_admin_token');
    const url = editMode ? `${API_BASE}/admin/users/${selectedUser._id}` : `${API_BASE}/admin/users`;
    const method = editMode ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, email, phone, password, salaryPassword, role, status })
      });

      const data = await parseJsonSafe(res);

      if (!res.ok) {
        throw new Error(data.message || 'Operation failed');
      }

      setSuccess(editMode ? 'User details updated successfully!' : 'New staff account created successfully!');
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      setError(formatFetchError(err, 'Operation failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId || !window.confirm('Are you sure you want to permanently delete this user account?')) return;
    
    setError('');
    setSuccess('');
    setDeletingId(id);
    const token = localStorage.getItem('shrix_admin_token');

    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await parseJsonSafe(res);

      if (!res.ok) {
        throw new Error(data.message || 'Delete operation failed');
      }

      setSuccess('Staff account deleted successfully!');
      fetchUsers();
    } catch (err) {
      setError(formatFetchError(err, 'Delete operation failed'));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <div style={{ color: '#8b949e', textAlign: 'center', padding: '3rem' }}><h3>Fetching team credentials...</h3></div>;
  }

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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ color: '#8b949e', fontSize: '0.9rem' }}>Configure staff profiles, permission levels, and access credentials.</p>
        <button
          onClick={handleOpenCreate}
          style={{
            background: '#28a745',
            color: '#fff',
            border: 'none',
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.85rem'
          }}
        >
          ➕ Add Staff Account
        </button>
      </div>

      {/* Users Table */}
      <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                <th style={{ padding: '0.8rem 1rem' }}>Name</th>
                <th style={{ padding: '0.8rem 1rem' }}>Email Address</th>
                <th style={{ padding: '0.8rem 1rem' }}>Phone Number</th>
                <th style={{ padding: '0.8rem 1rem' }}>Role</th>
                <th style={{ padding: '0.8rem 1rem' }}>Status</th>
                <th style={{ padding: '0.8rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '0.8rem 1rem', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '0.8rem 1rem' }}>{u.email}</td>
                  <td style={{ padding: '0.8rem 1rem', color: '#8b949e' }}>{u.phone}</td>
                  <td style={{ padding: '0.8rem 1rem' }}>
                    <span style={{
                      background: u.role === 'Admin' ? 'rgba(248,81,73,0.15)' : u.role === 'Manager' ? 'rgba(210,153,34,0.15)' : 'rgba(88,166,255,0.15)',
                      color: u.role === 'Admin' ? '#ff7b72' : u.role === 'Manager' ? '#d29922' : '#58a6ff',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold'
                    }}>{u.role}</span>
                  </td>
                  <td style={{ padding: '0.8rem 1rem' }}>
                    <span style={{
                      background: u.status === 'Active' ? 'rgba(46,160,67,0.15)' : 'rgba(248,81,73,0.15)',
                      color: u.status === 'Active' ? '#56d364' : '#ff7b72',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold'
                    }}>{u.status}</span>
                  </td>
                  <td style={{ padding: '0.8rem 1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    {isManager && u.role === 'Admin' ? (
                      <span style={{ color: '#8b949e', fontSize: '0.75rem', fontStyle: 'italic' }}>Admin Protected</span>
                    ) : (
                      <>
                        <button
                          onClick={() => handleOpenEdit(u)}
                          style={smallBtnStyle('#58a6ff', 'rgba(88,166,255,0.1)')}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(u._id)}
                          disabled={deletingId === u._id}
                          style={{
                            ...smallBtnStyle('#ff7b72', 'rgba(248,81,73,0.1)'),
                            opacity: deletingId === u._id ? 0.6 : 1,
                            cursor: deletingId === u._id ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {deletingId === u._id ? 'Deleting...' : '🗑️ Delete'}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Popup */}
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
            maxWidth: '500px',
            padding: '2rem',
            color: '#fff',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{editMode ? 'Edit User Credentials' : 'Register New Staff'}</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} />
              </div>

              <div style={inputGroupStyle}>
                <label style={labelStyle}>Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />
              </div>

              <div style={inputGroupStyle}>
                <label style={labelStyle}>Phone Number (Optional)</label>
                <input type="text" placeholder="+919999999999" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} />
              </div>

              <div style={inputGroupStyle}>
                <label style={labelStyle}>Login Password {editMode && '(Leave blank to keep current)'}</label>
                <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required={!editMode} style={inputStyle} />
              </div>

              <div style={inputGroupStyle}>
                <label style={labelStyle}>Salary Unlock Password {editMode && '(Leave blank to keep current)'}</label>
                <input type="password" placeholder="••••••••" value={salaryPassword} onChange={(e) => setSalaryPassword(e.target.value)} style={inputStyle} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Role Tier</label>
                  <select value={role} onChange={(e) => setRole(e.target.value)} style={selectStyle}>
                    {availableRoles.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Account Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} style={selectStyle}>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  background: '#28a745',
                  color: '#fff',
                  border: 'none',
                  padding: '0.8rem',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  opacity: submitting ? 0.7 : 1,
                  marginTop: '0.5rem'
                }}
              >
                {submitting ? 'Saving...' : editMode ? 'Save Changes' : 'Create Account'}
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

export default UserManagement;
