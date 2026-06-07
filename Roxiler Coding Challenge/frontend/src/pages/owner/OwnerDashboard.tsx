import { useEffect, useState } from 'react';
import api from '../../api';
import PageLayout from '../../components/PageLayout';
import SortableTable from '../../components/SortableTable';
import StarRating from '../../components/StarRating';

interface RaterRow { userId: number; userName: string; userEmail: string; rating: number; }
interface StoreData { id: number; name: string; avgRating: string; raters: RaterRow[]; address: string; }

export default function OwnerDashboard() {
  const [stores, setStores] = useState<StoreData[]>([]);
  const [selected, setSelected] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stores/my').then(r => {
      setStores(r.data);
      if (r.data.length > 0) setSelected(r.data[0]);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <PageLayout title="My Dashboard" subtitle="Store performance overview">
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading...</div>
    </PageLayout>
  );

  if (!stores.length) return (
    <PageLayout title="My Dashboard" subtitle="Store performance overview">
      <div className="empty-state">
        <div className="empty-icon">🏪</div>
        <h3>No stores assigned</h3>
        <p>Contact the administrator to assign a store to your account.</p>
      </div>
    </PageLayout>
  );

  const avg = selected ? parseFloat(selected.avgRating) : 0;

  return (
    <PageLayout title="My Dashboard" subtitle="Store performance overview">
      {/* Store selector */}
      {stores.length > 1 && (
        <div className="filter-bar" style={{ marginBottom: '1.5rem' }}>
          <div className="filter-group">
            <label>Select Store</label>
            <select className="filter-input" value={selected?.id}
              onChange={e => setSelected(stores.find(s => s.id === +e.target.value) || null)}>
              {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
      )}

      {selected && (
        <>
          {/* Store info card */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ width: 56, height: 56, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem' }}>🏪</div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--gray-900)' }}>{selected.name}</h3>
                <p style={{ color: 'var(--gray-500)', fontSize: '.85rem' }}>📍 {selected.address}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="stat-card">
              <div className="stat-icon orange">⭐</div>
              <div className="stat-info">
                <div className="num">{avg > 0 ? selected.avgRating : '—'}</div>
                <div className="label">Average Rating</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple">👥</div>
              <div className="stat-info">
                <div className="num">{selected.raters.length}</div>
                <div className="label">Total Raters</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">🏆</div>
              <div className="stat-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
                  <StarRating value={Math.round(avg)} readonly size="sm" />
                </div>
                <div className="label">Rating Breakdown</div>
              </div>
            </div>
          </div>

          {/* Rating distribution */}
          {selected.raters.length > 0 && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div className="card-header"><h3>Rating Distribution</h3></div>
              <div className="card-body">
                {[5, 4, 3, 2, 1].map(star => {
                  const count = selected.raters.filter(r => r.rating === star).length;
                  const pct = selected.raters.length ? (count / selected.raters.length) * 100 : 0;
                  return (
                    <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '.75rem' }}>
                      <span style={{ width: 40, fontSize: '.85rem', color: 'var(--gray-600)', fontWeight: 500 }}>{'★'.repeat(star)}</span>
                      <div style={{ flex: 1, height: 10, background: 'var(--gray-100)', borderRadius: 9 }}>
                        <div style={{ height: '100%', background: '#f59e0b', borderRadius: 9, width: `${pct}%`, transition: 'width .5s ease' }} />
                      </div>
                      <span style={{ width: 30, fontSize: '.8rem', color: 'var(--gray-500)', textAlign: 'right' }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Raters table */}
          <div className="card">
            <div className="card-header">
              <h3>Users Who Rated</h3>
              <span style={{ color: 'var(--gray-400)', fontSize: '.85rem' }}>{selected.raters.length} ratings</span>
            </div>
            <SortableTable
              data={selected.raters as unknown as Record<string, unknown>[]}
              rowKey="userId"
              emptyMessage="No ratings yet — share your store!"
              emptyIcon="⭐"
              columns={[
                {
                  key: 'userName', label: 'User',
                  render: (r) => {
                    const row = r as unknown as RaterRow;
                    const initials = (row.userName || 'U').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
                    return (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                        <div className="avatar">{initials}</div>
                        <span style={{ fontWeight: 500 }}>{row.userName}</span>
                      </div>
                    );
                  }
                },
                { key: 'userEmail', label: 'Email' },
                {
                  key: 'rating', label: 'Rating',
                  render: (r) => {
                    const row = r as unknown as RaterRow;
                    return (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        <StarRating value={row.rating} readonly size="sm" />
                        <span style={{ fontWeight: 600 }}>{row.rating}/5</span>
                      </div>
                    );
                  }
                },
              ]}
            />
          </div>
        </>
      )}
    </PageLayout>
  );
}
