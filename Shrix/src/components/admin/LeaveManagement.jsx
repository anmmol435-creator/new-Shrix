import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_BASE } from '../../config/api';

const LeaveManagement = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('my-leaves');
  
  // Staff State
  const [balances, setBalances] = useState(null);
  const [myRequests, setMyRequests] = useState([]);
  const [baseSalary, setBaseSalary] = useState(0);
  
  // Request Form State
  const [leaveType, setLeaveType] = useState('Casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Manager State
  const [allRequests, setAllRequests] = useState([]);
  const [managerLoading, setManagerLoading] = useState(false);

  // Admin Staff Balances State
  const [staffBalances, setStaffBalances] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  
  // Sidebar State
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  
  // Sidebar Form State
  const [editBaseSalary, setEditBaseSalary] = useState(0);
  const [editCasualAdj, setEditCasualAdj] = useState(0);
  const [editSickAdj, setEditSickAdj] = useState(0);
  const [editMedicalAdj, setEditMedicalAdj] = useState(0);
  const [sidebarUpdating, setSidebarUpdating] = useState(false);

  // Privacy Lock State
  const [salaryUnlocked, setSalaryUnlocked] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [unlockLoading, setUnlockLoading] = useState(false);

  // Set Custom Salary Password State
  const [newSalaryPassword, setNewSalaryPassword] = useState('');
  const [confirmSalaryPassword, setConfirmSalaryPassword] = useState('');
  const [customPasswordError, setCustomPasswordError] = useState('');
  const [customPasswordSuccess, setCustomPasswordSuccess] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const storedUser = localStorage.getItem('shrix_admin_user');
    if (!storedUser) {
      navigate('/admin/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    
    if (parsedUser.role === 'Staff') {
      fetchMyData();
    } else {
      setActiveTab('approvals');
      fetchAllRequests();
    }
  }, [navigate, location.state?.refreshAt]);

  useEffect(() => {
    if (activeTab === 'staff-balances' && ['Admin', 'Manager'].includes(user?.role)) {
      fetchStaffBalances();
    }
  }, [activeTab, user]);

  const fetchStaffBalances = async () => {
    setStaffLoading(true);
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/leaves/staff-balances`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch staff balances');
      const data = await res.json();
      setStaffBalances(data);
    } catch (err) {
      console.error(err);
    } finally {
      setStaffLoading(false);
    }
  };

  const fetchMyData = async () => {
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/leaves/my-balance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch data');
      const data = await res.json();
      setBalances(data.balances);
      setMyRequests(data.requests);
      setBaseSalary(data.baseSalary || 0);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllRequests = async () => {
    setManagerLoading(true);
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/leaves/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch requests');
      const data = await res.json();
      setAllRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setManagerLoading(false);
    }
  };

  const getDeductionDisplay = (req, bSalary) => {
    if (req.salaryDeductedAmount > 0) {
      return { text: `- ₹${req.salaryDeductedAmount.toFixed(2)}`, color: '#ff7b72' };
    } else if (req.salaryDeductedAmount < 0) {
      return { text: `+ ₹${Math.abs(req.salaryDeductedAmount).toFixed(2)}`, color: '#56d364' };
    } else if (req.type === 'CompensationWork') {
      const days = Math.ceil((new Date(req.endDate) - new Date(req.startDate)) / (1000 * 60 * 60 * 24)) + 1;
      const amount = days * ((bSalary || 0) / 30);
      return { text: `+ ₹${amount.toFixed(2)}`, color: '#56d364', isFallback: true };
    }
    return { text: '-', color: '#8b949e' };
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    // Check dates
    if (!startDate || !endDate) {
      return setFormError('Please select both start and end dates.');
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      return setFormError('End date cannot be before start date.');
    }

    const daysRequested = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Show warnings if needed
    if (leaveType === 'Casual' && balances && daysRequested > balances.casualBalance) {
      const extraDays = daysRequested - balances.casualBalance;
      const deductionPerDay = baseSalary / 30;
      const totalDeduction = extraDays * deductionPerDay;
      const confirmMsg = `WARNING: You only have ${balances.casualBalance} casual leaves. You are requesting ${daysRequested}. The extra ${extraDays} day(s) will result in a salary deduction of ₹${totalDeduction.toFixed(2)} (₹${deductionPerDay.toFixed(2)} per day). Do you want to proceed?`;
      if (!window.confirm(confirmMsg)) {
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/leaves/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ type: leaveType, startDate, endDate, reason })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit request');

      setFormSuccess('Request submitted successfully!');
      setLeaveType('Casual');
      setStartDate('');
      setEndDate('');
      setReason('');
      fetchMyData(); // Refresh balances and list
    } catch (err) {
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveReject = async (id, status) => {
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/leaves/${id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update request');
      fetchAllRequests();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveStaffChanges = async () => {
    setSidebarUpdating(true);
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/admin/users/${selectedStaff._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          baseSalary: Number(editBaseSalary),
          leaveAdjustments: {
            casual: Number(editCasualAdj),
            sick: Number(editSickAdj),
            medical: Number(editMedicalAdj)
          }
        })
      });

      if (!res.ok) throw new Error('Failed to update staff');
      
      setShowSidebar(false);
      fetchStaffBalances(); // Refresh list
    } catch (err) {
      alert(err.message);
    } finally {
      setSidebarUpdating(false);
    }
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    setUnlockError('');
    setUnlockLoading(true);
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/auth/verify-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ password: unlockPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Verification failed');
      
      setSalaryUnlocked(true);
      setShowUnlockModal(false);
      setUnlockPassword('');
    } catch (err) {
      setUnlockError(err.message);
    } finally {
      setUnlockLoading(false);
    }
  };

  const handleUpdateSalaryPassword = async (e) => {
    e.preventDefault();
    setCustomPasswordError('');
    setCustomPasswordSuccess('');
    
    if (newSalaryPassword !== confirmSalaryPassword) {
      return setCustomPasswordError('Passwords do not match');
    }

    setIsUpdatingPassword(true);
    try {
      const token = localStorage.getItem('shrix_admin_token');
      const res = await fetch(`${API_BASE}/auth/update-salary-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ newSalaryPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update password');
      
      setCustomPasswordSuccess('Salary unlock password updated successfully!');
      setNewSalaryPassword('');
      setConfirmSalaryPassword('');
    } catch (err) {
      setCustomPasswordError(err.message);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (!user) return <div style={{ color: '#8b949e' }}>Loading...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #30363d', paddingBottom: '1rem' }}>
        {user.role === 'Staff' && (
          <>
            <button 
              onClick={() => setActiveTab('my-leaves')}
              style={tabBtnStyle(activeTab === 'my-leaves')}
            >My Leaves & Balances</button>
            <button 
              onClick={() => setActiveTab('request-leave')}
              style={tabBtnStyle(activeTab === 'request-leave')}
            >Apply for Leave</button>
            <button 
              onClick={() => setActiveTab('leave-ledger')}
              style={tabBtnStyle(activeTab === 'leave-ledger')}
            >Leave Ledger</button>
          </>
        )}
        {['Admin', 'Manager'].includes(user.role) && (
          <button 
            onClick={() => setActiveTab('approvals')}
            style={tabBtnStyle(activeTab === 'approvals')}
          >Pending Approvals & History</button>
        )}
        {['Admin', 'Manager'].includes(user.role) && (
          <button 
            onClick={() => setActiveTab('staff-balances')}
            style={tabBtnStyle(activeTab === 'staff-balances')}
          >Staff Balances</button>
        )}
      </div>

      {/* Staff View: Balances & My Requests */}
      {activeTab === 'my-leaves' && balances && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '-1rem' }}>
            <button 
              onClick={() => {
                if(salaryUnlocked) setSalaryUnlocked(false);
                else setShowUnlockModal(true);
              }}
              style={{ ...actionBtnStyle, background: 'rgba(88,166,255,0.1)', color: '#58a6ff', border: '1px solid rgba(88,166,255,0.4)' }}
            >
              {salaryUnlocked ? '🔒 Lock Salary Info' : '🔓 Unlock Salary Info'}
            </button>
          </div>
          {/* Balances Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div style={balanceCardStyle}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#8b949e', fontSize: '1rem' }}>Casual Leaves</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff' }}>{balances.casualBalance}</div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: '#8b949e' }}>Available to use (Carries over)</p>
            </div>
            <div style={balanceCardStyle}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#8b949e', fontSize: '1rem' }}>Sick Leaves</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff' }}>{balances.sickBalance}</div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: '#8b949e' }}>Available this month</p>
            </div>
            <div style={balanceCardStyle}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#8b949e', fontSize: '1rem' }}>Medical Leaves</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff' }}>{balances.medicalBalance}</div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: '#8b949e' }}>Available this year</p>
            </div>
            <div style={balanceCardStyle}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#8b949e', fontSize: '1rem' }}>Base Salary</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff' }}>{salaryUnlocked ? `₹${baseSalary}` : '****'}</div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: '#8b949e' }}>Per month</p>
            </div>
            <div style={balanceCardStyle}>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#8b949e', fontSize: '1rem' }}>Est. Final Salary</h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: balances.totalDeductionsThisMonth > 0 ? '#ff7b72' : '#56d364' }}>
                {salaryUnlocked ? `₹${baseSalary - (balances.totalDeductionsThisMonth || 0)}` : '****'}
              </div>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: '#8b949e' }}>After leave deductions</p>
            </div>
          </div>

          {/* Warning for extra casual leaves */}
          <div style={{ background: 'rgba(210,153,34,0.1)', border: '1px solid rgba(210,153,34,0.4)', color: '#d29922', padding: '1rem', borderRadius: '8px', fontSize: '0.9rem' }}>
            <strong>💡 Note:</strong> You earn 1 Casual Leave per month. If you take more than your available balance, it will be marked as an Extra Leave and deducted from your salary (₹{(baseSalary/30).toFixed(2)} per day). You can submit a <strong>Compensation Work</strong> request for working on Saturdays to avoid this deduction.
          </div>

          {/* Custom Salary Password Block */}
          <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#fff', fontSize: '1.1rem' }}>Set Salary Unlock Password</h3>
            <p style={{ margin: '0 0 1.5rem 0', color: '#8b949e', fontSize: '0.9rem' }}>Create a custom password to unlock your salary details securely.</p>
            {customPasswordError && <div style={{ background: 'rgba(248,81,73,0.15)', color: '#ff7b72', padding: '0.8rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>{customPasswordError}</div>}
            {customPasswordSuccess && <div style={{ background: 'rgba(46,160,67,0.15)', color: '#56d364', padding: '0.8rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>{customPasswordSuccess}</div>}
            <form onSubmit={handleUpdateSalaryPassword} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ flex: '1', minWidth: '200px' }}>
                <input 
                  type="password" 
                  placeholder="New Password" 
                  value={newSalaryPassword} 
                  onChange={(e) => setNewSalaryPassword(e.target.value)} 
                  style={inputStyle} 
                  required 
                />
              </div>
              <div style={{ flex: '1', minWidth: '200px' }}>
                <input 
                  type="password" 
                  placeholder="Confirm Password" 
                  value={confirmSalaryPassword} 
                  onChange={(e) => setConfirmSalaryPassword(e.target.value)} 
                  style={inputStyle} 
                  required 
                />
              </div>
              <button type="submit" disabled={isUpdatingPassword} style={{ ...actionBtnStyle, background: '#2ea043', color: '#fff', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '6px' }}>
                {isUpdatingPassword ? 'Saving...' : 'Set Password'}
              </button>
            </form>
          </div>

          {/* My Requests Table */}
          <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #30363d' }}>
              <h3 style={{ margin: 0, color: '#fff' }}>My Request History</h3>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#0d1117', color: '#8b949e', borderBottom: '1px solid #30363d' }}>
                  <th style={{ padding: '1rem 1.5rem' }}>Type</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Dates</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Reason</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Status</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Deduction</th>
                </tr>
              </thead>
              <tbody>
                {myRequests.length === 0 ? (
                  <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#8b949e' }}>No requests found.</td></tr>
                ) : myRequests.map(req => (
                  <tr key={req._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{req.type === 'CompensationWork' ? 'Extra Work (Sat)' : req.type}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>{new Date(req.startDate).toLocaleDateString()} to {new Date(req.endDate).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>{req.reason}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{
                        background: req.status === 'Approved' ? 'rgba(46,160,67,0.15)' : req.status === 'Rejected' ? 'rgba(248,81,73,0.15)' : 'rgba(210,153,34,0.15)',
                        color: req.status === 'Approved' ? '#56d364' : req.status === 'Rejected' ? '#ff7b72' : '#d29922',
                        padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold'
                      }}>{req.status}</span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: getDeductionDisplay(req, baseSalary).color }}>
                      {getDeductionDisplay(req, baseSalary).text}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Staff View: Request Form */}
      {activeTab === 'request-leave' && (
        <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '2rem', maxWidth: '600px' }}>
          <h2 style={{ margin: '0 0 1.5rem 0', color: '#fff' }}>Submit Request</h2>
          
          {formError && <div style={{ background: 'rgba(248,81,73,0.15)', border: '1px solid rgba(248,81,73,0.4)', color: '#ff7b72', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{formError}</div>}
          {formSuccess && <div style={{ background: 'rgba(46,160,67,0.15)', border: '1px solid rgba(46,160,67,0.4)', color: '#56d364', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{formSuccess}</div>}

          <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: '#8b949e', fontSize: '0.9rem', fontWeight: 600 }}>Request Type</label>
              <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} style={inputStyle}>
                <option value="Casual">Casual Leave</option>
                <option value="Sick">Sick Leave</option>
                <option value="Medical">Medical Leave</option>
                <option value="CompensationWork">Compensation Work</option>
                <option value="Earned">Earned Leave</option>
                <option value="Maternity">Maternity Leave</option>
                <option value="Bereavement">Bereavement Leave</option>
                <option value="LeaveWithoutLedger">Leave Without Ledger</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                <label style={{ color: '#8b949e', fontSize: '0.9rem', fontWeight: 600 }}>Start Date</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={inputStyle} required />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                <label style={{ color: '#8b949e', fontSize: '0.9rem', fontWeight: 600 }}>End Date</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={inputStyle} required />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: '#8b949e', fontSize: '0.9rem', fontWeight: 600 }}>Reason / Details</label>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} style={{ ...inputStyle, minHeight: '100px' }} placeholder="Provide a brief reason..." required />
            </div>

            <button type="submit" disabled={isSubmitting} style={{
              background: '#2ea043', color: '#fff', border: '1px solid rgba(240,246,252,0.1)',
              padding: '0.8rem', borderRadius: '6px', fontWeight: 600, fontSize: '1rem', cursor: isSubmitting ? 'not-allowed' : 'pointer',
              marginTop: '1rem', transition: 'all 0.2s ease'
            }}>
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>
      )}

      {/* Staff View: Leave Ledger */}
      {activeTab === 'leave-ledger' && balances && (
        <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid #30363d' }}>
            <h3 style={{ margin: 0, color: '#fff' }}>Leave Ledger</h3>
            <p style={{ margin: '0.5rem 0 0 0', color: '#8b949e', fontSize: '0.9rem' }}>Overview of your total leaves, taken, and balances.</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#0d1117', color: '#8b949e', borderBottom: '1px solid #30363d' }}>
                  <th style={{ padding: '1rem 1.5rem' }}>Leave Type</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Total Leaves</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Leaves Taken</th>
                  <th style={{ padding: '1rem 1.5rem' }}>Balance</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Casual Leave</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{balances.totalCasualEarned}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{balances.regularCasualTaken}</td>
                  <td style={{ padding: '1rem 1.5rem', color: balances.casualBalance < 0 ? '#ff7b72' : '#c9d1d9', fontWeight: 600 }}>{balances.casualBalance}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Sick Leave</td>
                  <td style={{ padding: '1rem 1.5rem' }}>1 / month</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{1 - balances.sickBalance}</td>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{balances.sickBalance}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Medical Leave</td>
                  <td style={{ padding: '1rem 1.5rem' }}>15 / year</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{15 - balances.medicalBalance}</td>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{balances.medicalBalance}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Earned Leave</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{balances.earnedTaken || 0}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Maternity Leave</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{balances.maternityTaken || 0}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Bereavement Leave</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{balances.bereavementTaken || 0}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Leave Without Ledger</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{balances.leaveWithoutLedgerTaken || 0}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manager/Admin View: Approvals */}
      {activeTab === 'approvals' && (
        <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid #30363d', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: '#fff' }}>All Staff Requests</h3>
            <button 
              onClick={() => {
                if(salaryUnlocked) setSalaryUnlocked(false);
                else setShowUnlockModal(true);
              }}
              style={{ ...actionBtnStyle, background: 'rgba(88,166,255,0.1)', color: '#58a6ff', border: '1px solid rgba(88,166,255,0.4)' }}
            >
              {salaryUnlocked ? '🔒 Lock Salary Info' : '🔓 Unlock Salary Info'}
            </button>
          </div>
          
          {managerLoading ? (
             <div style={{ padding: '3rem', textAlign: 'center', color: '#8b949e' }}>Loading requests...</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#0d1117', color: '#8b949e', borderBottom: '1px solid #30363d' }}>
                    <th style={{ padding: '1rem 1.5rem' }}>Staff Details</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Request Type</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Dates</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Salary Deduction</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Status</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allRequests.length === 0 ? (
                    <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#8b949e' }}>No requests found.</td></tr>
                  ) : allRequests.map(req => (
                    <tr key={req._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{req.user?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#8b949e' }}>Salary: {salaryUnlocked ? `₹${req.user?.baseSalary || 0}` : '****'}</div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{req.type === 'CompensationWork' ? 'Extra Work (Sat)' : req.type}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {new Date(req.startDate).toLocaleDateString()} - {new Date(req.endDate).toLocaleDateString()}
                        <div style={{ fontSize: '0.75rem', color: '#8b949e', marginTop: '4px' }}>Reason: {req.reason}</div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span style={{ color: getDeductionDisplay(req, req.user?.baseSalary).color, fontWeight: getDeductionDisplay(req, req.user?.baseSalary).color !== '#8b949e' ? 'bold' : 'normal' }}>
                          {salaryUnlocked ? getDeductionDisplay(req, req.user?.baseSalary).text : '****'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span style={{
                          background: req.status === 'Approved' ? 'rgba(46,160,67,0.15)' : req.status === 'Rejected' ? 'rgba(248,81,73,0.15)' : 'rgba(210,153,34,0.15)',
                          color: req.status === 'Approved' ? '#56d364' : req.status === 'Rejected' ? '#ff7b72' : '#d29922',
                          padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold'
                        }}>{req.status}</span>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {req.status === 'Pending' && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => handleApproveReject(req._id, 'Approved')} style={{ ...actionBtnStyle, background: 'rgba(46,160,67,0.1)', color: '#56d364', border: '1px solid rgba(46,160,67,0.4)' }}>Approve</button>
                            <button onClick={() => handleApproveReject(req._id, 'Rejected')} style={{ ...actionBtnStyle, background: 'rgba(248,81,73,0.1)', color: '#ff7b72', border: '1px solid rgba(248,81,73,0.4)' }}>Reject</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Admin/Manager View: Staff Balances */}
      {activeTab === 'staff-balances' && ['Admin', 'Manager'].includes(user.role) && (
        <div style={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid #30363d', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: '#fff' }}>Staff Balances & Details</h3>
            <button 
              onClick={() => {
                if(salaryUnlocked) setSalaryUnlocked(false);
                else setShowUnlockModal(true);
              }}
              style={{ ...actionBtnStyle, background: 'rgba(88,166,255,0.1)', color: '#58a6ff', border: '1px solid rgba(88,166,255,0.4)' }}
            >
              {salaryUnlocked ? '🔒 Lock Salary Info' : '🔓 Unlock Salary Info'}
            </button>
          </div>
          
          {staffLoading ? (
             <div style={{ padding: '3rem', textAlign: 'center', color: '#8b949e' }}>Loading staff balances...</div>
          ) : (
             <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#0d1117', color: '#8b949e', borderBottom: '1px solid #30363d' }}>
                    <th style={{ padding: '1rem 1.5rem' }}>Staff Member</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Base Salary</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Est. Final Salary</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Casual Balance</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Sick Balance</th>
                    <th style={{ padding: '1rem 1.5rem' }}>Medical Balance</th>
                    {['Admin', 'Manager'].includes(user.role) && <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {staffBalances.map(staff => (
                    <tr key={staff._id} style={{ borderBottom: '1px solid #21262d', color: '#c9d1d9' }}>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{staff.name} <span style={{ fontSize:'0.75rem', color:'#8b949e', display:'block', fontWeight: 'normal' }}>{staff.email}</span></td>
                      <td style={{ padding: '1rem 1.5rem' }}>{salaryUnlocked ? `₹${staff.baseSalary || 0}` : '****'}</td>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: staff.balances?.totalDeductionsThisMonth > 0 ? '#ff7b72' : '#56d364' }}>
                        {salaryUnlocked ? `₹${(staff.baseSalary || 0) - (staff.balances?.totalDeductionsThisMonth || 0)}` : '****'}
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>{staff.balances?.casualBalance || 0}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>{staff.balances?.sickBalance || 0}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>{staff.balances?.medicalBalance || 0}</td>
                      {['Admin', 'Manager'].includes(user.role) && (
                        <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                          <button 
                            onClick={() => {
                              setSelectedStaff(staff);
                              setEditBaseSalary(staff.baseSalary || 0);
                              setEditCasualAdj(staff.leaveAdjustments?.casual || 0);
                              setEditSickAdj(staff.leaveAdjustments?.sick || 0);
                              setEditMedicalAdj(staff.leaveAdjustments?.medical || 0);
                              setShowSidebar(true);
                            }}
                            style={{ ...actionBtnStyle, background: 'rgba(88,166,255,0.1)', color: '#58a6ff', border: '1px solid rgba(88,166,255,0.4)' }}
                          >
                            ✏️ Edit
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Edit Sidebar */}
      {showSidebar && selectedStaff && (
        <>
          <div 
            onClick={() => setShowSidebar(false)}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 }} 
          />
          <div style={{
            position: 'fixed', top: 0, right: 0, bottom: 0, width: '400px', maxWidth: '100%', background: '#0d1117', 
            borderLeft: '1px solid #30363d', zIndex: 1000, padding: '2rem', display: 'flex', flexDirection: 'column', 
            overflowY: 'auto', boxShadow: '-5px 0 25px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0, color: '#fff', fontSize: '1.25rem' }}>Edit Staff Details</h2>
              <button onClick={() => setShowSidebar(false)} style={{ background: 'none', border: 'none', color: '#8b949e', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <div style={{ color: '#8b949e', fontSize: '0.9rem' }}>Staff Member</div>
              <div style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600 }}>{selectedStaff.name}</div>
              <div style={{ color: '#8b949e', fontSize: '0.85rem' }}>{selectedStaff.email}</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', color: '#8b949e', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 600 }}>Base Salary (₹)</label>
                <input type="number" value={editBaseSalary} onChange={(e) => setEditBaseSalary(e.target.value)} style={inputStyle} />
              </div>
              
              <div style={{ background: '#161b22', padding: '1rem', borderRadius: '8px', border: '1px solid #30363d' }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#c9d1d9' }}>Manual Leave Entry</h4>
                <p style={{ fontSize: '0.8rem', color: '#8b949e', marginBottom: '1rem' }}>Enter total casual leaves taken this month to auto-calculate deductions (1 free per month). Enter adjustments for sick/medical.</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ color: '#c9d1d9', fontSize: '0.9rem' }}>Total Casual Leaves</label>
                    <input type="number" min="0" value={editCasualAdj} onChange={(e) => setEditCasualAdj(e.target.value)} style={{ ...inputStyle, width: '100px', padding: '0.5rem' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ color: '#c9d1d9', fontSize: '0.9rem' }}>Sick Leave Adj.</label>
                    <input type="number" value={editSickAdj} onChange={(e) => setEditSickAdj(e.target.value)} style={{ ...inputStyle, width: '100px', padding: '0.5rem' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ color: '#c9d1d9', fontSize: '0.9rem' }}>Medical Leave Adj.</label>
                    <input type="number" value={editMedicalAdj} onChange={(e) => setEditMedicalAdj(e.target.value)} style={{ ...inputStyle, width: '100px', padding: '0.5rem' }} />
                  </div>
                </div>
              </div>

              <button 
                onClick={handleSaveStaffChanges}
                disabled={sidebarUpdating}
                style={{
                  background: '#2ea043', color: '#fff', border: 'none', padding: '0.8rem', borderRadius: '6px', 
                  fontWeight: 600, fontSize: '1rem', cursor: sidebarUpdating ? 'not-allowed' : 'pointer', marginTop: '1rem'
                }}
              >
                {sidebarUpdating ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Password Modal */}
      {showUnlockModal && (
        <>
          <div 
            onClick={() => setShowUnlockModal(false)}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 999 }} 
          />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            background: '#161b22', border: '1px solid #30363d', borderRadius: '12px', padding: '2rem',
            width: '90%', maxWidth: '400px', zIndex: 1000, boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#fff' }}>Unlock Salary Information</h3>
            <p style={{ margin: '0 0 1.5rem 0', color: '#8b949e', fontSize: '0.9rem' }}>Please enter your password to view sensitive salary details.</p>
            {unlockError && <div style={{ background: 'rgba(248,81,73,0.15)', border: '1px solid rgba(248,81,73,0.4)', color: '#ff7b72', padding: '0.8rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>{unlockError}</div>}
            <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input 
                type="password" 
                placeholder="Password" 
                value={unlockPassword} 
                onChange={(e) => setUnlockPassword(e.target.value)} 
                style={inputStyle} 
                required 
                autoFocus
              />
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowUnlockModal(false)} style={{ ...actionBtnStyle, background: 'transparent', color: '#8b949e', border: 'none' }}>Cancel</button>
                <button type="submit" disabled={unlockLoading} style={{ ...actionBtnStyle, background: '#2ea043', color: '#fff', border: 'none', padding: '0.6rem 1.2rem' }}>
                  {unlockLoading ? 'Verifying...' : 'Unlock'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}

    </div>
  );
};

const tabBtnStyle = (active) => ({
  background: active ? '#21262d' : 'transparent',
  color: active ? '#fff' : '#8b949e',
  border: `1px solid ${active ? '#30363d' : 'transparent'}`,
  padding: '0.6rem 1.2rem',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: active ? 600 : 500,
  fontSize: '0.9rem',
  transition: 'all 0.2s ease',
  outline: 'none'
});

const balanceCardStyle = {
  background: '#161b22',
  border: '1px solid #30363d',
  borderRadius: '12px',
  padding: '1.5rem',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center'
};

const inputStyle = {
  background: '#0d1117',
  border: '1px solid #30363d',
  borderRadius: '6px',
  color: '#c9d1d9',
  padding: '0.8rem',
  fontSize: '0.95rem',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  colorScheme: 'dark'
};

const actionBtnStyle = {
  padding: '0.4rem 0.8rem',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '0.8rem',
  fontWeight: 600,
  outline: 'none'
};

export default LeaveManagement;
