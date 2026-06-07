import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import PageLayout from '../../components/PageLayout';

const PWD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

export default function AdminAddUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.length < 20 || form.name.length > 60) e.name = 'Name must be 20–60 characters';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email address';
    if (!PWD_REGEX.test(form.password)) e.password = 'Must be 8-16 chars with 1 uppercase & 1 special character';
    if (!form.address || form.address.length > 400) e.address = 'Address is required (max 400 chars)';
    return e;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({}); setServerError('');
    setLoading(true);
    try {
      await api.post('/users', form);
      navigate('/admin/users');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setServerError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to create user');
    } finally { setLoading(false); }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  return (
    <PageLayout
      title="Add User"
      subtitle="Create a new user account"
      actions={<Link to="/admin/users" className="btn btn-secondary">← Back</Link>}
    >
      <div style={{ maxWidth: 580 }}>
        <div className="card">
          <div className="card-header"><h3>User Information</h3></div>
          <div className="card-body">
            {serverError && <div className="alert alert-error">⚠ {serverError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name <span style={{ color: 'var(--gray-400)', textTransform: 'none', fontWeight: 400 }}>(20–60 chars)</span></label>
                <input className={`form-control ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. John Alexander Doe Smith" value={form.name} onChange={set('name')} required />
                {errors.name ? <p className="error-msg">⚠ {errors.name}</p> : <p className="form-hint">{form.name.length}/60 characters</p>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email Address</label>
                  <input className={`form-control ${errors.email ? 'error' : ''}`}
                    type="email" placeholder="user@example.com" value={form.email} onChange={set('email')} required />
                  {errors.email && <p className="error-msg">⚠ {errors.email}</p>}
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select className="form-control" value={form.role} onChange={set('role')}>
                    <option value="user">👤 Normal User</option>
                    <option value="admin">⚙️ Admin</option>
                    <option value="store_owner">🏪 Store Owner</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Address <span style={{ color: 'var(--gray-400)', textTransform: 'none', fontWeight: 400 }}>(max 400 chars)</span></label>
                <input className={`form-control ${errors.address ? 'error' : ''}`}
                  placeholder="Full address" value={form.address} onChange={set('address')} required />
                {errors.address && <p className="error-msg">⚠ {errors.address}</p>}
              </div>

              <div className="form-group">
                <label>Password</label>
                <input className={`form-control ${errors.password ? 'error' : ''}`}
                  type="password" placeholder="8-16 chars, 1 uppercase, 1 special character" value={form.password} onChange={set('password')} required />
                {errors.password && <p className="error-msg">⚠ {errors.password}</p>}
              </div>

              <div style={{ display: 'flex', gap: '.75rem', marginTop: '.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : '✓ Create User'}
                </button>
                <Link to="/admin/users" className="btn btn-secondary">Cancel</Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
