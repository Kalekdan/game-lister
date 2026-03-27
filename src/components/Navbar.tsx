import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">🎮</span>
        <span className="navbar-title">Game Lister</span>
      </div>
      <ul className="navbar-links">
        <li>
          <Link
            to="/"
            className={`navbar-link${pathname === '/' ? ' active' : ''}`}
          >
            Library
          </Link>
        </li>
        <li>
          <Link
            to="/settings"
            className={`navbar-link${pathname === '/settings' ? ' active' : ''}`}
          >
            Settings
          </Link>
        </li>
      </ul>
    </nav>
  );
}
