// src/Homepage/Footer.js

import React from 'react';
import { Link } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa'; // Import social icons
import './footer.css';
import footerLogo from '../assets/logo.png'; // Using the main logo

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container" id='footer-container1'>

        {/* Column 1: Brand and Logo */}
        <div className="footer-column logo-column">
          <div className="footer-logo-container">
            <img src={footerLogo} alt="Election Portal Logo" className="footer-logo-img" />
            <span className="footer-logo-text">Election Portal</span>
          </div>
          <p>Secure, transparent, and accessible online voting for a modern democracy.</p>
        </div>

        {/* Column 2: Quick Links */}
        <div className="footer-column">
          <h3>Quick Links</h3>
          <ul>
            <li><HashLink smooth to="/#home">Home</HashLink></li>
            <li><Link to="#" // Using '#' prevents navigation to a new page
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('upcoming-elections')?.scrollIntoView({ behavior: 'smooth' });
              }}>Upcoming Elections</Link></li>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/results">Results</Link></li>
          </ul>
        </div>

        {/* Column 3: Resources */}
        {/* <div className="footer-column">
          <h3>Resources</h3>
          <ul>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/terms">Terms of Service</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
          </ul>
        </div> */}

        {/* Column 4: Get In Touch */}
        <div className="footer-column">
          <h3>Get In Touch</h3>
          <p>123 Election Ave, Democracy City</p>
          <p>Email: support@electionportal.com</p>
          <p>Phone: +91 98765 43210</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Election Portal. All rights reserved.</p>
        <div className="social-icons">
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><FaInstagram /></a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;