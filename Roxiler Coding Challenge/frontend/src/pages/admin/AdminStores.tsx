import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import PageLayout from '../../components/PageLayout';
import SortableTable from '../../components/SortableTable';
import StarRating from '../../components/StarRating';

interface StoreRow { id: number; name: string; email: string; address: string; avgRating: string; }

export default function AdminStores() {
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.get('/stores/admin', { params }).then(r => setStores(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <PageLayout
      title="Stores"
      subtitle="All registered stores on the platform"
      actions={<Link to="/admin/stores/add" className="btn btn-primary"><span>➕</span> Add Store</Link>}
    >
      <div className="filter-bar">
        <div className="filter-group">
          <label>Store Name</label>
          <input className="filter-input" placeholder="Search by name…"
            value={filters.name} onChange={e => setFilters(p => ({ ...p, name: e.target.value }))} />
        </div>
        <div className="filter-group">
          <label>Email</label>
          <input className="filter-input" placeholder="Search by email…"
            value={filters.email} onChange={e => setFilters(p => ({ ...p, email: e.target.value }))} />
        </div>
        <div className="filter-group">
          <label>Address</label>
          <input className="filter-input" placeholder="Search by address…"
            value={filters.address} onChange={e => setFilters(p => ({ ...p, address: e.target.value }))} />
        </div>
        <div className="filter-actions">
          <button className="btn btn-primary" onClick={load}>🔍 Search</button>
          <button className="btn btn-secondary" onClick={() => { setFilters({ name: '', email: '', address: '' }); setTimeout(load, 0); }}>✕ Clear</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>All Stores <span style={{ color: 'var(--gray-400)', fontWeight: 400, fontSize: '.85rem' }}>({stores.length})</span></h3>
        </div>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading...</div>
        ) : (
          <SortableTable
            data={stores as unknown as Record<string, unknown>[]}
            rowKey="id"
            emptyMessage="No stores found"
            emptyIcon="🏪"
            columns={[
              {
                key: 'name', label: 'Store',
                render: (r) => {
                  const s = r as unknown as StoreRow;
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🏪</div>
                      <span style={{ fontWeight: 500 }}>{s.name}</span>
                    </div>
                  );
                }
              },
              { key: 'email', label: 'Email' },
              { key: 'address', label: 'Address', render: (r) => <span style={{ maxWidth: 200, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String((r as unknown as StoreRow).address)}</span> },
              {
                key: 'avgRating', label: 'Rating',
                render: (r) => {
                  const s = r as unknown as StoreRow;
                  const val = parseFloat(s.avgRating);
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      <StarRating value={Math.round(val)} readonly size="sm" />
                      <span style={{ fontWeight: 600, fontSize: '.85rem' }}>{val > 0 ? s.avgRating : 'No ratings'}</span>
                    </div>
                  );
                }
              },
            ]}
          />
        )}
      </div>
    </PageLayout>
  );
}
