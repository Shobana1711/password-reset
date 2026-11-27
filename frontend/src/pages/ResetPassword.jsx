import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../api.js';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import Alert from '../components/Alert.jsx';

// Returns strength score 0-4 and a label/colour for the progress bar
const getPasswordStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score++;
  const levels = [
    { label: 'Too short', color: '#dc3545' },
    { label: 'Weak', color: '#dc3545' },
    { label: 'Fair', color: '#ffc107' },
    { label: 'Good', color: '#20c997' },
    { label: 'Strong', color: '#198754' },
  ];
  return { score, ...levels[score] };
};

export default function ResetPassword() {
  const { token } = useParams(); // random string from the email link
  const navigate = useNavigate();

  // checking | valid | invalid | expired | done
  const [status, setStatus] = useState('checking');
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  // Flow: load page -> pass random string to DB -> match? allow reset : reject
  useEffect(() => {
    const verifyToken = async () => {
      try {
        await api.get(`/reset-password/${token}`);
        setStatus('valid');
      } catch (err) {
        setStatus(err.response?.data?.code === 'EXPIRED' ? 'expired' : 'invalid');
      }
    };
    verifyToken();
  }, [token]);

  // Flow: enter new password -> change password in DB -> end
  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (form.password !== form.confirm) {
      return setAlert({ type: 'danger', text: 'Passwords do not match' });
    }

    setLoading(true);
    try {
      await api.post(`/reset-password/${token}`, { password: form.password });
      setStatus('done');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      if (err.response?.data?.code === 'EXPIRED') return setStatus('expired');
      if (err.response?.data?.code === 'INVALID') return setStatus('invalid');
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Something went wrong' });
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(form.password);

  return (
    <AuthLayout>
      {status === 'checking' && (
        <div className="text-center py-5">
          <div className="spinner-border"></div>
          <p className="mt-3 auth-link">Verifying your link...</p>
        </div>
      )}

      {(status === 'invalid' || status === 'expired') && (
        <div className="text-center">
          <div className="auth-icon danger">
            <i className={`bi ${status === 'expired' ? 'bi-clock-history' : 'bi-x-octagon'}`}></i>
          </div>
          <h2 className="auth-title">{status === 'expired' ? 'Link Expired' : 'Invalid Link'}</h2>
          <p className="auth-subtitle">
            {status === 'expired'
              ? 'This reset link has expired. Please request a new one.'
              : 'This reset link is invalid or has already been used.'}
          </p>
          <Link to="/forgot-password" className="btn btn-main d-inline-block text-decoration-none">
            Request a new link
          </Link>
        </div>
      )}

      {status === 'done' && (
        <div className="text-center">
          <div className="auth-icon success"><i className="bi bi-check2-circle"></i></div>
          <h2 className="auth-title">Password Updated</h2>
          <p className="auth-subtitle">Your password was changed. Redirecting to login...</p>
          <Link to="/login" className="auth-link-strong">Go to login now</Link>
        </div>
      )}

      {status === 'valid' && (
        <>
          <div className="auth-icon"><i className="bi bi-shield-lock"></i></div>
          <div className="stepper"><span className="dot active"></span><span className="dot active"></span><span className="dot active"></span></div>
          <h2 className="auth-title">Reset Password</h2>
          <p className="auth-subtitle">Create a new password for your account.</p>

          {alert && <Alert type={alert.type}>{alert.text}</Alert>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">New password</label>
              <PasswordInput placeholder="Enter new password" minLength={6} value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
              {form.password && (
                <>
                  <div className="strength">
                    <div style={{ width: `${(strength.score / 4) * 100}%`, background: strength.color }}></div>
                  </div>
                  <small style={{ color: strength.color }}>{strength.label}</small>
                </>
              )}
            </div>
            <div className="mb-4">
              <label className="form-label">Confirm password</label>
              <PasswordInput placeholder="Re-enter new password" minLength={6} value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
            </div>
            <button className="btn btn-main" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
