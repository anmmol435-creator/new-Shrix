import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import './PillNav.css';

const PillNav = ({ items, onItemClick }) => {
  const location = useLocation();
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <nav className="pill-nav">
      <ul className="pill-nav-list">
        {items.map((item, index) => {
          const isActive = location.pathname === item.path;
          
          return (
            <li 
              key={item.path}
              className="pill-nav-item"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <Link 
                to={item.path} 
                className={`pill-nav-link ${isActive ? 'active' : ''}`}
                onClick={onItemClick}
              >
                {item.label}
              </Link>

              {/* Animated Pill for Hover */}
              {hoveredIndex === index && (
                <motion.div
                  layoutId="nav-pill-hover"
                  className="nav-pill-background hover-pill"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}

              {/* Persistent Pill for Active State */}
              {isActive && (
                <motion.div
                  layoutId="nav-pill-active"
                  className="nav-pill-background active-pill"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default PillNav;
