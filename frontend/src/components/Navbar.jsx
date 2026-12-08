import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={isAuthenticated ? (user?.role === 'doctor' ? '/doctor' : '/book') : '/'} className="brand">
          <span className="brand-mark">+</span>
          <span>MedSlot</span>
        </Link>

        <nav className="nav-links">
          {!isAuthenticated && (
            <Link to="/" className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}>
              Login / Register
            </Link>
          )}

          {isAuthenticated && user?.role === 'patient' && (
            <>
              <Link to="/book" className={location.pathname === '/book' ? 'nav-link active' : 'nav-link'}>
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                className={location.pathname === '/my-appointments' ? 'nav-link active' : 'nav-link'}
              >
                My Appointments
              </Link>
            </>
          )}

          {isAuthenticated && user?.role === 'doctor' && (
            <Link to="/doctor" className={location.pathname === '/doctor' ? 'nav-link active' : 'nav-link'}>
              Doctor Panel
            </Link>
          )}
        </nav>

        {isAuthenticated && (
          <div className="nav-user">
            <span className="user-pill">
              {user?.name} ({user?.role})
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
