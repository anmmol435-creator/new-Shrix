import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const StaffAttendance = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Filters
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD

  // Unsaved changes tracking
  const [attendanceEdits, setAttendanceEdits] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const navigate = useNavigate();

  // Fetch attendance when date changes
  useEffect(() => {
    const fetchAttendance = async () => {
      setLoading(true);
      setError('');
      setSuccess('');
      setAttendanceEdits({});
      
      const token = localStorage.getItem('shrix_admin_token');
      try {
        const res = await fetch(`${API_BASE}/attendance/staff?date=${selectedDate}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          if (res.status === 403) throw new Error('Access Denied. Only Managers and Admins can view this page.');
          throw new Error('Failed to retrieve staff attendance');
        }
        
        const data = await res.json();
        setStaff(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [selectedDate]);

  const handleStatusChange = (staffId, newStatus) => {
    setAttendanceEdits(prev => ({ ...prev, [staffId]: newStatus }));
  };

  const handleSaveAttendance = async () => {
    const recordsToUpdate = Object.keys(attendanceEdits).map(staffId => ({
      targetId: staffId,
      status: attendanceEdits[staffId]
    }));

    if (recordsToUpdate.length === 0) return;

    setIsSaving(true);
    setError('');
    setSuccess('');
    const token = localStorage.getItem('shrix_admin_token');

    try {
      const res = await fetch(`${API_BASE}/attendance/mark`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          targetType: 'User',
          date: selectedDate,
          records: recordsToUpdate
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save attendance');

      setSuccess(`Successfully saved attendance for ${recordsToUpdate.length} staff members.`);
      
      // Update local state
      setStaff(prev => prev.map(member => ({
        ...member,
        status: attendanceEdits[member._id] || member.status
      })));
      setAttendanceEdits({});
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Present': return { bg: 'rgba(46,160,67,0.15)', text: '#56d364' };
      case 'Absent': return { bg: 'rgba(248,81,73,0.15)', text: '#ff7b72' };
      case 'Late': return { bg: 'rgba(210,153,34,0.15)', text: '#d29922' };
      case 'Half-day': return { bg: 'rgba(88,166,255,0.15)', text: '#58a6ff' };
      default: return { bg: 'rgba(139,148,158,0.15)', text: '#8b949e' };
    }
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

      {/* Top Controls */}
      <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-end', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '250px' }}>
          <label style={{ fontSize: '0.85rem', color: '#8b949e', fontWeight: 600 }}>Select Working Date</label>
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ background: '#0d1117', border: '1px solid #30363d', borderRadius: '8px', color: '#fff', padding: '0.8rem', fontSize: '1rem', outline: 'none' }}
          />
        </div>
        
        <div>
          <button
            onClick={handleSaveAttendance}
            disabled={Object.keys(attendanceEdits).length === 0 || isSaving}
            style={{
              background: Object.keys(attendanceEdits).length > 0 ? '#28a745' : '#30363d',
              color: Object.keys(attendanceEdits).length > 0 ? '#fff' : '#8b949e',
              border: 'none',
              padding: '0.8rem 1.5rem',
              borderRadius: '8px',
              cursor: Object.keys(attendanceEdits).length > 0 ? 'pointer' : 'not-allowed',
              fontWeight: 600,
              fontSize: '1rem',
              transition: 'all 0.2s ease'
            }}
          >
            {isSaving ? 'Saving...' : `Save ${Object.keys(attendanceEdits).length} Changes`}
          </button>
        </div>
      </div>

      {/* Attendance Grid */}
      <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#8b949e' }}>Loading staff roster...</div>
        ) : staff.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#8b949e' }}>No staff members found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#0d1117', borderBottom: '1px solid #30363d', color: '#8b949e' }}>
                  <th style={{ padding: '1rem 1.5rem' }}>Staff Member Name</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Role Tier</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Current Status</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Mark Attendance</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((member) => {
                  const currentStatus = attendanceEdits[member._id] || member.status;
                  const statusColors = getStatusColor(currentStatus);
                  
                  return (
                    <tr key={member._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>
                        {member.name}
                        <div style={{ fontSize: '0.75rem', color: '#8b949e', fontWeight: 'normal', marginTop: '2px' }}>{member.email}</div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span style={{
                          background: member.role === 'Admin' ? 'rgba(248,81,73,0.15)' : member.role === 'Manager' ? 'rgba(210,153,34,0.15)' : 'rgba(88,166,255,0.15)',
                          color: member.role === 'Admin' ? '#ff7b72' : member.role === 'Manager' ? '#d29922' : '#58a6ff',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold'
                        }}>{member.role}</span>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span style={{
                          background: statusColors.bg,
                          color: statusColors.text,
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem'
                        }}>
                          {currentStatus === 'Not Marked' && '⚪'}
                          {currentStatus === 'Present' && '✅'}
                          {currentStatus === 'Absent' && '❌'}
                          {currentStatus === 'Late' && '⏰'}
                          {currentStatus === 'Half-day' && '🌗'}
                          {currentStatus}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            onClick={() => handleStatusChange(member._id, 'Present')}
                            style={actionBtnStyle(currentStatus === 'Present', '#2ea043')}
                          >P</button>
                          <button 
                            onClick={() => handleStatusChange(member._id, 'Absent')}
                            style={actionBtnStyle(currentStatus === 'Absent', '#f85149')}
                          >A</button>
                          <button 
                            onClick={() => handleStatusChange(member._id, 'Late')}
                            style={actionBtnStyle(currentStatus === 'Late', '#d29922')}
                          >L</button>
                          <button 
                            onClick={() => handleStatusChange(member._id, 'Half-day')}
                            style={actionBtnStyle(currentStatus === 'Half-day', '#58a6ff')}
                          >H</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const actionBtnStyle = (isActive, color) => ({
  background: isActive ? color : 'transparent',
  color: isActive ? '#fff' : color,
  border: `1px solid ${isActive ? color : '#30363d'}`,
  width: '32px',
  height: '32px',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: 'bold',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s ease',
  outline: 'none'
});

export default StaffAttendance;
