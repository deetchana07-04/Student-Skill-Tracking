import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';
import { API } from '../api';

export default function AdminDashboard() {
  const { user, logout, getToken } = useAuth();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({});
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddCat, setShowAddCat] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: 'password123', role: 'student', cgpa: '', yearOfStudy: '', attendancePercentage: '' });
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const token = getToken();

  const students = users.filter(u => u.role === 'student');
  const faculty = users.filter(u => u.role === 'faculty');

  useEffect(() => {
    const load = async () => {
      try {
        const [u, c, s, r] = await Promise.all([
          fetch(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
          fetch(`${API}/admin/categories`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
          fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
          fetch(`${API}/admin/reports/skills-summary`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
        ]);
        setUsers(u);
        setCategories(c);
        setStats(s);
        setReport(r);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, showAddUser, showAddCat]);

  const addUser = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(userForm)
      });
      setUserForm({ name: '', email: '', password: 'password123', role: 'student', cgpa: '', yearOfStudy: '', attendancePercentage: '' });
      setShowAddUser(false);
      const u = await fetch(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json());
      setUsers(u);
    } catch (err) {
      alert(err.message);
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API}/admin/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(catForm)
      });
      setCatForm({ name: '', description: '' });
      setShowAddCat(false);
      const c = await fetch(`${API}/admin/categories`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json());
      setCategories(c);
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleUserActive = async (u) => {
    try {
      await fetch(`${API}/admin/users/${u._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !u.isActive })
      });
      setUsers(prev => prev.map(x => x._id === u._id ? { ...x, isActive: !x.isActive } : x));
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteUser = async (id, role) => {
    if (role === 'admin' || !confirm('Delete this user?')) return;
    try {
      await fetch(`${API}/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setUsers(prev => prev.filter(x => x._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-logo">⚡ SkillTrack</div>
        <nav>
          <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>Users</button>
          <button className={tab === 'categories' ? 'active' : ''} onClick={() => setTab('categories')}>Categories</button>
          <button className={tab === 'reports' ? 'active' : ''} onClick={() => setTab('reports')}>Reports</button>
          <button onClick={() => window.location.href = '/faculty'}>Faculty Panel</button>
        </nav>
        <div className="sidebar-user">
          <div className="avatar admin">A</div>
          <span>{user?.name}</span>
          <span className="role">Admin</span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Manage the entire system</p>
        </header>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">{stats.students || 0}</span>
            <span className="stat-label">Students</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.faculty || 0}</span>
            <span className="stat-label">Faculty</span>
          </div>
          <div className="stat-card approved">
            <span className="stat-value">{stats.skills || 0}</span>
            <span className="stat-label">Total Skills</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-value">{stats.pendingSkills || 0}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>

        {tab === 'users' && (
          <section className="section">
            <div className="section-head">
              <h2>User Management</h2>
              <button className="btn-add" onClick={() => setShowAddUser(true)}>+ Add User</button>
            </div>
            {showAddUser && (
              <form className="modal-form" onSubmit={addUser}>
                <input placeholder="Name" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} required />
                <input type="email" placeholder="Email" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} required />
                <input type="password" placeholder="Password" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />
                <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                </select>
                {userForm.role === 'student' && (
                  <>
                    <input type="number" step="0.01" min="0" max="10" placeholder="CGPA" value={userForm.cgpa} onChange={e => setUserForm({...userForm, cgpa: e.target.value})} />
                    <input type="number" min="1" max="5" placeholder="Year of Study" value={userForm.yearOfStudy} onChange={e => setUserForm({...userForm, yearOfStudy: e.target.value})} />
                    <input type="number" step="0.5" min="0" max="100" placeholder="Attendance %" value={userForm.attendancePercentage} onChange={e => setUserForm({...userForm, attendancePercentage: e.target.value})} />
                  </>
                )}
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Add</button>
                  <button type="button" onClick={() => setShowAddUser(false)} className="btn-ghost">Cancel</button>
                </div>
              </form>
            )}
            <h3>Students</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>CGPA</th><th>Year</th><th>Att %</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {students.map(u => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.cgpa != null ? u.cgpa : '—'}</td>
                      <td>{u.yearOfStudy != null ? u.yearOfStudy : '—'}</td>
                      <td>{u.attendancePercentage != null ? `${u.attendancePercentage}%` : '—'}</td>
                      <td><span className={u.isActive ? 'active' : 'inactive'}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td>
                        <button className="btn-sm" onClick={() => toggleUserActive(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                        <button className="btn-sm danger" onClick={() => deleteUser(u._id, u.role)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3>Faculty</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {faculty.map(u => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td><span className={u.isActive ? 'active' : 'inactive'}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td>
                        <button className="btn-sm" onClick={() => toggleUserActive(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                        <button className="btn-sm danger" onClick={() => deleteUser(u._id, u.role)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'categories' && (
          <section className="section">
            <div className="section-head">
              <h2>Skill Categories</h2>
              <button className="btn-add" onClick={() => setShowAddCat(true)}>+ Add Category</button>
            </div>
            {showAddCat && (
              <form className="modal-form" onSubmit={addCategory}>
                <input placeholder="Category Name" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} required />
                <input placeholder="Description" value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})} />
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Add</button>
                  <button type="button" onClick={() => setShowAddCat(false)} className="btn-ghost">Cancel</button>
                </div>
              </form>
            )}
            <div className="cat-list">
              {categories.map(c => (
                <div key={c._id} className="cat-card"><h4>{c.name}</h4><p>{c.description}</p></div>
              ))}
            </div>
          </section>
        )}

        {tab === 'reports' && (
          <section className="section">
            <h2>Skills Summary Report</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Category</th><th>Total</th><th>Approved</th></tr>
                </thead>
                <tbody>
                  {report.map((r, i) => (
                    <tr key={i}>
                      <td>{r._id}</td>
                      <td>{r.count}</td>
                      <td>{r.approved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
