import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import Alert from '../components/Alert.jsx';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    try {
      const { data } = await api.post('/login', form);
      localStorage.setItem('token', data.token);
      setAlert({ type: 'success', text: `Welcome back, ${data.user.name}!` });
    } catch (err) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="auth-title">Welcome Back</h2>
      <p className="auth-subtitle">Please login to your account.</p>

      {alert && <Alert type={alert.type}>{alert.text}</Alert>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" name="email" className="form-control" placeholder="name@example.com"
            required value={form.email} onChange={handleChange} />
        </div>
        <div className="mb-4">
          <label className="form-label">Password</label>
          <PasswordInput name="password" placeholder="Enter your password"
            value={form.password} onChange={handleChange} />
        </div>
        <button className="btn btn-main" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
      </form>

      <div className="text-center mt-3">
        <Link to="/forgot-password" className="auth-link">Forgot your password?</Link>
      </div>
      <div className="auth-divider"></div>
      <p className="text-center mb-0 auth-link">
        Don't have an account? <Link to="/register" className="auth-link-strong">Register here</Link>
      </p>
    </AuthLayout>
  );
}
