import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form States
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('Full Stack Web Development');
  const [courseDuration, setCourseDuration] = useState('6 months');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [batchNumber, setBatchNumber] = useState('B1');
  const [status, setStatus] = useState('Active');

  const navigate = useNavigate();

  const fetchStudents = async () => {
    const token = localStorage.getItem('shrix_admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to retrieve students');
      
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [navigate]);

  const handleOpenCreate = () => {
    setEditMode(false);
    setSelectedStudent(null);
    setName('');
    setEmail('');
    setPhone('');
    setCourse('Full Stack Web Development');
    setCourseDuration('6 months');
    setStartDate('');
    setEndDate('');
    setBatchNumber('B1');
    setStatus('Active');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleOpenEdit = (student) => {
    setEditMode(true);
    setSelectedStudent(student);
    setName(student.name);
    setEmail(student.email || '');
    setPhone(student.phone);
    setCourse(student.course);
    setCourseDuration(student.courseDuration || '6 months');
    setStartDate(student.startDate ? student.startDate.split('T')[0] : '');
    setEndDate(student.endDate ? student.endDate.split('T')[0] : '');
    setBatchNumber(student.batchNumber);
    setStatus(student.status);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = localStorage.getItem('shrix_admin_token');
    const url = editMode ? `${API_BASE}/students/${selectedStudent._id}` : `${API_BASE}/students`;
    const method = editMode ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, email, phone, course, courseDuration, startDate, endDate, batchNumber, status })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Operation failed');

      setSuccess(editMode ? 'Student updated successfully!' : 'New student enrolled successfully!');
      setShowModal(false);
      fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student record?')) return;
    
    setError('');
    setSuccess('');
    const token = localStorage.getItem('shrix_admin_token');

    try {
      const res = await fetch(`${API_BASE}/students/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Delete operation failed');

      setSuccess('Student deleted successfully!');
      fetchStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div style={{ color: '#8b949e', textAlign: 'center', padding: '3rem' }}><h3>Fetching student directory...</h3></div>;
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
        <p style={{ color: '#8b949e', fontSize: '0.9rem' }}>Manage enrolled students and their batch assignments.</p>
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
          ➕ Enroll New Student
        </button>
      </div>

      {/* Students Table */}
      <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #30363d', color: '#8b949e' }}>
              <th style={{ padding: '0.8rem 1rem' }}>Name</th>
              <th style={{ padding: '0.8rem 1rem' }}>Contact</th>
              <th style={{ padding: '0.8rem 1rem' }}>Course</th>
              <th style={{ padding: '0.8rem 1rem' }}>Duration</th>
              <th style={{ padding: '0.8rem 1rem' }}>Start Date</th>
              <th style={{ padding: '0.8rem 1rem' }}>End Date</th>
              <th style={{ padding: '0.8rem 1rem' }}>Batch</th>
              <th style={{ padding: '0.8rem 1rem' }}>Status</th>
              <th style={{ padding: '0.8rem 1rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: '#8b949e' }}>No students found.</td>
              </tr>
            ) : students.map((s) => (
              <tr key={s._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                <td style={{ padding: '0.8rem 1rem', fontWeight: 600 }}>{s.name}</td>
                <td style={{ padding: '0.8rem 1rem' }}>
                  <div style={{ fontSize: '0.8rem' }}>📞 {s.phone}</div>
                  {s.email && <div style={{ fontSize: '0.75rem', color: '#8b949e' }}>✉️ {s.email}</div>}
                </td>
                <td style={{ padding: '0.8rem 1rem' }}>{s.course}</td>
                <td style={{ padding: '0.8rem 1rem', color: '#8b949e' }}>{s.courseDuration || 'N/A'}</td>
                <td style={{ padding: '0.8rem 1rem' }}>{s.startDate ? new Date(s.startDate).toLocaleDateString() : 'N/A'}</td>
                <td style={{ padding: '0.8rem 1rem' }}>{s.endDate ? new Date(s.endDate).toLocaleDateString() : 'N/A'}</td>
                <td style={{ padding: '0.8rem 1rem' }}>
                  <span style={{ background: 'rgba(88,166,255,0.15)', color: '#58a6ff', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                    {s.batchNumber}
                  </span>
                </td>
                <td style={{ padding: '0.8rem 1rem' }}>
                  <span style={{
                    background: s.status === 'Active' ? 'rgba(46,160,67,0.15)' : s.status === 'Graduated' ? 'rgba(210,153,34,0.15)' : 'rgba(248,81,73,0.15)',
                    color: s.status === 'Active' ? '#56d364' : s.status === 'Graduated' ? '#d29922' : '#ff7b72',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold'
                  }}>{s.status}</span>
                </td>
                <td style={{ padding: '0.8rem 1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button onClick={() => handleOpenEdit(s)} style={smallBtnStyle('#58a6ff', 'rgba(88,166,255,0.1)')}>✏️ Edit</button>
                  <button onClick={() => handleDelete(s._id)} style={smallBtnStyle('#ff7b72', 'rgba(248,81,73,0.1)')}>🗑️ Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Popup */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 200, padding: '1rem'
        }}>
          <div style={{
            background: '#161b22', border: '1px solid #30363d', borderRadius: '16px',
            width: '100%', maxWidth: '500px', padding: '2rem', color: '#fff',
            display: 'flex', flexDirection: 'column', gap: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{editMode ? 'Edit Student Details' : 'Enroll New Student'}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Email Address (Optional)</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
                </div>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Phone Number</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} required style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Course Name</label>
                  <input type="text" value={course} onChange={(e) => setCourse(e.target.value)} required style={inputStyle} />
                </div>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Course Duration</label>
                  <select value={courseDuration} onChange={(e) => setCourseDuration(e.target.value)} style={selectStyle}>
                    <option value="6 weeks">6 weeks</option>
                    <option value="6 months">6 months</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Start Date</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={inputStyle} />
                </div>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>End Date</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={inputStyle} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Batch Number</label>
                  <input type="text" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} placeholder="e.g. B1, B2" required style={inputStyle} />
                </div>
                
                <div style={inputGroupStyle}>
                  <label style={labelStyle}>Enrollment Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} style={selectStyle}>
                    <option value="Active">Active</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Dropout">Dropout</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                style={{
                  background: '#28a745', color: '#fff', border: 'none', padding: '0.8rem',
                  borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '0.5rem'
                }}
              >
                {editMode ? 'Save Changes' : 'Enroll Student'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const smallBtnStyle = (color, bg) => ({
  background: bg, color, border: `1px solid ${color}50`, padding: '0.35rem 0.7rem',
  borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600
});
const inputGroupStyle = { display: 'flex', flexDirection: 'column', gap: '0.35rem' };
const labelStyle = { fontSize: '0.8rem', color: '#8b949e', fontWeight: 500 };
const inputStyle = { background: '#0d1117', border: '1px solid #30363d', borderRadius: '8px', color: '#fff', padding: '0.65rem 0.8rem', fontSize: '0.9rem', outline: 'none' };
const selectStyle = { ...inputStyle, padding: '0.65rem 0.5rem' };

export default StudentManagement;
