import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { API_BASE, SOCKET_URL } from '../../config/api';

const NotificationToast = ({ user }) => {
  const [toastQueue, setToastQueue] = useState([]);
  const [missedNotifications, setMissedNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Fetch missed (unread) notifications from DB on login
  useEffect(() => {
    if (!user) return;

    const fetchMissed = async () => {
      try {
        const token = localStorage.getItem('shrix_admin_token');
        const res = await fetch(`${API_BASE}/notifications`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        const unread = data.filter(n => !n.isRead);
        setMissedNotifications(unread);
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
      }
    };

    fetchMissed();
  }, [user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Socket connection for real-time
  useEffect(() => {
    if (!user) return;

    const socket = io(SOCKET_URL, { withCredentials: true });

    socket.on('connect', () => {
      const userId = user._id || user.id;
      if (userId) socket.emit('register', userId);
      if (['Admin', 'Manager'].includes(user.role)) {
        socket.emit('register_admin');
      }
    });

    socket.on('new_notification', (data) => {
      // Show real-time toast
      const newToast = { id: Date.now(), ...data };
      setToastQueue(prev => [...prev, newToast]);
      setTimeout(() => {
        setToastQueue(prev => prev.filter(t => t.id !== newToast.id));
      }, 6000);

      // Also add to missed list so it shows in the bell dropdown
      setMissedNotifications(prev => [{ _id: Date.now(), ...data, isRead: false }, ...prev]);
    });

    return () => { socket.disconnect(); };
  }, [user]);

  const removeToast = (id) => {
    setToastQueue(prev => prev.filter(t => t.id !== id));
  };

  const markAllRead = async () => {
    try {
      const token = localStorage.getItem('shrix_admin_token');
      // Mark all as read in DB
      await Promise.all(
        missedNotifications
          .filter(n => !n.isRead && typeof n._id === 'string')
          .map(n =>
            fetch(`${API_BASE}/notifications/${n._id}/read`, {
              method: 'PUT',
              headers: { Authorization: `Bearer ${token}` }
            })
          )
      );
    } catch (e) { /* silent */ }
    setMissedNotifications([]);
    setShowDropdown(false);
  };

  const markNotificationRead = async (notification) => {
    if (!notification?._id || typeof notification._id !== 'string') return;
    setMissedNotifications(prev => prev.filter(item => item._id !== notification._id));
    try {
      const token = localStorage.getItem('shrix_admin_token');
      await fetch(`${API_BASE}/notifications/${notification._id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) { /* silent */ }
  };

  const handleNotificationClick = async (notification, toastId = null) => {
    await markNotificationRead(notification);
    if (toastId) removeToast(toastId);
    setShowDropdown(false);
    if (notification.type === 'LeaveRequest' || notification.type === 'LeaveStatus') {
      navigate('/admin/leaves', { state: { refreshAt: Date.now() } });
    }
  };

  const unreadCount = missedNotifications.filter(n => !n.isRead).length;

  return (
    <>
      {/* Bell Icon in fixed position */}
      <div ref={dropdownRef} style={{ position: 'fixed', top: '15px', right: '20px', zIndex: 10000 }}>
        <button
          onClick={() => setShowDropdown(prev => !prev)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            position: 'relative',
            fontSize: '1.4rem',
            padding: '4px',
            lineHeight: 1
          }}
          title="Notifications"
        >
          🔔
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: '#f85149',
              color: '#fff',
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              fontSize: '0.65rem',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1
            }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Dropdown */}
        {showDropdown && (
          <div style={{
            position: 'absolute',
            top: '40px',
            right: 0,
            background: '#161b22',
            border: '1px solid #30363d',
            borderRadius: '10px',
            width: '340px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            overflow: 'hidden',
            zIndex: 10001
          }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #30363d', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>Notifications</span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  style={{ background: 'none', border: 'none', color: '#58a6ff', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600 }}
                >
                  Mark all as read
                </button>
              )}
            </div>
            <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
              {missedNotifications.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#8b949e', fontSize: '0.9rem' }}>
                  All caught up! 🎉
                </div>
              ) : (
                missedNotifications.map((n, i) => {
                  const isLeaveNotification = n.type === 'LeaveRequest' || n.type === 'LeaveStatus';
                  return (
                    <button
                      type="button"
                      key={n._id || i}
                      onClick={() => handleNotificationClick(n)}
                      className="notif-item-btn"
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        border: 'none',
                        padding: '12px 16px',
                        borderBottom: '1px solid #21262d',
                        background: n.isRead ? 'transparent' : 'rgba(88,166,255,0.06)',
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-start',
                        cursor: isLeaveNotification ? 'pointer' : 'default',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <span style={{ fontSize: '1.2rem', marginTop: '2px' }}>
                        {n.type === 'LeaveRequest' ? '📋' : n.type === 'LeaveStatus' ? '✅' : '🔔'}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', color: '#c9d1d9', fontWeight: n.isRead ? 400 : 600 }}>
                          {n.message}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', gap: '8px' }}>
                          {n.createdAt && (
                            <span style={{ fontSize: '0.75rem', color: '#8b949e' }}>
                              {new Date(n.createdAt).toLocaleString()}
                            </span>
                          )}
                          {isLeaveNotification && (
                            <span style={{
                              fontSize: '0.72rem',
                              color: '#58a6ff',
                              fontWeight: 600,
                              background: 'rgba(88,166,255,0.12)',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              whiteSpace: 'nowrap'
                            }}>
                              Open Leave Management →
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Toast popups (bottom right) */}
      <div style={{
        position: 'fixed', bottom: '20px', right: '20px',
        display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 9999
      }}>
        {toastQueue.map((toast) => (
          <div key={toast.id} style={{
            background: 'rgba(22, 27, 34, 0.97)',
            backdropFilter: 'blur(10px)',
            border: '1px solid #30363d',
            borderLeft: `4px solid ${toast.type === 'LeaveRequest' ? '#58a6ff' : toast.type === 'LeaveStatus' ? '#56d364' : '#d29922'}`,
            borderRadius: '8px',
            padding: '14px 16px',
            minWidth: '300px',
            maxWidth: '360px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            animation: 'slideInRight 0.3s ease-out forwards'
          }}>
            <button
              type="button"
              onClick={() => handleNotificationClick(toast, toast.id)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                textAlign: 'left',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
                cursor: 'pointer',
                flex: 1
              }}
            >
              <span style={{ fontSize: '1.3rem', marginTop: '2px' }}>
                {toast.type === 'LeaveRequest' ? '📋' : '✅'}
              </span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: '4px', fontSize: '0.9rem', color: '#fff' }}>
                  {toast.type === 'LeaveRequest' ? 'New Leave Request' : 'Leave Request Update'}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#8b949e' }}>
                  {toast.message}
                </div>
              </div>
            </button>
            <button
              onClick={() => removeToast(toast.id)}
              style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: '1.1rem', lineHeight: 1, flexShrink: 0 }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <style>{`
        .notif-item-btn:hover {
          background: rgba(88,166,255,0.12) !important;
        }
        @keyframes slideInRight {
          from { transform: translateX(110%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
};

export default NotificationToast;
