import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const LogsAndBackup = () => {
  const [activeTab, setActiveTab] = useState('audit');
  const [auditLogs, setAuditLogs] = useState([]);
  const [securityLogs, setSecurityLogs] = useState([]);
  const [auditPage, setAuditPage] = useState(1);
  const [securityPage, setSecurityPage] = useState(1);
  const [auditPages, setAuditPages] = useState(1);
  const [securityPages, setSecurityPages] = useState(1);
  const [auditTotal, setAuditTotal] = useState(0);
  const [securityTotal, setSecurityTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [restoring, setRestoring] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const getToken = () => {
    const token = localStorage.getItem('shrix_admin_token');
    if (!token) {
      navigate('/admin/login');
      return null;
    }
    return token;
  };

  // ── Fetch Audit Logs ──
  const fetchAuditLogs = async (pg = 1) => {
    const token = getToken();
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/admin/logs/audit?page=${pg}&limit=15`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch audit logs');
      const data = await res.json();
      setAuditLogs(data.logs);
      setAuditPages(data.pages);
      setAuditTotal(data.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Fetch Security Logs ──
  const fetchSecurityLogs = async (pg = 1) => {
    const token = getToken();
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/admin/logs/security?page=${pg}&limit=15`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch security logs');
      const data = await res.json();
      setSecurityLogs(data.logs);
      setSecurityPages(data.pages);
      setSecurityTotal(data.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs(auditPage);
  }, [auditPage]);

  useEffect(() => {
    fetchSecurityLogs(securityPage);
  }, [securityPage]);

  // ── Database Export ──
  const handleExportBackup = async () => {
    const token = getToken();
    if (!token) return;

    try {
      setExporting(true);
      setError('');
      const res = await fetch(`${API_BASE}/admin/backup/export`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Export failed');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `shrix_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setSuccess('Database backup exported and download started!');
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  };

  // ── Database Restore ──
  const handleRestoreBackup = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!window.confirm(
      '⚠️ DANGER: Restoring a backup will REPLACE ALL existing data in the database.\n\n' +
      'This action cannot be undone. Are you absolutely sure you want to proceed?'
    )) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const token = getToken();
    if (!token) return;

    try {
      setRestoring(true);
      setError('');

      const text = await file.text();
      const backupData = JSON.parse(text);

      if (!backupData.data) {
        throw new Error('Invalid backup file format. Missing "data" key.');
      }

      const res = await fetch(`${API_BASE}/admin/backup/restore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ backupData })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Restore operation failed');

      setSuccess('Database restored successfully! Refreshing data...');
      // Refresh logs
      fetchAuditLogs(1);
      fetchSecurityLogs(1);
      setAuditPage(1);
      setSecurityPage(1);
    } catch (err) {
      setError(`Restore error: ${err.message}`);
    } finally {
      setRestoring(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getActionColor = (action) => {
    if (action.includes('DELETE')) return '#f85149';
    if (action.includes('CREATE')) return '#56d364';
    if (action.includes('UPDATE')) return '#d29922';
    if (action.includes('BACKUP')) return '#bc8cff';
    if (action.includes('RESTORE')) return '#f0883e';
    if (action.includes('LOGIN')) return '#58a6ff';
    return '#8b949e';
  };

  const getEventTypeColor = (eventType) => {
    if (eventType.includes('FAILED') || eventType.includes('BLOCKED')) return '#f85149';
    if (eventType.includes('SUCCESS')) return '#56d364';
    if (eventType.includes('RATE')) return '#d29922';
    return '#58a6ff';
  };

  const tabs = [
    { key: 'audit', label: '📋 Audit Trail', count: auditTotal },
    { key: 'security', label: '🛡️ Security Events', count: securityTotal },
    { key: 'backup', label: '💾 Backup & Restore' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {success && (
        <div style={alertStyle('#2ea043', '#56d364')}>✓ {success}</div>
      )}
      {error && (
        <div style={alertStyle('#f85149', '#ff7b72')}>⚠️ {error}</div>
      )}

      {/* Tab Switcher */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: '12px',
        padding: '0.5rem',
        flexWrap: 'wrap'
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              minWidth: '140px',
              background: activeTab === tab.key ? 'rgba(40,167,69,0.15)' : 'transparent',
              color: activeTab === tab.key ? '#fff' : '#8b949e',
              border: activeTab === tab.key ? '1px solid rgba(40,167,69,0.3)' : '1px solid transparent',
              padding: '0.7rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: activeTab === tab.key ? 700 : 500,
              fontSize: '0.85rem',
              transition: 'all 0.2s ease'
            }}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span style={{
                marginLeft: '6px',
                background: 'rgba(139,148,158,0.2)',
                padding: '1px 6px',
                borderRadius: '10px',
                fontSize: '0.7rem'
              }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════
           AUDIT LOGS TAB
         ══════════════════════════════════════ */}
      {activeTab === 'audit' && (
        <div style={panelStyle}>
          <h3 style={panelHeaderStyle}>📋 System Audit Trail</h3>
          <p style={{ color: '#8b949e', fontSize: '0.8rem', marginTop: '4px' }}>
            Every significant action performed by administrators is recorded here.
          </p>

          {loading ? (
            <div style={loadingStyle}>Loading audit logs...</div>
          ) : auditLogs.length === 0 ? (
            <div style={loadingStyle}>No audit logs recorded yet.</div>
          ) : (
            <>
              <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                      <th style={thStyle}>Timestamp</th>
                      <th style={thStyle}>Action</th>
                      <th style={thStyle}>Performed By</th>
                      <th style={thStyle}>Details</th>
                      <th style={thStyle}>IP Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                        <td style={tdStyle}>
                          <div style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                            {new Date(log.createdAt).toLocaleDateString()}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#6e7681' }}>
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                        <td style={tdStyle}>
                          <span style={{
                            background: `${getActionColor(log.action)}18`,
                            color: getActionColor(log.action),
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            letterSpacing: '0.3px'
                          }}>
                            {log.action}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          {log.performedBy ? (
                            <div>
                              <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.85rem' }}>{log.performedBy.name}</div>
                              <div style={{ color: '#6e7681', fontSize: '0.7rem' }}>{log.performedBy.email}</div>
                            </div>
                          ) : (
                            <span style={{ color: '#6e7681', fontStyle: 'italic' }}>System</span>
                          )}
                        </td>
                        <td style={{ ...tdStyle, maxWidth: '300px' }}>
                          <span style={{ fontSize: '0.8rem', color: '#c9d1d9' }}>{log.details}</span>
                        </td>
                        <td style={tdStyle}>
                          <code style={{ fontSize: '0.75rem', color: '#8b949e', background: '#0d1117', padding: '2px 6px', borderRadius: '3px' }}>
                            {log.ipAddress || '—'}
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Audit Pagination */}
              {auditPages > 1 && (
                <div style={paginationStyle}>
                  <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>
                    Page {auditPage} of {auditPages} ({auditTotal} entries)
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      disabled={auditPage === 1}
                      onClick={() => setAuditPage(auditPage - 1)}
                      style={pageBtnStyle(auditPage === 1)}
                    >
                      Previous
                    </button>
                    <button
                      disabled={auditPage === auditPages}
                      onClick={() => setAuditPage(auditPage + 1)}
                      style={pageBtnStyle(auditPage === auditPages)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════
           SECURITY LOGS TAB
         ══════════════════════════════════════ */}
      {activeTab === 'security' && (
        <div style={panelStyle}>
          <h3 style={panelHeaderStyle}>🛡️ Security Event Log</h3>
          <p style={{ color: '#8b949e', fontSize: '0.8rem', marginTop: '4px' }}>
            Login attempts, rate-limit violations, and other security-relevant events.
          </p>

          {loading ? (
            <div style={loadingStyle}>Loading security logs...</div>
          ) : securityLogs.length === 0 ? (
            <div style={loadingStyle}>No security events recorded yet.</div>
          ) : (
            <>
              <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                      <th style={thStyle}>Timestamp</th>
                      <th style={thStyle}>Event Type</th>
                      <th style={thStyle}>Details</th>
                      <th style={thStyle}>Source IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {securityLogs.map((log) => (
                      <tr key={log._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                        <td style={tdStyle}>
                          <div style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                            {new Date(log.createdAt).toLocaleDateString()}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#6e7681' }}>
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                        <td style={tdStyle}>
                          <span style={{
                            background: `${getEventTypeColor(log.eventType)}18`,
                            color: getEventTypeColor(log.eventType),
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            letterSpacing: '0.3px'
                          }}>
                            {log.eventType}
                          </span>
                        </td>
                        <td style={{ ...tdStyle, maxWidth: '400px' }}>
                          <span style={{ fontSize: '0.8rem', color: '#c9d1d9' }}>{log.details}</span>
                        </td>
                        <td style={tdStyle}>
                          <code style={{ fontSize: '0.75rem', color: '#8b949e', background: '#0d1117', padding: '2px 6px', borderRadius: '3px' }}>
                            {log.ipAddress || '—'}
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Security Pagination */}
              {securityPages > 1 && (
                <div style={paginationStyle}>
                  <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>
                    Page {securityPage} of {securityPages} ({securityTotal} events)
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      disabled={securityPage === 1}
                      onClick={() => setSecurityPage(securityPage - 1)}
                      style={pageBtnStyle(securityPage === 1)}
                    >
                      Previous
                    </button>
                    <button
                      disabled={securityPage === securityPages}
                      onClick={() => setSecurityPage(securityPage + 1)}
                      style={pageBtnStyle(securityPage === securityPages)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════
           BACKUP & RESTORE TAB
         ══════════════════════════════════════ */}
      {activeTab === 'backup' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Export Card */}
          <div style={{
            ...panelStyle,
            borderLeft: '4px solid #56d364'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ ...panelHeaderStyle, color: '#56d364' }}>📤 Export Database Backup</h3>
                <p style={{ color: '#8b949e', fontSize: '0.8rem', marginTop: '6px', lineHeight: '1.5', maxWidth: '500px' }}>
                  Download a complete JSON snapshot of all collections (Users, Blogs, Leads, Services, SEO Settings).
                  Store this file securely — it contains all application data.
                </p>
                <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {['Users', 'Blogs', 'Leads', 'Services', 'SEO'].map(item => (
                    <span key={item} style={{
                      background: 'rgba(86,211,100,0.08)',
                      color: '#56d364',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 600
                    }}>
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={handleExportBackup}
                disabled={exporting}
                style={{
                  background: 'linear-gradient(135deg, #238636, #2ea043)',
                  color: '#fff',
                  border: 'none',
                  padding: '0.75rem 1.8rem',
                  borderRadius: '8px',
                  cursor: exporting ? 'not-allowed' : 'pointer',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  opacity: exporting ? 0.6 : 1,
                  whiteSpace: 'nowrap',
                  transition: 'opacity 0.2s ease'
                }}
              >
                {exporting ? '⏳ Exporting...' : '📥 Download Backup'}
              </button>
            </div>
          </div>

          {/* Restore Card */}
          <div style={{
            ...panelStyle,
            borderLeft: '4px solid #f85149'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ ...panelHeaderStyle, color: '#f85149' }}>📥 Restore From Backup</h3>
                <p style={{ color: '#8b949e', fontSize: '0.8rem', marginTop: '6px', lineHeight: '1.5', maxWidth: '500px' }}>
                  Upload a previously exported JSON backup file to replace all current data.
                  <strong style={{ color: '#f85149' }}> This is a destructive operation</strong> — all existing records will be overwritten.
                </p>
                <div style={{
                  marginTop: '0.75rem',
                  background: 'rgba(248,81,73,0.08)',
                  border: '1px solid rgba(248,81,73,0.2)',
                  borderRadius: '8px',
                  padding: '0.75rem 1rem',
                  fontSize: '0.78rem',
                  color: '#ff7b72',
                  lineHeight: '1.4'
                }}>
                  ⚠️ <strong>Warning:</strong> Restoring a backup will permanently delete and replace ALL data in Users, Blogs, Leads, Services, and SEO collections.
                  Ensure you have a current backup before proceeding.
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <input
                  type="file"
                  accept=".json"
                  ref={fileInputRef}
                  onChange={handleRestoreBackup}
                  style={{ display: 'none' }}
                  id="backup-file-input"
                />
                <button
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  disabled={restoring}
                  style={{
                    background: 'rgba(248,81,73,0.1)',
                    color: '#f85149',
                    border: '1px solid rgba(248,81,73,0.3)',
                    padding: '0.75rem 1.8rem',
                    borderRadius: '8px',
                    cursor: restoring ? 'not-allowed' : 'pointer',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    opacity: restoring ? 0.6 : 1,
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {restoring ? '⏳ Restoring...' : '📤 Upload & Restore'}
                </button>
                <span style={{ fontSize: '0.7rem', color: '#6e7681', textAlign: 'center' }}>
                  Only .json files accepted
                </span>
              </div>
            </div>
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

const panelStyle = {
  background: '#161b22',
  border: '1px solid #30363d',
  borderRadius: '12px',
  padding: '1.5rem'
};

const panelHeaderStyle = {
  color: '#fff',
  fontSize: '1.05rem',
  fontWeight: 700,
  margin: 0
};

const loadingStyle = {
  color: '#8b949e',
  textAlign: 'center',
  padding: '2rem'
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
  fontSize: '0.9rem'
};

const thStyle = {
  padding: '0.8rem 1rem',
  fontSize: '0.8rem',
  fontWeight: 600
};

const tdStyle = {
  padding: '0.8rem 1rem'
};

const paginationStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: '1rem',
  borderTop: '1px solid #30363d',
  paddingTop: '1rem'
};

const pageBtnStyle = (disabled) => ({
  background: '#21262d',
  border: '1px solid #30363d',
  color: '#fff',
  padding: '0.4rem 0.8rem',
  borderRadius: '6px',
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontSize: '0.8rem',
  opacity: disabled ? 0.5 : 1
});

export default LogsAndBackup;
