import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', department: '', studentId: '', cgpa: '', yearOfStudy: '', attendancePercentage: '' });
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      let data;
      if (mode === 'login') {
        data = await login(form.email, form.password);
      } else {
        data = await register(form);
      }
      const role = data?.role || form.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'faculty') navigate('/faculty');
      else navigate('/student');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className="login-page"
      style={{
        backgroundImage: "url('https://www.shutterstock.com/image-illustration/business-icons-on-blue-background-space-2569015503')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="login-bg">
        <div className="shape shape-1" />
        <div className="shape shape-2" />
        <div className="shape shape-3" />
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <h1>SkillTrack</h1>
          </div>
          <p className="tagline">Track • Develop • Showcase</p>
        </div>

        <div className="tab-switch">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign In</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Sign Up</button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-msg">{error}</div>}

          {mode === 'register' && (
            <>
              <input type="text" name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required />
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
              </select>
              {form.role === 'student' && (
                <>
                  <input type="text" name="studentId" placeholder="Student ID" value={form.studentId} onChange={handleChange} />
                  <input type="number" name="cgpa" placeholder="CGPA (e.g. 8.5)" step="0.01" min="0" max="10" value={form.cgpa} onChange={handleChange} />
                  <input type="number" name="yearOfStudy" placeholder="Year of Study (1-5)" min="1" max="5" value={form.yearOfStudy} onChange={handleChange} />
                  <input type="number" name="attendancePercentage" placeholder="Attendance % (0-100)" min="0" max="100" step="0.5" value={form.attendancePercentage} onChange={handleChange} />
                </>
              )}
              <input type="text" name="department" placeholder="Department" value={form.department} onChange={handleChange} />
            </>
          )}

          <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
          <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required minLength={6} />

          <button type="submit" className="btn-primary">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="login-hint">
          Run npm run seed to create admin (admin@skilltrack.edu / admin123)
        </p>
      </div>
    </div>
  );
}