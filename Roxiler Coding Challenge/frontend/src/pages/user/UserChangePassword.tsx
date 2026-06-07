import { useState, FormEvent } from 'react';
import api from '../../api';
import PageLayout from '../../components/PageLayout';

const PWD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/;

export default function UserChangePassword() {
  const [form, setForm] = useState({ current: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!PWD_REGEX.test(form.password)) { setError('Password must be 8-16 chars with 1 uppercase & 1 special character'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.patch('/users/me/password', { password: form.password });
      setSuccess('Password updated successfully!');
      setForm({ current: '', password: '', confirm: '' });
    } catch { setError('Failed to update password. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <PageLayout title="Change Password" subtitle="Update your account password">
      <div style={{ maxWidth: 480 }}>
        <div className="card">
          <div className="card-header"><h3>🔑 Password Settings</h3></div>
          <div className="card-body">
            {error && <div className="alert alert-error">⚠ {error}</div>}
            {success && <div className="alert alert-success">✓ {success}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>New Password</label>
                <input className="form-control" type="password"
                  placeholder="8-16 chars, 1 uppercase, 1 special"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
                <p className="form-hint">Min 8 chars • Max 16 chars • 1 uppercase • 1 special character</p>
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input className="form-control" type="password"
                  placeholder="Re-enter new password"
                  value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} required />
                {form.confirm && form.password !== form.confirm && (
                  <p className="error-msg">⚠ Passwords do not match</p>
                )}
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Updating...' : '✓ Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
