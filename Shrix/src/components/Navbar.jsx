import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import PillNav from './PillNav';

const Navbar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileOpen(!isMobileOpen);
  const closeMobileMenu = () => setIsMobileOpen(false);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Training', path: '/training' },
    { label: 'Internship', path: '/internship' },
    { label: 'Contact Us', path: '/contact' }
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
          <img src={logo} alt="ShRiX Technologies" className="logo-image" />
        </Link>
        
        <div className="menu-icon" onClick={toggleMobileMenu}>
          <span className={isMobileOpen ? 'fas fa-times' : 'fas fa-bars'}>
            {isMobileOpen ? '✕' : '☰'}
          </span>
        </div>

        <div className={`nav-menu-wrapper ${isMobileOpen ? 'active' : ''}`}>
          <PillNav items={navItems} onItemClick={closeMobileMenu} />
          <ul className="nav-menu-extra">
            <li className="nav-item">
              <Link to="/enroll-now" className="nav-links nav-links-btn" onClick={closeMobileMenu}>Enroll Now</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
