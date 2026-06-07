import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminStores from './pages/admin/AdminStores';
import AdminAddUser from './pages/admin/AdminAddUser';
import AdminAddStore from './pages/admin/AdminAddStore';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import UserStores from './pages/user/UserStores';
import UserChangePassword from './pages/user/UserChangePassword';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerChangePassword from './pages/owner/OwnerChangePassword';

function RequireAuth({ children, role }: { children: JSX.Element; role?: string }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', fontSize:'1.1rem', color:'var(--gray-500)' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'store_owner') return <Navigate to="/owner" replace />;
  return <Navigate to="/stores" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Admin */}
          <Route path="/admin" element={<RequireAuth role="admin"><AdminDashboard /></RequireAuth>} />
          <Route path="/admin/users" element={<RequireAuth role="admin"><AdminUsers /></RequireAuth>} />
          <Route path="/admin/users/add" element={<RequireAuth role="admin"><AdminAddUser /></RequireAuth>} />
          <Route path="/admin/users/:id" element={<RequireAuth role="admin"><AdminUserDetail /></RequireAuth>} />
          <Route path="/admin/stores" element={<RequireAuth role="admin"><AdminStores /></RequireAuth>} />
          <Route path="/admin/stores/add" element={<RequireAuth role="admin"><AdminAddStore /></RequireAuth>} />

          {/* Normal User */}
          <Route path="/stores" element={<RequireAuth role="user"><UserStores /></RequireAuth>} />
          <Route path="/change-password" element={<RequireAuth><UserChangePassword /></RequireAuth>} />

          {/* Store Owner */}
          <Route path="/owner" element={<RequireAuth role="store_owner"><OwnerDashboard /></RequireAuth>} />
          <Route path="/owner/change-password" element={<RequireAuth role="store_owner"><OwnerChangePassword /></RequireAuth>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
