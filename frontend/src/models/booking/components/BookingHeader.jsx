import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../auth/AuthContext';

const navigationItems = [
  { to: '/booking', label: 'Inicio', icon: '⌂', end: true },
  { to: '/booking/shop', label: 'Alojamientos', icon: '▦' },
  { to: '/profile', label: 'Mi cuenta', icon: '♙' }
];

export default function BookingHeader() {
  const navigate = useNavigate();
  const { user, isAdmin, isAuthenticated, logout } = useAuth();
  const displayName = user?.name || user?.email || 'Mi cuenta';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <aside className="app-sidebar">
      <NavLink className="app-sidebar-brand" to="/booking" aria-label="BuuQueen, inicio">
        <img src="/buuqueen-icon.png" alt="" />
        <strong>BuuQueen</strong>
      </NavLink>
      <nav className="app-sidebar-nav" aria-label="Navegación principal">
        {navigationItems.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            end={end}
            to={to}
            className={({ isActive }) => `app-sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="app-sidebar-icon" aria-hidden="true">{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink
            to="/accommodations"
            className={({ isActive }) => `app-sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="app-sidebar-icon" aria-hidden="true">▤</span>
            <span>Dashboard admin</span>
          </NavLink>
        )}
      </nav>
      <div className="app-sidebar-footer">
        {isAuthenticated ? (
          <>
            <span className="app-sidebar-user" title={displayName}>{displayName}</span>
            <button type="button" onClick={handleLogout}>Cerrar sesión</button>
          </>
        ) : (
          <NavLink to="/login">Iniciar sesión</NavLink>
        )}
      </div>
    </aside>
  );
}
