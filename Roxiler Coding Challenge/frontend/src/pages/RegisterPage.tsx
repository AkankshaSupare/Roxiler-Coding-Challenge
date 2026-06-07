import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const PWD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

function pwdStrength(pwd: string): number {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd)) score++;
  if (pwd.length >= 12) score++;
  return score;
}

const ROLES = [
  { value: 'admin', label: 'System Administrator' },
  { value: 'user', label: 'Normal User' },
  { value: 'store_owner', label: 'Store Owner' },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.length < 20 || form.name.length > 60) e.name = 'Name must be 20–60 characters';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email address';
    if (!PWD_REGEX.test(form.password)) e.password = 'Must be 8-16 chars with 1 uppercase & 1 special character';
    if (!form.address) e.address = 'Address is required';
    else if (form.address.length > 400) e.address = 'Address max 400 characters';
    if (!form.role) e.role = 'Please select a role';
    return e;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await api.post('/users/register', form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setServerError(Array.isArray(msg) ? msg.join(', ') : msg || 'Registration failed');
    } finally { setLoading(false); }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const strength = pwdStrength(form.password);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'var(--danger)', 'var(--warning)', 'var(--primary)', 'var(--success)'][strength];

  return (
    <div className="auth-layout">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="logo">⭐</div>
          <h1>Join StoreRater</h1>
          <p>Create your account and start rating your favourite stores today.</p>
          <div className="auth-features">
            <div className="auth-feature"><span>✅</span><span>Free to sign up</span></div>
            <div className="auth-feature"><span>⭐</span><span>Rate stores 1–5 stars</span></div>
            <div className="auth-feature"><span>✏️</span><span>Modify ratings anytime</span></div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-box">
          <h2>Create Account</h2>
          <p className="subtitle">Fill in your details to get started</p>

          {serverError && <div className="alert alert-error">⚠ {serverError}</div>}
          {success && <div className="alert alert-success">✓ Account created! Redirecting to login...</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(20–60 chars)</span></label>
              <input className={`form-control ${errors.name ? 'error' : ''}`}
                placeholder="Enter your full name" value={form.name} onChange={set('name')} required />
              {errors.name && <p className="error-msg">⚠ {errors.name}</p>}
              <p className="form-hint">{form.name.length}/60 characters</p>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input className={`form-control ${errors.email ? 'error' : ''}`}
                type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
              {errors.email && <p className="error-msg">⚠ {errors.email}</p>}
            </div>

            <div className="form-group">
              <label>Address <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(max 400 chars)</span></label>
              <input className={`form-control ${errors.address ? 'error' : ''}`}
                placeholder="Your full address" value={form.address} onChange={set('address')} required />
              {errors.address && <p className="error-msg">⚠ {errors.address}</p>}
            </div>

            <div className="form-group">
              <label>Role</label>
              <select className={`form-control ${errors.role ? 'error' : ''}`} value={form.role} onChange={set('role')} required>
                {ROLES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              {errors.role && <p className="error-msg">⚠ {errors.role}</p>}
            </div>

            <div className="form-group">
              <label>Password</label>
              <input className={`form-control ${errors.password ? 'error' : ''}`}
                type="password" placeholder="Min 8 chars, 1 uppercase, 1 special" value={form.password} onChange={set('password')} required />
              {form.password && (
                <>
                  <div className="pwd-strength" style={{ marginTop: '.5rem' }}>
                    {[1,2,3,4].map(i => (
                      <div key={i} className={`pwd-bar ${i <= strength ? (strength <= 1 ? 'weak' : strength <= 2 ? 'medium' : 'strong') : ''}`} />
                    ))}
                  </div>
                  <p className="form-hint" style={{ color: strengthColor }}>{strengthLabel}</p>
                </>
              )}
              {errors.password && <p className="error-msg">⚠ {errors.password}</p>}
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading || success}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="divider" />
          <p style={{ textAlign: 'center', fontSize: '.875rem', color: 'var(--gray-500)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
