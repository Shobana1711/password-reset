import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api.js';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import Alert from '../components/Alert.jsx';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    try {
      const { data } = await api.post('/register', form);
      setAlert({ type: 'success', text: data.message });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout variant="pink">
      <h2 className="auth-title">Create Account</h2>
      <p className="auth-subtitle">Sign up to get started.</p>

      {alert && <Alert type={alert.type}>{alert.text}</Alert>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input type="text" name="name" className="form-control" placeholder="Your full name"
            required value={form.name} onChange={handleChange} />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" name="email" className="form-control" placeholder="name@example.com"
            required value={form.email} onChange={handleChange} />
        </div>
        <div className="mb-4">
          <label className="form-label">Password</label>
          <PasswordInput name="password" placeholder="Minimum 6 characters" minLength={6}
            value={form.password} onChange={handleChange} />
        </div>
        <button className="btn btn-main" disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
      </form>

      <div className="auth-divider"></div>
      <p className="text-center mb-0 auth-link">
        Already have an account? <Link to="/login" className="auth-link-strong">Login</Link>
      </p>
    </AuthLayout>
  );
}
