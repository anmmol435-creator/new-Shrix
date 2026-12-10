import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Lanyard from '../Lanyard';
import { API_BASE } from '../../config/api';

import anmolImg from '../../assets/anmol image 1.jpg';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userStr = localStorage.getItem('shrix_admin_user');
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {
        console.error("Failed to parse user", e);
      }
    }
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('shrix_admin_token');
      if (!token) {
        navigate('/admin/login');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/admin/dashboard-stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('shrix_admin_token');
            localStorage.removeItem('shrix_admin_user');
            navigate('/admin/login');
            return;
          }
          throw new Error('Failed to retrieve dashboard stats');
        }

        const data = await res.json();
        setStats(data.stats);
        setRecentLogs(data.recentLogs || []);
        setChartData(data.courseChartData || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: '#8b949e' }}>
        <h3>Aggregating system statistics...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: 'rgba(248,81,73,0.15)', border: '1px solid rgba(248,81,73,0.4)', color: '#ff7b72', padding: '1rem', borderRadius: '12px' }}>
        <h3>Error loading dashboard data</h3>
        <p>{error}</p>
      </div>
    );
  }

  // Maximum value for SVG chart scaling
  const maxChartCount = chartData.length > 0 ? Math.max(...chartData.map(d => d.count), 1) : 1;

  const showLanyard = currentUser && (['staff', 'manager'].includes(currentUser.role?.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* ── Red Admin Name Block ── */}
      {currentUser && currentUser.role?.toLowerCase() === 'admin' && (
        <div style={{
          backgroundColor: '#4437d8ff',
          color: '#ffffff',
          padding: '2rem',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 8px 16px rgba(229, 57, 53, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <span>👑</span>
            <span>{currentUser.name}</span>
            <span>👑</span>
          </div>
          
          <div className="admin-profile-container">
            {/* Left Side Text */}
            <div className="admin-profile-text-left">
              Admin and Developer of ShRiX Technologies Website and Admin Panel
            </div>

            {/* Center Image */}
            <div className="admin-profile-image">
              <img 
                src={anmolImg}
                alt="Admin Profile" 
                style={{
                  width: '100%',
                  maxWidth: '400px',
                  height: 'auto',
                  borderRadius: '12px',
                  objectFit: 'cover',
                  border: '4px solid #fff',
                  boxShadow: '0 12px 24px rgba(0,0,0,0.4)'
                }}
              />
            </div>

            {/* Right Side Text */}
            <div className="admin-profile-text-right">
              <div style={{ marginBottom: '0.5rem' }}>Name:- Anmol Malhotra</div>
              <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.2rem' }}>
                Position:- ShRiX Technologies Developer (ByProfession) and Social Media Handler 
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#FF0000', filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.5))' }}>
                    <path d="M2.5 7.1C2.6 5.3 4 3.9 5.8 3.8 9.9 3.5 14.1 3.5 18.2 3.8 20 3.9 21.4 5.3 21.5 7.1 21.8 10.4 21.8 13.6 21.5 16.9 21.4 18.7 20 20.1 18.2 20.2 14.1 20.5 9.9 20.5 5.8 20.2 4 20.1 2.6 18.7 2.5 16.9 2.2 13.6 2.2 10.4 2.5 7.1Z"/>
                    <path fill="#fff" stroke="#fff" d="m10 15 5-3-5-3v6Z"/>
                  </svg>
                  YouTube
                </span>
                ,
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#E1306C', filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.5))' }}>
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                  </svg>
                  Instagram
                </span>
                ,
              </div>
              <div style={{ marginBottom: '0.5rem' }}>From:- PATHANKOT {"{Punjab}"}</div>
              <div>Graduated From:- Sardar Beant Singh State University,GURDASPUR.</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Top section: Metric cards (left) + Lanyard (right) ── */}
      <div style={{
        display: 'flex',
        gap: '2rem',
        alignItems: 'stretch',
      }} className="dashboard-top-row">

        {/* Left: Metric Cards */}
        <div style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: showLanyard ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(220px, 1fr))',
          gridTemplateRows: '1fr 1fr',
          gap: '1.5rem',
        }}>
          {/* Total Leads Card */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b949e' }}>WEBSITE LEADS</span>
              <span style={{ fontSize: '1.5rem' }}>📥</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color: '#fff' }}>{stats.totalLeads}</div>
            <div style={{ fontSize: '0.8rem', color: '#8b949e' }}>
              <span style={{ color: '#56d364', fontWeight: 600 }}>{stats.leadsStatus.new} New</span> | {stats.leadsStatus.inProgress} In-Progress
            </div>
          </div>

          {/* Total Blogs Card */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b949e' }}>BLOG POSTS</span>
              <span style={{ fontSize: '1.5rem' }}>✍️</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color: '#fff' }}>{stats.totalBlogs}</div>
            <div style={{ fontSize: '0.8rem', color: '#8b949e' }}>Created company articles</div>
          </div>

          {/* Total Users Card */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b949e' }}>STAFF USERS</span>
              <span style={{ fontSize: '1.5rem' }}>👥</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color: '#fff' }}>{stats.totalUsers}</div>
            <div style={{ fontSize: '0.8rem', color: '#8b949e' }}>Admin, Manager, and Staff</div>
          </div>

          {/* Security Logs Card */}
          <div style={{ ...cardStyle, borderLeft: '4px solid #ff7b72' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b949e' }}>SECURITY LOGS</span>
              <span style={{ fontSize: '1.5rem' }}>🛡️</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color: '#ff7b72' }}>{stats.totalSecurityLogs}</div>
            <div style={{ fontSize: '0.8rem', color: '#8b949e' }}>Suspicious blocks recorded</div>
          </div>
        </div>

        {/* Right: Lanyard Card (only for Staff/Manager) */}
        {showLanyard && (
          <div style={{
            flexShrink: 0,
            width: '320px',
            display: 'flex',
            justifyContent: 'center',
          }}>
            <Lanyard name={currentUser.name} role={currentUser.role} />
          </div>
        )}
      </div>

      {/* 2. Visualizations and Operations */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '2rem',
        alignItems: 'start'
      }} className="dashboard-grid-main">
        
        {/* Leads Chart */}
        <div style={sectionBoxStyle}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '1.5rem' }}>Leads by Dynamic Interest Area</h3>
          {chartData.length === 0 ? (
            <div style={{ color: '#8b949e', textAlign: 'center', padding: '3rem' }}>No lead submissions recorded yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', padding: '0.5rem' }}>
              {chartData.map((data, idx) => {
                const percentage = (data.count / maxChartCount) * 100;
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ color: '#c9d1d9', fontWeight: 500 }}>{data.name}</span>
                      <span style={{ color: '#8b949e' }}>{data.count} lead(s) ({Math.round((data.count / (stats.totalLeads || 1)) * 100)}%)</span>
                    </div>
                    {/* Visual Bar */}
                    <div style={{
                      width: '100%',
                      height: '14px',
                      background: '#0d1117',
                      borderRadius: '50px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${percentage}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #28a745, #007bff)',
                        borderRadius: '50px',
                        transition: 'width 1s ease'
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions Panel */}
        <div style={sectionBoxStyle}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '1.2rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/admin/leads" style={actionBtnStyle}>
              📥 Review Website Leads
            </Link>
            <Link to="/admin/blogs" style={actionBtnStyle}>
              ✍️ Write New Blog Post
            </Link>
            <Link to="/admin/seo" style={actionBtnStyle}>
              ⚙️ Modify Page SEO Meta
            </Link>
            <Link to="/admin/logs" style={actionBtnStyle}>
              🛡️ Backup Database JSON
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Recent Audit Logs Table */}
      <div style={sectionBoxStyle}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '1.2rem' }}>Recent Administrative Logs</h3>
        {recentLogs.length === 0 ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '2rem' }}>No system activity logs found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                  <th style={{ padding: '0.8rem 1rem' }}>User</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Action</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Details</th>
                  <th style={{ padding: '0.8rem 1rem' }}>IP Address</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log) => (
                  <tr key={log._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                    <td style={{ padding: '0.8rem 1rem' }}>
                      <strong>{log.performedBy ? log.performedBy.name : 'System/API'}</strong>
                      <div style={{ fontSize: '0.75rem', color: '#8b949e' }}>{log.performedBy ? log.performedBy.role : ''}</div>
                    </td>
                    <td style={{ padding: '0.8rem 1rem' }}>
                      <span style={{
                        background: getActionBadgeBg(log.action),
                        color: '#fff',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        fontWeight: 'bold'
                      }}>{log.action}</span>
                    </td>
                    <td style={{ padding: '0.8rem 1rem' }}>{log.details}</td>
                    <td style={{ padding: '0.8rem 1rem', color: '#8b949e' }}>{log.ipAddress}</td>
                    <td style={{ padding: '0.8rem 1rem', color: '#8b949e' }}>{new Date(log.createdAt).toLocaleString()}</td>
                  </tr>
                ))} 
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.5) translateY(-20px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .admin-profile-container {
          display: flex;
          flex-direction: row;
          justify-content: center;
          align-items: center;
          gap: 3rem;
          width: 100%;
          animation: popIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          opacity: 0;
          margin-top: 1rem;
          padding: 0 2rem;
          box-sizing: border-box;
        }
        .admin-profile-text-left {
          flex: 1;
          text-align: right;
          font-size: 3.0rem;
          font-weight: 900;
          font-style: italic;
          font-family: 'Montserrat', 'Segoe UI', sans-serif;
          letter-spacing: 1px;
          text-shadow: 2px 2px 8px rgba(0,0,0,0.4);
          -webkit-text-stroke: 1.5px black;
          line-height: 1.4;
        }
        .admin-profile-text-right {
          flex: 1;
          text-align: left;
          font-size: 2.0rem;
          font-weight: 800;
          font-style: italic;
          font-family: 'Montserrat', 'Segoe UI', sans-serif;
          letter-spacing: 0.5px;
          text-shadow: 2px 2px 8px rgba(0,0,0,0.4);
          -webkit-text-stroke: 1.5px black;
          line-height: 1.8;
        }
        .admin-profile-image {
          flex-shrink: 0;
        }
        @media (max-width: 1024px) {
          .admin-profile-container {
            flex-direction: column;
            gap: 2rem;
            padding: 0;
          }
          .admin-profile-text-left, .admin-profile-text-right {
            text-align: center;
            font-size: 1.5rem;
          }
        }
        @media (max-width: 768px) {
          .dashboard-grid-main {
            grid-template-columns: 1fr !important;
          }
          .dashboard-top-row {
            flex-direction: column !important;
          }
          .dashboard-top-row > div:last-child {
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

// Colors for audit badges
const getActionBadgeBg = (action) => {
  if (action.includes('CREATE')) return '#2ea847';
  if (action.includes('DELETE')) return '#da3633';
  if (action.includes('UPDATE')) return '#c69026';
  if (action.includes('LOGIN')) return '#0969da';
  return '#6e7681';
};

// Styling tokens
const cardStyle = {
  background: '#161b22',
  border: '1px solid #30363d',
  borderRadius: '12px',
  padding: '1.25rem',
  transition: 'transform 0.2s ease, border-color 0.2s ease',
  cursor: 'default',
  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
};

const sectionBoxStyle = {
  background: '#161b22',
  border: '1px solid #30363d',
  borderRadius: '12px',
  padding: '1.5rem',
  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
};

const actionBtnStyle = {
  display: 'block',
  background: '#21262d',
  border: '1px solid #30363d',
  color: '#c9d1d9',
  padding: '0.8rem 1.2rem',
  borderRadius: '8px',
  textDecoration: 'none',
  fontWeight: 600,
  fontSize: '0.85rem',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  outline: 'none'
};

export default Dashboard;
