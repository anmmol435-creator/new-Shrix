import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const AdminSignup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    registrationKey: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setSuccess('Account created successfully! Redirecting to login...');
      
      setTimeout(() => {
        navigate('/admin/login');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-signup-wrapper" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '2rem',
      background: 'linear-gradient(135deg, #0d1117 0%, #161b22 100%)',
      color: '#fff',
      fontFamily: 'inherit'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px',
        padding: '2.5rem',
        background: '#161b22',
        borderRadius: '24px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(45deg, #28a745, #007bff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>Admin Setup</h2>
          <p style={{ color: '#8b949e', fontSize: '0.9rem' }}>Create a new master admin account</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(248,81,73,0.15)', border: '1px solid rgba(248,81,73,0.4)', color: '#ff7b72', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.9rem', lineHeight: '1.4' }}>
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(46,160,67,0.15)', border: '1px solid rgba(46,160,67,0.4)', color: '#56d364', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            ✓ {success}
          </div>
        )}

        <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c9d1d9' }}>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
              style={{ padding: '0.8rem', background: '#0d1117', border: '1px solid #30363d', borderRadius: '8px', color: '#fff', fontSize: '0.95rem', outline: 'none' }}
              onFocus={(e) => e.target.style.borderColor = '#28a745'}
              onBlur={(e) => e.target.style.borderColor = '#30363d'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c9d1d9' }}>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="admin@shrix.com"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
              style={{ padding: '0.8rem', background: '#0d1117', border: '1px solid #30363d', borderRadius: '8px', color: '#fff', fontSize: '0.95rem', outline: 'none' }}
              onFocus={(e) => e.target.style.borderColor = '#28a745'}
              onBlur={(e) => e.target.style.borderColor = '#30363d'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c9d1d9' }}>Phone Number</label>
            <input
              type="text"
              name="phone"
              placeholder="+919999999999"
              value={formData.phone}
              onChange={handleChange}
              required
              disabled={loading}
              style={{ padding: '0.8rem', background: '#0d1117', border: '1px solid #30363d', borderRadius: '8px', color: '#fff', fontSize: '0.95rem', outline: 'none' }}
              onFocus={(e) => e.target.style.borderColor = '#28a745'}
              onBlur={(e) => e.target.style.borderColor = '#30363d'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c9d1d9' }}>Password</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
              style={{ padding: '0.8rem', background: '#0d1117', border: '1px solid #30363d', borderRadius: '8px', color: '#fff', fontSize: '0.95rem', outline: 'none' }}
              onFocus={(e) => e.target.style.borderColor = '#28a745'}
              onBlur={(e) => e.target.style.borderColor = '#30363d'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem', padding: '1rem', background: 'rgba(210,153,34,0.1)', border: '1px dashed #d29922', borderRadius: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#d29922' }}>Registration Secret Key</label>
            <input
              type="password"
              name="registrationKey"
              placeholder="Enter secret code to authorize signup"
              value={formData.registrationKey}
              onChange={handleChange}
              required
              disabled={loading}
              style={{ padding: '0.8rem', background: '#0d1117', border: '1px solid #d29922', borderRadius: '8px', color: '#fff', fontSize: '0.95rem', outline: 'none' }}
            />
            <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>Required to prevent unauthorized admin creation.</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? '#21262d' : 'linear-gradient(45deg, #28a745, #218838)',
              color: loading ? '#8b949e' : '#fff',
              padding: '1rem',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              marginTop: '1rem',
              boxShadow: loading ? 'none' : '0 4px 12px rgba(40,167,69,0.3)'
            }}
          >
            {loading ? 'Creating Account...' : 'Create Admin Account'}
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <Link to="/admin/login" style={{ color: '#58a6ff', fontSize: '0.9rem', textDecoration: 'none' }}>
              ← Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSignup;
