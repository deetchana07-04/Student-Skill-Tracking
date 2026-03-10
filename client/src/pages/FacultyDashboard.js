import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';
import { API } from '../api';

export default function FacultyDashboard() {
  const { user, logout, getToken } = useAuth();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentSkills, setStudentSkills] = useState([]);
  const [studentFeedback, setStudentFeedback] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const token = getToken();

  useEffect(() => {
    const load = async () => {
      try {
        const [st, perf] = await Promise.all([
          fetch(`${API}/faculty/students`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
          fetch(`${API}/faculty/performance`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
        ]);
        setStudents(st);
        setPerformance(perf);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  useEffect(() => {
    if (!selectedStudent) return;
    const load = async () => {
      const [sk, fb] = await Promise.all([
        fetch(`${API}/faculty/students/${selectedStudent._id}/skills`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(`${API}/faculty/students/${selectedStudent._id}/feedback`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
      ]);
      setStudentSkills(sk);
      setStudentFeedback(fb);
    };
    load();
  }, [selectedStudent, token]);

  const verifySkill = async (skillId, status, remarks = '') => {
    try {
      await fetch(`${API}/faculty/skills/${skillId}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, remarks })
      });
      setStudentSkills(prev => prev.map(s => s._id === skillId ? { ...s, status } : s));
    } catch (err) {
      alert(err.message);
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !feedbackMsg.trim()) return;
    try {
      await fetch(`${API}/faculty/students/${selectedStudent._id}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: feedbackMsg })
      });
      setFeedbackMsg('');
      const fb = await fetch(`${API}/faculty/students/${selectedStudent._id}/feedback`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json());
      setStudentFeedback(fb);
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteFeedback = async (feedbackId) => {
    if (!confirm('Delete this feedback?')) return;
    try {
      const res = await fetch(`${API}/faculty/feedback/${feedbackId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Delete failed');
      setStudentFeedback(prev => prev.filter(f => String(f._id) !== String(feedbackId)));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-logo">⚡ SkillTrack</div>
        <nav>
          <button className="active">Students</button>
          <button onClick={() => window.location.href = user?.role === 'admin' ? '/admin' : '/faculty'}>
            {user?.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
          </button>
        </nav>
        <div className="sidebar-user">
          <div className="avatar">{user?.name?.[0]}</div>
          <span>{user?.name}</span>
          <span className="role">Faculty</span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <h1>Faculty Dashboard</h1>
          <p>Monitor and guide student skill development</p>
        </header>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">{students.length}</span>
            <span className="stat-label">Students</span>
          </div>
          <div className="stat-card approved">
            <span className="stat-value">{performance.reduce((a, p) => a + p.approved, 0)}</span>
            <span className="stat-label">Approved Skills</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-value">{performance.reduce((a, p) => a + p.pending, 0)}</span>
            <span className="stat-label">Pending Review</span>
          </div>
        </div>

        <div className="faculty-layout">
          <div className="student-list">
            <h3>Students</h3>
            {loading ? <div className="loading-row"><div className="spinner" /></div> : (
              students.map(s => (
                <div
                  key={s._id}
                  className={`student-item ${selectedStudent?._id === s._id ? 'selected' : ''}`}
                  onClick={() => setSelectedStudent(s)}
                >
                  <div className="student-item-name">{s.name}</div>
                  <div className="student-item-email">{s.email}</div>
                </div>
              ))
            )}
          </div>

          <div className="student-detail">
            {!selectedStudent ? (
              <p className="empty">Select a student to view details</p>
            ) : (
              <>
                <h2>{selectedStudent.name}</h2>
                <p className="muted">{selectedStudent.email} • {selectedStudent.department || 'N/A'}</p>
                <div className="student-info-row">
                  <span>CGPA: <strong>{selectedStudent.cgpa != null ? selectedStudent.cgpa : '—'}</strong></span>
                  <span>Year: <strong>{selectedStudent.yearOfStudy != null ? selectedStudent.yearOfStudy : '—'}</strong></span>
                  <span>Attendance: <strong>{selectedStudent.attendancePercentage != null ? `${selectedStudent.attendancePercentage}%` : '—'}</strong></span>
                </div>

                <form onSubmit={submitFeedback} className="feedback-form">
                  <textarea placeholder="Add feedback for this student..." value={feedbackMsg} onChange={e => setFeedbackMsg(e.target.value)} rows={2} />
                  <button type="submit" className="btn-primary">Send Feedback</button>
                </form>

                <h3>Feedback</h3>
                <div className="feedback-list">
                  {studentFeedback.length === 0 && <p className="empty">No feedback yet</p>}
                  {studentFeedback.map(f => (
                    <div key={f._id} className="feedback-card feedback-with-delete">
                      <p>{f.message}</p>
                      <span className="feedback-meta">— {f.faculty?.name}</span>
                      <button type="button" className="btn-delete-feedback" onClick={() => deleteFeedback(f._id)} title="Delete feedback">Delete</button>
                    </div>
                  ))}
                </div>

                <h3>Skills</h3>
                <div className="skill-grid">
                  {studentSkills.map(s => (
                    <div key={s._id} className={`skill-card status-${s.status}`}>
                      <div className="skill-header">
                        <h4>{s.name}</h4>
                        <span className={`badge ${s.status}`}>{s.status}</span>
                      </div>
                      <p>{s.category} • {s.proficiency}</p>
                      {s.status === 'pending' && (
                        <div className="verify-actions">
                          <button className="btn-approve" onClick={() => verifySkill(s._id, 'approved')}>Approve</button>
                          <button className="btn-reject" onClick={() => verifySkill(s._id, 'rejected')}>Reject</button>
                        </div>
                      )}
                      {s.remarks && <p className="remarks">{s.remarks}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
