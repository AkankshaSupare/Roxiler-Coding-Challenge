import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

interface NavItem { to: string; icon: string; label: string; }

const adminNav: NavItem[] = [
  { to: '/admin', icon: '📊', label: 'Dashboard' },
  { to: '/admin/users', icon: '👥', label: 'All Users' },
  { to: '/admin/users/add', icon: '➕', label: 'Add User' },
  { to: '/admin/stores', icon: '🏪', label: 'All Stores' },
  { to: '/admin/stores/add', icon: '🏗️', label: 'Add Store' },
];

const userNav: NavItem[] = [
  { to: '/stores', icon: '🏪', label: 'Browse Stores' },
  { to: '/change-password', icon: '🔑', label: 'Change Password' },
];

const ownerNav: NavItem[] = [
  { to: '/owner', icon: '📊', label: 'My Dashboard' },
  { to: '/owner/change-password', icon: '🔑', label: 'Change Password' },
];

function roleLabel(role: string) {
  if (role === 'admin') return 'System Administrator';
  if (role === 'store_owner') return 'Store Owner';
  return 'Normal User';
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const nav = user.role === 'admin' ? adminNav : user.role === 'store_owner' ? ownerNav : userNav;
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1><span>⭐</span> StoreRater</h1>
        <p>Rating Platform</p>
      </div>

      <div className="sidebar-user">
        <div className="sidebar-avatar">{initials}</div>
        <div className="sidebar-user-info">
          <strong>{user.name}</strong>
          <span>{roleLabel(user.role)}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-section-label">Navigation</p>
        {nav.map(item => (
          <Link
            key={item.to}
            to={item.to}
            className={`nav-link ${location.pathname === item.to ? 'active' : ''}`}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <span>🚪</span> Sign Out
        </button>
      </div>
    </aside>
  );
}
