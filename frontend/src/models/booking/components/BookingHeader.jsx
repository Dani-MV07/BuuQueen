import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../auth/AuthContext';
import { resolveAssetUrl } from '../../../services/apiService';

const navigationItems = [
  { to: '/booking', label: 'Inicio', icon: '⌂', end: true },
  { to: '/booking/shop', label: 'Alojamientos', icon: '▦' },
  { to: '/profile', label: 'Mi cuenta', icon: '♙' }
];

export default function BookingHeader() {
  const navigate = useNavigate();
  const { user, profile, isAdmin, isAuthenticated, logout, refreshMyProfile } = useAuth();
  const displayName = user?.name || user?.email || 'Mi cuenta';

  useEffect(() => {
    if (isAuthenticated) refreshMyProfile().catch(() => undefined);
  }, [isAuthenticated, refreshMyProfile]);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  function handleMouseSelection(event) {
    if (event.detail > 0) event.currentTarget.blur();
  }

  return (
    <aside className="app-sidebar">
      <NavLink className="app-sidebar-brand" to="/booking" aria-label="BuuQueen, inicio" onClick={handleMouseSelection}>
        <img src="/buuqueen-icon.png" alt="" />
        <strong className="app-sidebar-brand-label">BuuQueen</strong>
      </NavLink>
      <nav className="app-sidebar-nav" aria-label="Navegación principal">
        {navigationItems.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            end={end}
            to={to}
            onClick={handleMouseSelection}
            className={({ isActive }) => `app-sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="app-sidebar-icon" aria-hidden="true">{icon}</span>
            <span className="app-sidebar-label">{label}</span>
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink
            to="/accommodations"
            onClick={handleMouseSelection}
            className={({ isActive }) => `app-sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="app-sidebar-icon" aria-hidden="true">▤</span>
            <span className="app-sidebar-label">Dashboard admin</span>
          </NavLink>
        )}
      </nav>
      <div className="app-sidebar-footer">
        {isAuthenticated ? (
          <>
            {!isAdmin && (
              <div className="app-sidebar-avatar" aria-label={`Foto de perfil de ${displayName}`}>
                {profile?.avatar
                  ? <img src={resolveAssetUrl(profile.avatar)} alt="" onError={event => { event.currentTarget.hidden = true; }} />
                  : null}
                <span aria-hidden="true">{displayName.charAt(0).toUpperCase()}</span>
              </div>
            )}
            <div className="app-sidebar-user-copy">
              <span className="app-sidebar-user" title={displayName}>{displayName}</span>
              <button type="button" onClick={handleLogout}>Cerrar sesión</button>
            </div>
          </>
        ) : (
          <NavLink className="app-sidebar-login" to="/login">
            <span className="app-sidebar-icon" aria-hidden="true">↪</span>
            <span className="app-sidebar-label">Iniciar sesión</span>
          </NavLink>
        )}
      </div>
    </aside>
  );
}
