import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import { API_BASE } from '../../config/api';

// This is Google's testing site key (always passes). Replace with your actual Site Key in production.
const RECAPTCHA_SITE_KEY = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

const parseJsonSafe = async (res) => {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {
      __invalidJson: true,
      message: `Backend API at ${API_BASE} returned HTML/non-JSON (HTTP ${res.status}). Make sure the Node.js backend server is deployed and running.`
    };
  }
};

const AdminLogin = ({ title = "Shrix Admin Panel" }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const recaptchaRef = useRef(null);
  const navigate = useNavigate();

  const signupLink = '/admin/signup';
  const signupText = 'Create Admin Account';

  // If already logged in, redirect to dashboard
  useEffect(() => {
    const token = localStorage.getItem('shrix_admin_token');
    const storedUser = localStorage.getItem('shrix_admin_user');
    if (token && storedUser) {
      try {
        navigate('/admin/dashboard');
      } catch (e) {
        localStorage.removeItem('shrix_admin_token');
        localStorage.removeItem('shrix_admin_user');
      }
    }
  }, [navigate]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!recaptchaToken) {
      setError('Please complete the CAPTCHA verification.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, recaptchaToken })
      });

      const data = await parseJsonSafe(res);

      if (!res.ok || data.__invalidJson) {
        // Reset recaptcha if failed login
        if (recaptchaRef.current) recaptchaRef.current.reset();
        setRecaptchaToken(null);
        throw new Error(data.message || 'Login failed');
      }

      setSuccess('Login successful!');
      
      // Store auth session
      localStorage.setItem('shrix_admin_token', data.token);
      localStorage.setItem('shrix_admin_user', JSON.stringify({
        id: data._id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role
      }));

      // Set last activity timestamp for session management
      localStorage.setItem('shrix_last_activity', Date.now().toString());

      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onRecaptchaChange = (token) => {
    setRecaptchaToken(token);
  };

  return (
    <div className="admin-login-wrapper" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh',
      padding: '2rem',
      background: 'linear-gradient(135deg, #0d1117 0%, #161b22 100%)',
      color: '#fff',
      borderRadius: '24px',
      margin: '2rem auto',
      maxWidth: '450px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
      border: '1px solid rgba(255,255,255,0.05)',
      fontFamily: 'inherit'
    }}>
      <div style={{ width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, background: 'linear-gradient(45deg, #28a745, #007bff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>{title}</h2>
          <p style={{ color: '#8b949e', fontSize: '0.95rem' }}>Secure System Access</p>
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

        <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c9d1d9' }}>Email or Username</label>
            <input
              type="text"
              placeholder="admin@shrix.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '1rem 1.2rem',
                background: '#0d1117',
                border: '1.5px solid #30363d',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#28a745'}
              onBlur={(e) => e.target.style.borderColor = '#30363d'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c9d1d9' }}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '1rem 1.2rem',
                background: '#0d1117',
                border: '1.5px solid #30363d',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#28a745'}
              onBlur={(e) => e.target.style.borderColor = '#30363d'}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', margin: '0.5rem 0' }}>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={onRecaptchaChange}
              theme="dark"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !recaptchaToken}
            style={{
              background: loading || !recaptchaToken ? '#21262d' : 'linear-gradient(45deg, #007bff, #0056b3)',
              color: loading || !recaptchaToken ? '#8b949e' : '#fff',
              padding: '1rem',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: loading || !recaptchaToken ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: loading || !recaptchaToken ? 'none' : '0 4px 12px rgba(0,123,255,0.3)'
            }}
          >
            {loading ? 'Authenticating...' : 'Secure Log In 🔒'}
          </button>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
            <div>
              <span style={{ color: '#8b949e', fontSize: '0.9rem' }}>New team member? </span>
              <Link to={signupLink} style={{ color: '#58a6ff', fontSize: '0.9rem', textDecoration: 'none', fontWeight: 600 }}>
                {signupText}
              </Link>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.85rem' }}>
              <Link to="/manager/signup" style={{ color: '#d29922', textDecoration: 'none', fontWeight: 600 }}>
                Create Manager Account
              </Link>
              <span style={{ color: '#30363d' }}>•</span>
              <Link to="/staff/signup" style={{ color: '#56d364', textDecoration: 'none', fontWeight: 600 }}>
                Create Staff Account
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
