import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

const Navbar = () => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleMouseEnter = (name) => {
    if (window.innerWidth > 960) {
      setActiveDropdown(name);
    }
  };
  const handleMouseLeave = () => {
    if (window.innerWidth > 960) {
      setActiveDropdown(null);
    }
  };

  const toggleMobileMenu = () => setIsMobileOpen(!isMobileOpen);
  const closeMobileMenu = () => {
    setIsMobileOpen(false);
    setActiveDropdown(null);
  };

  const toggleDropdown = (name) => {
    if (window.innerWidth <= 960) {
      setActiveDropdown(activeDropdown === name ? null : name);
    }
  };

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

        <ul className={`nav-menu ${isMobileOpen ? 'active' : ''}`}>
          {/* Home Dropdown */}
          <li 
            className="nav-item dropdown-container"
            onMouseEnter={() => handleMouseEnter('home')}
            onMouseLeave={handleMouseLeave}
          >
            <Link to="/" className="nav-links" onClick={(e) => {
              if (window.innerWidth <= 960) {
                e.preventDefault();
                toggleDropdown('home');
              } else {
                closeMobileMenu();
              }
            }}>
              Home <span className="caret">▼</span>
            </Link>
            {activeDropdown === 'home' && (
              <div className="mega-dropdown">
                <div className="mega-dropdown-grid">
                  <div className="mega-column">
                    <h4 className="mega-title">Explore Shrix</h4>
                    <ul className="mega-list">
                      <li>
                        <Link to="/" onClick={closeMobileMenu}>
                          <strong>🚀 Tech Innovation</strong>
                          <span>Modern solutions for modern problems</span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/" onClick={closeMobileMenu}>
                          <strong>🛠️ Services</strong>
                          <span>Software, CRM, Marketing & More</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <div className="mega-column">
                    <h4 className="mega-title">Quick Highlights</h4>
                    <ul className="mega-list">
                      <li>
                        <Link to="/internship" onClick={closeMobileMenu}>
                          <strong>📚 Training</strong>
                          <span>6-week & 6-month programs</span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/" onClick={closeMobileMenu}>
                          <strong>💡 Expertise</strong>
                          <span>Decades of collective experience</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li>

          {/* About Us Dropdown */}
          <li 
            className="nav-item dropdown-container"
            onMouseEnter={() => handleMouseEnter('about')}
            onMouseLeave={handleMouseLeave}
          >
            <Link to="/about" className="nav-links" onClick={(e) => {
              if (window.innerWidth <= 960) {
                e.preventDefault();
                toggleDropdown('about');
              } else {
                closeMobileMenu();
              }
            }}>
              About Us <span className="caret">▼</span>
            </Link>
            {activeDropdown === 'about' && (
              <div className="mega-dropdown">
                <div className="mega-dropdown-grid">
                  <div className="mega-column">
                    <h4 className="mega-title">Our Story</h4>
                    <ul className="mega-list">
                      <li>
                        <Link to="/about" onClick={closeMobileMenu}>
                          <strong>🏢 Company</strong>
                          <span>Who we are</span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/about" onClick={closeMobileMenu}>
                          <strong>🎯 Mission</strong>
                          <span>Bridging tech and business</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <div className="mega-column">
                    <h4 className="mega-title">Our Values</h4>
                    <ul className="mega-list">
                      <li>
                        <Link to="/about" onClick={closeMobileMenu}>
                          <strong>🌱 Innovation</strong>
                          <span>Pushing boundaries daily</span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/about" onClick={closeMobileMenu}>
                          <strong>🤝 Integrity</strong>
                          <span>Honesty in every interaction</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li>
          
          {/* Internship Dropdown */}
          <li 
            className="nav-item dropdown-container"
            onMouseEnter={() => handleMouseEnter('internship')}
            onMouseLeave={handleMouseLeave}
          >
            <Link to="/internship" className="nav-links" onClick={(e) => {
              if (window.innerWidth <= 960) {
                e.preventDefault();
                toggleDropdown('internship');
              } else {
                closeMobileMenu();
              }
            }}>
              Internship <span className="caret">▼</span>
            </Link>
            {activeDropdown === 'internship' && (
              <div className="mega-dropdown">
                <div className="mega-dropdown-grid">
                  <div className="mega-column">
                    <h4 className="mega-title">Available Domains</h4>
                    <ul className="mega-list">
                      <li>
                        <Link to="/python-course" onClick={closeMobileMenu}>
                          <strong>🐍 Python</strong>
                        </Link>
                      </li>
                      <li>
                        <Link to="/javascript-fullstack" onClick={closeMobileMenu}>
                          <strong>⚡ Fullstack</strong>
                        </Link>
                      </li>
                      <li>
                        <Link to="/cpp-training" onClick={closeMobileMenu}>
                          <strong>⚙️ C++</strong>
                        </Link>
                      </li>
                      <li>
                        <Link to="/salesforce-training" onClick={closeMobileMenu}>
                          <strong>☁️ Salesforce</strong>
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <div className="mega-column">
                    <h4 className="mega-title">Join Us</h4>
                    <ul className="mega-list">
                      <li>
                        <Link to="/register" onClick={closeMobileMenu}>
                          <strong>🚀 Apply Now</strong>
                          <span>Start your career journey</span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/internship" onClick={closeMobileMenu}>
                          <strong>📋 How It Works</strong>
                          <span>Screening & Interview process</span>
                        </Link>
                      </li>
                    </ul>
                    <div className="mega-footer">
                       <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMobileMenu}>Enroll Now</Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </li>

          {/* Contact Dropdown */}
          <li 
            className="nav-item dropdown-container"
            onMouseEnter={() => handleMouseEnter('contact')}
            onMouseLeave={handleMouseLeave}
          >
            <Link to="/contact" className="nav-links" onClick={(e) => {
              if (window.innerWidth <= 960) {
                e.preventDefault();
                toggleDropdown('contact');
              } else {
                closeMobileMenu();
              }
            }}>
              Contact Us <span className="caret">▼</span>
            </Link>
            {activeDropdown === 'contact' && (
              <div className="mega-dropdown">
                <div className="mega-dropdown-grid">
                  <div className="mega-column">
                    <ul className="mega-list">
                      <li>
                        <Link to="/contact" onClick={closeMobileMenu}>
                          <strong>📍 Our Office</strong>
                          <span>
                            Amayra Emporio,<br />
                            Ropar - Chandigarh Highway Road,<br />
                            Kharar, Chandigarh – 140301
                          </span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/contact" onClick={closeMobileMenu}>
                          <strong>📞 Call Us</strong>
                          <span>
                            +91 1234567890<br />
                            Mon – Sat: 9:00 AM – 6:00 PM
                          </span>
                        </Link>
                      </li>
                      <li>
                        <Link to="/contact" onClick={closeMobileMenu}>
                          <strong>📧 Email Us</strong>
                          <span>
                            info@shrixtechnologies.com<br />
                            support@shrixtechnologies.com
                          </span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </li>

          <li className="nav-item">
            <Link to="/register" className="nav-links nav-links-btn" onClick={closeMobileMenu}>Register</Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
