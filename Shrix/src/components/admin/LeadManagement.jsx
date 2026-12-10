import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const LeadManagement = () => {
  const [leads, setLeads] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search & Filter & Pagination States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLeads, setTotalLeads] = useState(0);

  // Modal / Edit States
  const [selectedLead, setSelectedLead] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [status, setStatus] = useState('New');
  const [assignedTo, setAssignedTo] = useState('');
  const [newNote, setNewNote] = useState('');

  const navigate = useNavigate();

  // Load current user context
  useEffect(() => {
    const userStr = localStorage.getItem('shrix_admin_user');
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {}
    }
  }, []);

  const fetchLeads = async () => {
    const token = localStorage.getItem('shrix_admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/admin/contacts?search=${search}&status=${statusFilter}&course=${courseFilter}&page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error('Failed to retrieve lead submissions');
      }

      const data = await res.json();
      setLeads(data.leads);
      setTotalPages(data.pages);
      setTotalLeads(data.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    const token = localStorage.getItem('shrix_admin_token');
    try {
      // Users lists (Admin only can call GET /admin/users, so we catch if forbidden)
      const res = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStaffList(data);
      }
    } catch (e) {
      console.log('Unable to load staff dropdown (not Admin)');
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [search, statusFilter, courseFilter, page, navigate]);

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleOpenEdit = (lead) => {
    setSelectedLead(lead);
    setStatus(lead.status);
    setAssignedTo(lead.assignedTo ? lead.assignedTo._id : '');
    setNewNote('');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleUpdateLead = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = localStorage.getItem('shrix_admin_token');

    try {
      const res = await fetch(`${API_BASE}/admin/contacts/${selectedLead._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          assignedTo: assignedTo || null,
          note: newNote
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update lead');
      }

      setSuccess('Lead status/notes updated successfully!');
      setShowModal(false);
      fetchLeads();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lead? (This performs a soft delete)')) return;
    
    setError('');
    setSuccess('');
    const token = localStorage.getItem('shrix_admin_token');

    try {
      const res = await fetch(`${API_BASE}/admin/contacts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Delete operation failed');
      }

      setSuccess('Lead soft-deleted successfully!');
      fetchLeads();
    } catch (err) {
      setError(err.message);
    }
  };

  // Export visible Leads to CSV Format
  const exportToCSV = () => {
    if (leads.length === 0) {
      alert('No leads available to export.');
      return;
    }

    const headers = ['Name', 'Email', 'Contact Number', 'Course Interests', 'Duration', 'Message', 'Status', 'Date Submitted'];
    const rows = leads.map(l => [
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.email}"`,
      `"${l.contactNumber}"`,
      `"${l.course}"`,
      `"${l.duration}"`,
      `"${l.message.replace(/\n/g, ' ').replace(/"/g, '""')}"`,
      `"${l.status}"`,
      `"${new Date(l.createdAt).toLocaleString()}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `shrix_leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

      {/* Leads Filter Bar */}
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
        <div style={{ display: 'flex', gap: '0.75rem', flex: 1, minWidth: '320px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="🔍 Search leads by name, email, phone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{
              flex: 2,
              minWidth: '200px',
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
            style={filterSelectStyle}
          >
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="In-Progress">In-Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select
            value={courseFilter}
            onChange={(e) => { setCourseFilter(e.target.value); setPage(1); }}
            style={filterSelectStyle}
          >
            <option value="">All Interests</option>
            <option value="Python">Python</option>
            <option value="C++">C++</option>
            <option value="JavaScript">JavaScript</option>
            <option value="Salesforce CRM">Salesforce CRM</option>
            <option value="Fullstack Development (MERN)">Fullstack Development (MERN)</option>
            <option value="UI/UX Design">UI/UX Design</option>
            <option value="Digital Marketing">Digital Marketing</option>
            <option value="Software Development">Software Development</option>
            <option value="Internship Program">Internship Program</option>
          </select>
        </div>

        <button
          onClick={exportToCSV}
          style={{
            background: '#21262d',
            color: '#c9d1d9',
            border: '1px solid #30363d',
            padding: '0.55rem 1.2rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.85rem',
            outline: 'none'
          }}
        >
          📥 Export CSV List
        </button>
      </div>

      {/* Leads Table */}
      <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
        {loading ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '2rem' }}>Loading submissions...</div>
        ) : leads.length === 0 ? (
          <div style={{ color: '#8b949e', textAlign: 'center', padding: '2rem' }}>No client leads match filters.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                    <th style={{ padding: '0.8rem 1rem' }}>Prospect Details</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Inquiry Details</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Assigned To</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.8rem 1rem' }}>Submitted</th>
                    <th style={{ padding: '0.8rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((l) => (
                    <tr key={l._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                      <td style={{ padding: '0.8rem 1rem' }}>
                        <strong style={{ color: '#fff', fontSize: '0.95rem' }}>{l.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: '2px' }}>✉️ {l.email}</div>
                        <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: '2px' }}>📞 {l.contactNumber}</div>
                      </td>
                      <td style={{ padding: '0.8rem 1rem' }}>
                        <strong>{l.course}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: '2px' }}>Duration: {l.duration}</div>
                        <div style={{ fontSize: '0.8rem', color: '#c9d1d9', marginTop: '4px', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.message}</div>
                      </td>
                      <td style={{ padding: '0.8rem 1rem', color: '#8b949e' }}>
                        {l.assignedTo ? (
                          <span style={{ color: '#58a6ff' }}>👤 {l.assignedTo.name}</span>
                        ) : (
                          <span style={{ fontStyle: 'italic', color: '#6e7681' }}>Unassigned</span>
                        )}
                      </td>
                      <td style={{ padding: '0.8rem 1rem' }}>
                        <span style={{
                          background: l.status === 'New' ? 'rgba(88,166,255,0.15)' : l.status === 'In-Progress' ? 'rgba(210,153,34,0.15)' : 'rgba(46,160,67,0.15)',
                          color: l.status === 'New' ? '#58a6ff' : l.status === 'In-Progress' ? '#d29922' : '#56d364',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold'
                        }}>{l.status}</span>
                      </td>
                      <td style={{ padding: '0.8rem 1rem', color: '#8b949e' }}>{new Date(l.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '0.8rem 1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', alignItems: 'center', minHeight: '75px' }}>
                        <button
                          onClick={() => handleOpenEdit(l)}
                          style={smallBtnStyle('#58a6ff', 'rgba(88,166,255,0.1)')}
                        >
                          👁️ View / Edit
                        </button>
                        {(currentUser?.role === 'Admin' || currentUser?.role === 'Manager') && (
                          <button
                            onClick={() => handleDeleteLead(l._id)}
                            style={smallBtnStyle('#ff7b72', 'rgba(248,81,73,0.1)')}
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', borderTop: '1px solid #30363d', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#8b949e' }}>Showing page {page} of {totalPages} ({totalLeads} leads total)</span>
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

      {/* Edit/View Lead details Modal */}
      {showModal && selectedLead && (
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
            maxWidth: '650px',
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
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Leads Details & Comments</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* View Details Card */}
            <div style={{ background: '#0d1117', border: '1px solid #30363d', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={detailLabel}>Prospect Name</div>
                  <div style={detailVal}>{selectedLead.name}</div>
                </div>
                <div>
                  <div style={detailLabel}>Email Address</div>
                  <div style={detailVal}>{selectedLead.email}</div>
                </div>
                <div>
                  <div style={detailLabel}>Contact Number</div>
                  <div style={detailVal}>{selectedLead.contactNumber}</div>
                </div>
                <div>
                  <div style={detailLabel}>Interested Course</div>
                  <div style={detailVal}>{selectedLead.course} ({selectedLead.duration})</div>
                </div>
              </div>
              <div style={{ borderTop: '1px solid #21262d', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                <div style={detailLabel}>User Message</div>
                <p style={{ ...detailVal, whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{selectedLead.message}</p>
              </div>
            </div>

            {/* Note logs list */}
            <div>
              <h4 style={{ fontSize: '0.9rem', color: '#58a6ff', marginBottom: '0.75rem' }}>Internal Activity Notes</h4>
              <div style={{ background: '#0d1117', border: '1px solid #30363d', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '180px', overflowY: 'auto' }}>
                {selectedLead.notes.length === 0 ? (
                  <div style={{ color: '#8b949e', fontSize: '0.8rem', fontStyle: 'italic' }}>No internal comments recorded for this lead yet.</div>
                ) : (
                  selectedLead.notes.map((n, i) => (
                    <div key={i} style={{ borderBottom: '1px solid #21262d', paddingBottom: '0.5rem', fontSize: '0.8rem', color: '#c9d1d9' }}>
                      {n}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Update Controls */}
            <form onSubmit={handleUpdateLead} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Lead Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} style={selectStyle}>
                    <option value="New">New</option>
                    <option value="In-Progress">In-Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Assign Staff Representative</label>
                  <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} style={selectStyle}>
                    <option value="">Unassigned</option>
                    {staffList.map(s => (
                      <option key={s._id} value={s._id}>{s.name} ({s.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={inputGroupStyle}>
                <label style={labelStyle}>Append New Action Note</label>
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Type an internal note (e.g. Called customer, scheduling call...)"
                  rows="2"
                  style={inputStyle}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: '#007bff',
                  color: '#fff',
                  border: 'none',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  marginTop: '0.5rem'
                }}
              >
                Save Details & Add Note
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

const filterSelectStyle = {
  background: '#0d1117',
  border: '1px solid #30363d',
  borderRadius: '8px',
  color: '#fff',
  padding: '0.5rem 0.5rem',
  fontSize: '0.85rem',
  outline: 'none'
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

const detailLabel = {
  fontSize: '0.75rem',
  color: '#8b949e',
  fontWeight: 500
};

const detailVal = {
  fontSize: '0.85rem',
  color: '#fff',
  fontWeight: 600,
  marginTop: '2px'
};

export default LeadManagement;
