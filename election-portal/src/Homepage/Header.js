

import React, { useEffect, useState, useRef } from 'react'; // <-- Import useRef
import { Link, useNavigate } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import PropTypes from 'prop-types';
import './header.css';
import logo from '../assets/logo.png';

function Header({ isAuthenticated, user, logout }) {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false); // State to control dropdown visibility
  const userMenuRef = useRef(null); // <-- NEW: Ref to the user-menu div

  let lastScrollY = 0;

  const handleScroll = () => {
    if (window.scrollY > lastScrollY) {
      setIsVisible(false);
    } else {
      setIsVisible(true);
    }
    lastScrollY = window.scrollY;
  };

  // NEW: Effect for click-outside-to-close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      // If the click is outside the userMenuRef, close the dropdown
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    // Add event listener when component mounts
    document.addEventListener('mousedown', handleClickOutside);
    // Clean up event listener when component unmounts
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuRef]); // Re-run if userMenuRef changes (though it won't here)


  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    setShowDropdown(false); // Hide dropdown after logout
    logout('You have successfully logged out.');
  };

  // NEW: Function to toggle dropdown visibility on click
  const toggleDropdown = () => {
    setShowDropdown(prev => !prev);
  };

  const scrollToAbout = () => {
    const footerElement = document.getElementById('footer');
    if (footerElement) {
      footerElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`header ${isVisible ? 'show' : 'hide'}`}>
      <a href="#" className="logo">
        <img src={logo} alt="Election Portal Logo" className="logo-img" />
        <span className="logo-text">Election Portal</span>
      </a>
      <nav className="navbar">
        <HashLink smooth to="/#home">Home</HashLink>
        <Link to="#" // Using '#' prevents navigation to a new page
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('footer-container1')?.scrollIntoView({ behavior: 'smooth' });
          }}>About</Link>
        <Link to="#" // Using '#' prevents navigation to a new page
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('footer-container1')?.scrollIntoView({ behavior: 'smooth' });
          }}>Contact</Link>
        <Link to="/results" className="nav-link">Results</Link>


        {!isAuthenticated ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          // User Menu Container - Now click-based
          <div
            className="user-menu"
            ref={userMenuRef} // <-- NEW: Attach ref to the div
            onClick={toggleDropdown} // <-- NEW: Use onClick to toggle dropdown
          // REMOVED: onMouseEnter and onMouseLeave
          >
            <span className="user-menu-text">Welcome, {user?.name || 'User'}</span>

            {/* Dropdown Content - Still renders if showDropdown is true */}
            {showDropdown && (
              <div className="dropdown-content">
                {/* REMOVED TEMPORARY DEBUGGING SPAN */}
                {user?.role === 'citizen' && (
                  <Link to="/body" onClick={() => setShowDropdown(false)}>
                    Dashboard
                  </Link>
                )}
                {user?.role === 'admin' && (
                  <Link to="/admin-dashboard" onClick={() => setShowDropdown(false)}>
                    Admin Panel
                  </Link>
                )}
                <Link to="#" onClick={handleLogout}>Logout</Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}

Header.propTypes = {
  isAuthenticated: PropTypes.bool.isRequired,
  user: PropTypes.shape({
    name: PropTypes.string,
    role: PropTypes.string
  }),
  logout: PropTypes.func.isRequired
};

export default Header;