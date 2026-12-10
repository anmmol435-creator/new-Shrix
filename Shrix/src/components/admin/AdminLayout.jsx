import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import NotificationToast from './NotificationToast';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const activityTimeoutRef = useRef(null);

  // Inactivity timeout: 8 hours (in milliseconds)
  const INACTIVITY_LIMIT = 8 * 60 * 60 * 1000;

  // 1. Auth check
  useEffect(() => {
    const token = localStorage.getItem('shrix_admin_token');
    const storedUser = localStorage.getItem('shrix_admin_user');

    if (!token || !storedUser) {
      handleLogout(true); // silent logout
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch (e) {
      handleLogout(true);
    }
  }, [navigate]);

  // 2. Inactivity tracking
  useEffect(() => {
    const resetTimer = () => {
      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current);
      }
      activityTimeoutRef.current = setTimeout(() => {
        handleLogout(false, 'Session expired due to inactivity.');
      }, INACTIVITY_LIMIT);
    };

    // Events to monitor
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => window.addEventListener(event, resetTimer));

    resetTimer(); // Initialize timer

    return () => {
      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current);
      }
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, []);

  const handleLogout = (silent = false, reason = '') => {
    localStorage.removeItem('shrix_admin_token');
    localStorage.removeItem('shrix_admin_user');
    if (!silent) {
      alert(reason || 'Logged out successfully.');
    }
    navigate('/admin/login');
  };

  if (!user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0d1117', color: '#fff' }}>
        <h2>Loading admin session...</h2>
      </div>
    );
  }

  const menuItems = [
    { label: '📊 Dashboard', path: '/admin/dashboard', roles: ['Admin', 'Manager', 'Staff'] },
    { label: '📥 Website Leads', path: '/admin/leads', roles: ['Admin', 'Manager', 'Staff'] },
    { label: '✍️ Blog Manager', path: '/admin/blogs', roles: ['Admin', 'Manager', 'Staff'] },
    { label: '🛠️ Services Dynamic', path: '/admin/services', roles: ['Admin', 'Manager', 'Staff'] },
    { label: '🎓 Students', path: '/admin/students', roles: ['Admin', 'Manager', 'Staff'] },
    { label: '📋 Student Attendance', path: '/admin/attendance/students', roles: ['Admin', 'Manager', 'Staff'] },
    { label: '👔 Staff Attendance', path: '/admin/attendance/staff', roles: ['Admin', 'Manager'] },
    { label: '🌴 Leave Management', path: '/admin/leaves', roles: ['Admin', 'Manager', 'Staff'] },
    { label: '⚙️ SEO Settings', path: '/admin/seo', roles: ['Admin', 'Manager'] },
    { label: '🛡️ Audit & Backups', path: '/admin/logs', roles: ['Admin'] },
    { label: '👥 User Staff Control', path: '/admin/users', roles: ['Admin', 'Manager'] }
  ];

  return (
    <div className="admin-layout" style={{
      display: 'flex',
      minHeight: '100vh',
      background: '#0d1117',
      color: '#c9d1d9',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Sidebar for Desktop */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`} style={{
        width: '260px',
        background: '#161b22',
        borderRight: '1px solid #30363d',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        zIndex: 100,
        transform: 'translateX(0)',
        transition: 'transform 0.3s ease',
      }}>
        {/* Sidebar Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #30363d',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Link to="/admin/dashboard" style={{ textDecoration: 'none', color: '#fff' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>ShRiX <span style={{ color: '#28a745', fontSize: '0.8rem', border: '1px solid #28a745', padding: '2px 6px', borderRadius: '4px' }}>ADMIN</span></h3>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="sidebar-close-btn"
            style={{
              background: 'none',
              border: 'none',
              color: '#8b949e',
              fontSize: '1.2rem',
              cursor: 'pointer',
              display: 'none' // only shown on mobile in CSS
            }}
          >
            ✕
          </button>
        </div>

        {/* Sidebar Menu */}
        <nav style={{ flex: 1, padding: '1.5rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {menuItems
            .filter(item => item.roles.includes(user.role))
            .map(item => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'block',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    color: isActive ? '#fff' : '#8b949e',
                    background: isActive ? 'rgba(40,167,69,0.15)' : 'transparent',
                    textDecoration: 'none',
                    fontWeight: isActive ? 600 : 500,
                    transition: 'all 0.2s ease',
                    borderLeft: isActive ? '4px solid #28a745' : '4px solid transparent'
                  }}
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
        </nav>

        {/* Sidebar Footer User Info */}
        <div style={{
          padding: '1.2rem',
          borderTop: '1px solid #30363d',
          background: '#0d1117',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          <div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{user.name}</div>
            <div style={{ color: '#8b949e', fontSize: '0.75rem', marginTop: '2px' }}>
              <span style={{
                background: user.role === 'Admin' ? '#f85149' : user.role === 'Manager' ? '#d29922' : '#58a6ff',
                color: '#fff',
                padding: '1px 5px',
                borderRadius: '3px',
                fontWeight: 'bold',
                fontSize: '0.65rem',
                marginRight: '5px'
              }}>{user.role.toUpperCase()}</span>
              {user.email}
            </div>
          </div>
          <button
            onClick={() => handleLogout(false)}
            style={{
              width: '100%',
              background: 'rgba(248,81,73,0.1)',
              color: '#f85149',
              border: '1px solid rgba(248,81,73,0.3)',
              padding: '0.6rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.8rem',
              transition: 'all 0.2s ease'
            }}
          >
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        marginLeft: '260px', // matches sidebar width
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        width: 'calc(100% - 260px)',
      }} className="admin-main-wrapper">
        {/* Top Header */}
        <header style={{
          height: '70px',
          background: '#161b22',
          borderBottom: '1px solid #30363d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 2rem',
          position: 'sticky',
          top: 0,
          zIndex: 90
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => setSidebarOpen(true)}
              className="sidebar-hamburger"
              style={{
                background: 'none',
                border: 'none',
                color: '#fff',
                fontSize: '1.5rem',
                cursor: 'pointer',
                display: 'none' // only shown on mobile/tablet in CSS
              }}
            >
              ☰
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff' }}>
              {location.pathname === '/admin/dashboard' && 'Dashboard Overview'}
              {location.pathname === '/admin/leads' && 'Form Submissions / Leads'}
              {location.pathname === '/admin/blogs' && 'Blog Publisher'}
              {location.pathname === '/admin/services' && 'Manage Services'}
              {location.pathname === '/admin/students' && 'Student Directory'}
              { location.pathname === '/admin/attendance/students' && 'Student Attendance Tracker' }
              { location.pathname === '/admin/attendance/staff' && 'Staff Attendance Tracker' }
              { location.pathname === '/admin/leaves' && 'Staff Leave Management' }
              { location.pathname === '/admin/seo' && 'SEO Manager' }
              { location.pathname === '/admin/logs' && 'Audit Trails & Recovery' }
              {location.pathname === '/admin/users' && 'Staff Accounts Control'}
            </h2>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>Session Active (8hr Idle Timeout)</span>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#28a745', boxShadow: '0 0 8px #28a745' }}></div>
          </div>
        </header>

        {/* Content Body */}
        <main style={{ flex: 1, padding: '2rem' }}>
          {children}
        </main>
      </div>

      <NotificationToast user={user} />

      {/* Insert custom layout CSS style directly to override default page layout container widths */}
      <style>{`
        @media (max-width: 991px) {
          .admin-sidebar {
            transform: translateX(-100%) !important;
          }
          .admin-sidebar.open {
            transform: translateX(0) !important;
          }
          .sidebar-close-btn {
            display: block !important;
          }
          .sidebar-hamburger {
            display: block !important;
          }
          .admin-main-wrapper {
            margin-left: 0 !important;
            width: 100% !important;
          }
        }
        
        /* Modern scrollbars inside admin panel */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #0d1117;
        }
        ::-webkit-scrollbar-thumb {
          background: #30363d;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #8b949e;
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
