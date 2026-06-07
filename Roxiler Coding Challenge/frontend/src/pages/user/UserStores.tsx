import { useEffect, useState } from 'react';
import api from '../../api';
import PageLayout from '../../components/PageLayout';
import StarRating from '../../components/StarRating';

interface Store { id: number; name: string; address: string; avgRating: string; myRating?: number; }

export default function UserStores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [ratingModal, setRatingModal] = useState<Store | null>(null);
  const [ratingVal, setRatingVal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const res = await api.get('/stores', { params });
      const list: Store[] = res.data;
      const withRatings = await Promise.all(
        list.map(async (s) => {
          try {
            const r = await api.get(`/ratings/my/${s.id}`);
            return { ...s, myRating: r.data?.value };
          } catch { return s; }
        })
      );
      setStores(withRatings);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const openRating = (store: Store) => { setRatingModal(store); setRatingVal(store.myRating ?? 0); };

  const submitRating = async () => {
    if (!ratingModal || ratingVal < 1) return;
    setSubmitting(true);
    try {
      await api.post('/ratings', { storeId: ratingModal.id, value: ratingVal });
      showToast(`Rating submitted for ${ratingModal.name}!`);
      setRatingModal(null);
      load();
    } catch { showToast('Failed to submit rating'); }
    finally { setSubmitting(false); }
  };

  return (
    <PageLayout title="Browse Stores" subtitle="Find and rate stores near you">
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 9999, animation: 'slideUp .2s ease' }}>
          <div className="alert alert-success" style={{ boxShadow: 'var(--shadow-lg)' }}>✓ {toast}</div>
        </div>
      )}

      {/* Search */}
      <div className="filter-bar">
        <div className="filter-group">
          <label>Store Name</label>
          <input className="filter-input" placeholder="Search by store name…"
            value={filters.name} onChange={e => setFilters(p => ({ ...p, name: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && load()} />
        </div>
        <div className="filter-group">
          <label>Address</label>
          <input className="filter-input" placeholder="Search by address…"
            value={filters.address} onChange={e => setFilters(p => ({ ...p, address: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && load()} />
        </div>
        <div className="filter-actions">
          <button className="btn btn-primary" onClick={load}>🔍 Search</button>
          <button className="btn btn-secondary" onClick={() => { setFilters({ name: '', address: '' }); setTimeout(load, 0); }}>✕ Clear</button>
        </div>
      </div>

      {/* Store grid */}
      {loading ? (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--gray-400)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔄</div>
          <p>Loading stores...</p>
        </div>
      ) : stores.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏪</div>
          <h3>No stores found</h3>
          <p>Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="stores-grid">
          {stores.map(store => {
            const avg = parseFloat(store.avgRating);
            return (
              <div key={store.id} className="store-card">
                <div className="store-card-header">
                  <div className="store-card-icon">🏪</div>
                  <div style={{ textAlign: 'right' }}>
                    {store.myRating ? (
                      <span className="badge badge-success">✓ Rated</span>
                    ) : (
                      <span className="badge badge-warning">Not rated</span>
                    )}
                  </div>
                </div>

                <h3>{store.name}</h3>
                <p className="address">📍 {store.address}</p>

                <div className="store-card-rating">
                  <div className="overall">
                    <StarRating value={Math.round(avg)} readonly size="sm" />
                    <span style={{ fontWeight: 600, fontSize: '.9rem' }}>
                      {avg > 0 ? store.avgRating : 'No ratings yet'}
                    </span>
                    <span style={{ color: 'var(--gray-400)', fontSize: '.78rem' }}>overall</span>
                  </div>
                  <div className="my-rating">
                    {store.myRating ? (
                      <span>Your rating: <strong>{'★'.repeat(store.myRating)}{'☆'.repeat(5 - store.myRating)}</strong> ({store.myRating}/5)</span>
                    ) : (
                      <span style={{ color: 'var(--gray-400)' }}>You haven't rated this store yet</span>
                    )}
                  </div>
                </div>

                <div className="store-card-actions">
                  <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openRating(store)}>
                    {store.myRating ? '✏️ Modify Rating' : '⭐ Rate Store'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rating Modal */}
      {ratingModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setRatingModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{ratingModal.myRating ? 'Modify Your Rating' : 'Rate This Store'}</h3>
              <p>{ratingModal.name}</p>
            </div>

            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <StarRating value={ratingVal} onChange={setRatingVal} size="lg" />
              <p style={{ marginTop: '1rem', color: 'var(--gray-500)', fontSize: '.875rem' }}>
                {ratingVal === 0 && 'Click a star to rate'}
                {ratingVal === 1 && '😞 Poor'}
                {ratingVal === 2 && '😐 Fair'}
                {ratingVal === 3 && '🙂 Good'}
                {ratingVal === 4 && '😊 Very Good'}
                {ratingVal === 5 && '🤩 Excellent!'}
              </p>
            </div>

            <div className="modal-actions">
              <button className="btn btn-primary" onClick={submitRating} disabled={ratingVal < 1 || submitting}>
                {submitting ? 'Submitting...' : '✓ Submit Rating'}
              </button>
              <button className="btn btn-secondary" onClick={() => setRatingModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
