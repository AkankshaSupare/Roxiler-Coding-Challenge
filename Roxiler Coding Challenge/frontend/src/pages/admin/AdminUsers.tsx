import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import PageLayout from '../../components/PageLayout';
import SortableTable from '../../components/SortableTable';

interface UserRow { id: number; name: string; email: string; address: string; role: string; }

const roleBadge = (role: string) => {
  const map: Record<string, string> = { admin: 'badge-admin', user: 'badge-user', store_owner: 'badge-owner' };
  const label: Record<string, string> = { admin: '⚙️ Admin', user: '👤 User', store_owner: '🏪 Store Owner' };
  return <span className={`badge ${map[role] || 'badge-user'}`}>{label[role] || role}</span>;
};

export default function AdminUsers() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.get('/users', { params }).then(r => setUsers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <PageLayout
      title="Users"
      subtitle="Manage all users on the platform"
      actions={<Link to="/admin/users/add" className="btn btn-primary"><span>➕</span> Add User</Link>}
    >
      {/* Filter bar */}
      <div className="filter-bar">
        <div className="filter-group">
          <label>Name</label>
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
        <div className="filter-group">
          <label>Role</label>
          <select className="filter-input" value={filters.role} onChange={e => setFilters(p => ({ ...p, role: e.target.value }))}>
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">Normal User</option>
            <option value="store_owner">Store Owner</option>
          </select>
        </div>
        <div className="filter-actions">
          <button className="btn btn-primary" onClick={load}>🔍 Search</button>
          <button className="btn btn-secondary" onClick={() => { setFilters({ name: '', email: '', address: '', role: '' }); setTimeout(load, 0); }}>✕ Clear</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>All Users <span style={{ color: 'var(--gray-400)', fontWeight: 400, fontSize: '.85rem' }}>({users.length})</span></h3>
        </div>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--gray-400)' }}>Loading...</div>
        ) : (
          <SortableTable
            data={users as unknown as Record<string, unknown>[]}
            rowKey="id"
            emptyMessage="No users found"
            emptyIcon="👥"
            columns={[
              {
                key: 'name', label: 'User',
                render: (r) => {
                  const u = r as unknown as UserRow;
                  const initials = u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                      <div className="avatar">{initials}</div>
                      <span style={{ fontWeight: 500 }}>{u.name}</span>
                    </div>
                  );
                }
              },
              { key: 'email', label: 'Email' },
              { key: 'address', label: 'Address', render: (r) => <span style={{ maxWidth: 200, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String((r as unknown as UserRow).address)}</span> },
              { key: 'role', label: 'Role', render: (r) => roleBadge((r as unknown as UserRow).role) },
              {
                key: 'id', label: 'Actions', sortable: false,
                render: (r) => (
                  <Link to={`/admin/users/${(r as unknown as UserRow).id}`} className="btn btn-outline btn-sm">View Details</Link>
                )
              },
            ]}
          />
        )}
      </div>
    </PageLayout>
  );
}
