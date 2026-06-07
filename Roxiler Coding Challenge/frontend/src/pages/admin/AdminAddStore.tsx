import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import PageLayout from '../../components/PageLayout';

export default function AdminAddStore() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.length < 20 || form.name.length > 60) e.name = 'Name must be 20–60 characters';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email address';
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
      const payload: Record<string, unknown> = { name: form.name, email: form.email, address: form.address };
      if (form.ownerId) payload.ownerId = parseInt(form.ownerId);
      await api.post('/stores', payload);
      navigate('/admin/stores');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setServerError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to create store');
    } finally { setLoading(false); }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  return (
    <PageLayout
      title="Add Store"
      subtitle="Register a new store on the platform"
      actions={<Link to="/admin/stores" className="btn btn-secondary">← Back</Link>}
    >
      <div style={{ maxWidth: 580 }}>
        <div className="card">
          <div className="card-header"><h3>Store Information</h3></div>
          <div className="card-body">
            {serverError && <div className="alert alert-error">⚠ {serverError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Store Name <span style={{ color: 'var(--gray-400)', textTransform: 'none', fontWeight: 400 }}>(20–60 chars)</span></label>
                <input className={`form-control ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. The Grand Coffee House Downtown" value={form.name} onChange={set('name')} required />
                {errors.name ? <p className="error-msg">⚠ {errors.name}</p> : <p className="form-hint">{form.name.length}/60 characters</p>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input className={`form-control ${errors.email ? 'error' : ''}`}
                    type="email" placeholder="store@example.com" value={form.email} onChange={set('email')} required />
                  {errors.email && <p className="error-msg">⚠ {errors.email}</p>}
                </div>
                <div className="form-group">
                  <label>Owner ID <span style={{ color: 'var(--gray-400)', textTransform: 'none', fontWeight: 400 }}>(optional)</span></label>
                  <input className="form-control" type="number" placeholder="User ID of owner"
                    value={form.ownerId} onChange={set('ownerId')} />
                  <p className="form-hint">Leave blank if no owner yet</p>
                </div>
              </div>

              <div className="form-group">
                <label>Address</label>
                <input className={`form-control ${errors.address ? 'error' : ''}`}
                  placeholder="Full store address" value={form.address} onChange={set('address')} required />
                {errors.address && <p className="error-msg">⚠ {errors.address}</p>}
              </div>

              <div style={{ display: 'flex', gap: '.75rem', marginTop: '.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : '✓ Create Store'}
                </button>
                <Link to="/admin/stores" className="btn btn-secondary">Cancel</Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
