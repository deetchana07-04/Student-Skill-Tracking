import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';
import { API } from '../api';

export default function StudentDashboard() {
  const { user, logout, getToken, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('skills');
  const [profileForm, setProfileForm] = useState({ cgpa: '', yearOfStudy: '', attendancePercentage: '' });
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [showAddCert, setShowAddCert] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', proficiency: 'Beginner', description: '' });
  const [certForm, setCertForm] = useState({ title: '', issuingOrganization: '' });

  const token = getToken();

  useEffect(() => {
    const load = async () => {
      try {
        const [sk, cert, fb, cats] = await Promise.all([
          fetch(`${API}/skills/my-skills`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
          fetch(`${API}/skills/certifications/my`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
          fetch(`${API}/feedback/my`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
          fetch(`${API}/skills/categories`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).catch(() => [])
        ]);
        setSkills(sk);
        setCertifications(cert);
        setFeedback(fb);
        setCategories(cats);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, showAddSkill, showAddCert]);

  useEffect(() => {
    if (user && activeTab === 'profile') {
      setProfileForm({
        cgpa: user.cgpa ?? '',
        yearOfStudy: user.yearOfStudy ?? '',
        attendancePercentage: user.attendancePercentage ?? ''
      });
    }
  }, [activeTab, user]);

  useEffect(() => {
    if (activeTab === 'feedback' && token) {
      fetch(`${API}/feedback/my`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(fb => setFeedback(fb))
        .catch(() => {});
    }
  }, [activeTab, token]);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API}/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      setForm({ name: '', category: '', proficiency: 'Beginner', description: '' });
      setShowAddSkill(false);
      const sk = await fetch(`${API}/skills/my-skills`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json());
      setSkills(sk);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddCert = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', certForm.title);
    fd.append('issuingOrganization', certForm.issuingOrganization);
    const fileInput = document.getElementById('cert-file');
    if (fileInput?.files[0]) fd.append('file', fileInput.files[0]);
    try {
      await fetch(`${API}/skills/certifications`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      setCertForm({ title: '', issuingOrganization: '' });
      setShowAddCert(false);
      const cert = await fetch(`${API}/skills/certifications/my`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json());
      setCertifications(cert);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!token) { alert('Session expired. Please login again.'); return; }
    try {
      const payload = {
        cgpa: profileForm.cgpa === '' ? null : profileForm.cgpa,
        yearOfStudy: profileForm.yearOfStudy === '' ? null : profileForm.yearOfStudy,
        attendancePercentage: profileForm.attendancePercentage === '' ? null : profileForm.attendancePercentage
      };
      const res = await fetch(`${API}/auth/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Update failed');
      await refreshUser();
      alert('Profile saved successfully!');
    } catch (err) {
      alert(err.message || 'Failed to save profile');
    }
  };

  const handleUpdateSkill = async (id, proficiency) => {
    try {
      await fetch(`${API}/skills/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ proficiency })
      });
      setSkills(prev => prev.map(s => s._id === id ? { ...s, proficiency } : s));
    } catch (err) {
      alert(err.message);
    }
  };

  const approved = skills.filter(s => s.status === 'approved').length;
  const pending = skills.filter(s => s.status === 'pending').length;

  const hasProfileChanges = activeTab === 'profile' && user && (
    String(profileForm.cgpa || '') !== String(user.cgpa ?? '') ||
    String(profileForm.yearOfStudy || '') !== String(user.yearOfStudy ?? '') ||
    String(profileForm.attendancePercentage || '') !== String(user.attendancePercentage ?? '')
  );

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-logo">⚡ SkillTrack</div>
        <nav>
          <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>Profile</button>
          <button className={activeTab === 'skills' ? 'active' : ''} onClick={() => setActiveTab('skills')}>My Skills</button>
          <button className={activeTab === 'certs' ? 'active' : ''} onClick={() => setActiveTab('certs')}>Certifications</button>
          <button className={activeTab === 'feedback' ? 'active' : ''} onClick={() => setActiveTab('feedback')}>Feedback</button>
        </nav>
        <div className="sidebar-user">
          <div className="avatar">{user?.name?.[0]}</div>
          <span>{user?.name}</span>
          <span className="role">Student</span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <h1>My Skill Profile</h1>
          <p>Track and showcase your skill development</p>
        </header>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">{skills.length}</span>
            <span className="stat-label">Total Skills</span>
          </div>
          <div className="stat-card approved">
            <span className="stat-value">{approved}</span>
            <span className="stat-label">Approved</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-value">{pending}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>

        {activeTab === 'profile' && (
          <section className="section">
            <h2>My Profile</h2>
            <form className="modal-form" onSubmit={handleUpdateProfile}>
              <div className="profile-row">
                <label>CGPA</label>
                <input type="number" step="0.01" min="0" max="10" placeholder="e.g. 8.5" value={profileForm.cgpa} onChange={e => setProfileForm({...profileForm, cgpa: e.target.value})} />
              </div>
              <div className="profile-row">
                <label>Year of Study</label>
                <input type="number" min="1" max="5" placeholder="1-5" value={profileForm.yearOfStudy} onChange={e => setProfileForm({...profileForm, yearOfStudy: e.target.value})} />
              </div>
              <div className="profile-row">
                <label>Attendance %</label>
                <input type="number" step="0.5" min="0" max="100" placeholder="0-100" value={profileForm.attendancePercentage} onChange={e => setProfileForm({...profileForm, attendancePercentage: e.target.value})} />
              </div>
              {hasProfileChanges && <button type="submit" className="btn-primary">Save Profile</button>}
            </form>
          </section>
        )}

        {activeTab === 'skills' && (
          <section className="section">
            <div className="section-head">
              <h2>Skills</h2>
              <button className="btn-add" onClick={() => setShowAddSkill(true)}>+ Add Skill</button>
            </div>
            {showAddSkill && (
              <form className="modal-form" onSubmit={handleAddSkill}>
                <input placeholder="Skill Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                <input placeholder="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} list="categories" required />
                <datalist id="categories">{categories.map(c => <option key={c._id} value={c.name} />)}</datalist>
                <select value={form.proficiency} onChange={e => setForm({...form, proficiency: e.target.value})}>
                  <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option>
                </select>
                <textarea placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} />
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Add</button>
                  <button type="button" onClick={() => setShowAddSkill(false)} className="btn-ghost">Cancel</button>
                </div>
              </form>
            )}
            {loading ? <div className="loading-row"><div className="spinner" /></div> : (
              <div className="skill-grid">
                {skills.map(s => (
                  <div key={s._id} className={`skill-card status-${s.status}`}>
                    <div className="skill-header">
                      <h3>{s.name}</h3>
                      <span className={`badge ${s.status}`}>{s.status}</span>
                    </div>
                    <p className="skill-category">{s.category}</p>
                    <select value={s.proficiency} onChange={e => handleUpdateSkill(s._id, e.target.value)} className="proficiency-select">
                      <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option>
                    </select>
                    {s.remarks && <p className="remarks">Remarks: {s.remarks}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'certs' && (
          <section className="section">
            <div className="section-head">
              <h2>Certifications</h2>
              <button className="btn-add" onClick={() => setShowAddCert(true)}>+ Add Certification</button>
            </div>
            {showAddCert && (
              <form className="modal-form" onSubmit={handleAddCert}>
                <input placeholder="Title" value={certForm.title} onChange={e => setCertForm({...certForm, title: e.target.value})} required />
                <input placeholder="Issuing Organization" value={certForm.issuingOrganization} onChange={e => setCertForm({...certForm, issuingOrganization: e.target.value})} />
                <input type="file" id="cert-file" accept=".pdf,.jpg,.jpeg,.png" />
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Upload</button>
                  <button type="button" onClick={() => setShowAddCert(false)} className="btn-ghost">Cancel</button>
                </div>
              </form>
            )}
            <div className="cert-list">
              {certifications.map(c => (
                <div key={c._id} className="cert-card">
                  <h4>{c.title}</h4>
                  <p>{c.issuingOrganization || 'N/A'}</p>
                  {c.fileUrl && <a href={`${API.replace('/api', '')}${c.fileUrl}`} target="_blank" rel="noreferrer">View file</a>}
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'feedback' && (
          <section className="section">
            <h2>Faculty Feedback</h2>
            <div className="feedback-list">
              {feedback.length === 0 && <p className="empty">No feedback yet</p>}
              {feedback.map(f => (
                <div key={f._id} className="feedback-card">
                  <p>{f.message}</p>
                  <span className="feedback-meta">— {f.faculty?.name} {f.rating && `⭐ ${f.rating}`}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
