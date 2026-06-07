import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import PageLayout from '../../components/PageLayout';

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => {
      setStats(r.data);
      setLoading(false);
    });
  }, []);

  return (
    <PageLayout title="Dashboard" subtitle="System overview and quick actions">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div className="stat-info">
            <div className="num">{loading ? '—' : stats.totalUsers}</div>
            <div className="label">Total Users</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🏪</div>
          <div className="stat-info">
            <div className="num">{loading ? '—' : stats.totalStores}</div>
            <div className="label">Total Stores</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">⭐</div>
          <div className="stat-info">
            <div className="num">{loading ? '—' : stats.totalRatings}</div>
            <div className="label">Ratings Submitted</div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-header"><h3>Quick Actions</h3></div>
        <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {[
            { to: '/admin/users/add', icon: '➕', label: 'Add New User', desc: 'Create admin, user or store owner' },
            { to: '/admin/stores/add', icon: '🏗️', label: 'Add New Store', desc: 'Register a new store on platform' },
            { to: '/admin/users', icon: '👥', label: 'Manage Users', desc: 'View, filter and manage all users' },
            { to: '/admin/stores', icon: '🏪', label: 'Manage Stores', desc: 'View all stores and ratings' },
          ].map(a => (
            <Link key={a.to} to={a.to} style={{ textDecoration: 'none' }}>
              <div
                style={{ padding: '1.2rem', border: '1.5px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', transition: 'all .15s', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--gray-200)'; e.currentTarget.style.background = ''; }}
              >
                <div style={{ fontSize: '1.8rem', marginBottom: '.5rem' }}>{a.icon}</div>
                <div style={{ fontWeight: 600, color: 'var(--gray-900)', marginBottom: '.25rem' }}>{a.label}</div>
                <div style={{ fontSize: '.78rem', color: 'var(--gray-500)' }}>{a.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
