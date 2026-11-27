import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';
import AuthLayout from '../components/AuthLayout.jsx';
import Alert from '../components/Alert.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  // Flow: user enters email -> backend checks DB -> error OR random string mailed
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    try {
      const { data } = await api.post('/forgot-password', { email });
      setAlert({ type: 'success', text: data.message });
      setEmail('');
    } catch (err) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Something went wrong' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-icon"><i className="bi bi-envelope-at"></i></div>
      <div className="stepper"><span className="dot active"></span><span className="dot"></span><span className="dot"></span></div>
      <h2 className="auth-title">Forgot Password?</h2>
      <p className="auth-subtitle">Enter your registered email and we'll send you a reset link.</p>

      {alert && <Alert type={alert.type}>{alert.text}</Alert>}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" placeholder="name@example.com" required
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button className="btn btn-main" disabled={loading}>
          {loading ? (<><span className="spinner-border spinner-border-sm me-2"></span>Sending...</>) : 'Send Reset Link'}
        </button>
      </form>

      <div className="auth-divider"></div>
      <p className="text-center mb-0">
        <Link to="/login" className="auth-link"><i className="bi bi-arrow-left me-1"></i>Back to login</Link>
      </p>
    </AuthLayout>
  );
}
