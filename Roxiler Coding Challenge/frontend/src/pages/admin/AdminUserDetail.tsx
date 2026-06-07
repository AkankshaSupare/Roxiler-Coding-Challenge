import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import PageLayout from '../../components/PageLayout';

interface UserDetail { id: number; name: string; email: string; address: string; role: string; }

const roleBadge = (role: string) => {
  const map: Record<string, string> = { admin: 'badge-admin', user: 'badge-user', store_owner: 'badge-owner' };
  const label: Record<string, string> = { admin: '⚙️ Admin', user: '👤 Normal User', store_owner: '🏪 Store Owner' };
  return <span className={`badge ${map[role] || ''}`}>{label[role] || role}</span>;
};

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [ownerRating, setOwnerRating] = useState<string | null>(null);

  useEffect(() => {
    api.get(`/users/${id}`).then(async (r) => {
      setUser(r.data);
      if (r.data.role === 'store_owner') {
        try {
          const res = await api.get('/stores/admin');
          const owned = res.data.filter((s: { ownerId: number }) => s.ownerId === r.data.id);
          if (owned.length) {
            const avg = owned.reduce((a: number, s: { avgRating: string }) => a + parseFloat(s.avgRating), 0) / owned.length;
            setOwnerRating(avg.toFixed(1));
          } else setOwnerRating('No stores');
        } catch { setOwnerRating('N/A'); }
      }
    });
  }, [id]);

  if (!user) return (
    <PageLayout title="User Details">
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading...</div>
    </PageLayout>
  );

  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <PageLayout
      title="User Details"
      subtitle="Full profile information"
      actions={<Link to="/admin/users" className="btn btn-secondary">← Back to Users</Link>}
    >
      <div style={{ maxWidth: 640 }}>
        <div className="card">
          <div className="card-body">
            {/* Profile header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--gray-100)' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 700 }}>
                {initials}
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--gray-900)' }}>{user.name}</h3>
                <p style={{ color: 'var(--gray-500)', fontSize: '.875rem' }}>{user.email}</p>
                <div style={{ marginTop: '.4rem' }}>{roleBadge(user.role)}</div>
              </div>
            </div>

            {/* Details grid */}
            <div className="detail-grid">
              <div className="detail-item">
                <div className="key">Full Name</div>
                <div className="val">{user.name}</div>
              </div>
              <div className="detail-item">
                <div className="key">Email</div>
                <div className="val">{user.email}</div>
              </div>
              <div className="detail-item full">
                <div className="key">Address</div>
                <div className="val">{user.address}</div>
              </div>
              <div className="detail-item">
                <div className="key">Role</div>
                <div className="val">{roleBadge(user.role)}</div>
              </div>
              {user.role === 'store_owner' && ownerRating !== null && (
                <div className="detail-item">
                  <div className="key">Store Average Rating</div>
                  <div className="val" style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
                    <span style={{ color: '#f59e0b', fontSize: '1.1rem' }}>★</span>
                    <strong>{ownerRating}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
