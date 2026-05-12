import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';

import Register from './components/Register';
import PythonCourse from './components/PythonCourse';
import AboutUs from './components/AboutUs';
import Contact from './components/Contact';
import Internship from './components/Internship';
import JavascriptFullstack from './components/JavascriptFullstack';
import CppTraining from './components/CppTraining';
import SalesforceTraining from './components/SalesforceTraining';
import ScrollToTop from './components/ScrollToTop';
import SoftwareDevelopment from './components/SoftwareDevelopment';
import CRMSolutions from './components/CRMSolutions';
import DigitalMarketing from './components/DigitalMarketing';
import ITConsulting from './components/ITConsulting';
import UIUXDesign from './components/UIUXDesign';
import './App.css';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/register" element={<Register />} />
            <Route path="/python-course" element={<PythonCourse />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/internship" element={<Internship />} />
            <Route path="/javascript-fullstack" element={<JavascriptFullstack />} />
            <Route path="/cpp-training" element={<CppTraining />} />
            <Route path="/salesforce-training" element={<SalesforceTraining />} />
            <Route path="/services" element={<SoftwareDevelopment />} />
            <Route path="/crm" element={<CRMSolutions />} />
            <Route path="/marketing" element={<DigitalMarketing />} />
            <Route path="/consulting" element={<ITConsulting />} />
            <Route path="/uiux-design" element={<UIUXDesign />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <h3 className="footer-logo-text">ShRiX <span>Technologies</span></h3>
              <p>Turning code into impact. We deliver innovative, scalable, and tailored IT solutions for businesses to grow efficiently.</p>
              <div className="footer-socials">
                <a href="#" aria-label="LinkedIn">in</a>
                <a href="#" aria-label="Twitter">𝕏</a>
                <a href="#" aria-label="GitHub">⌥</a>
                <a href="#" aria-label="Instagram">📷</a>
              </div>
            </div>
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/internship">Internship</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Services</h4>
              <ul>
                <li><Link to="/services">Software Development</Link></li>
                <li><Link to="/crm">CRM Solutions</Link></li>
                <li><Link to="/marketing">Digital Marketing</Link></li>
                <li><Link to="/consulting">IT Consulting</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Contact Info</h4>
              <ul className="footer-contact-list">
                <li>📍 Amayra Emporio, Kharar, Chandigarh</li>
                <li>📞 +91 1234567890</li>
                <li>✉️ info@shrixtechnologies.com</li>
                <li>⏰ Mon–Sat: 9AM – 6PM</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; ShRiX Technologies Pvt. Ltd. All rights reserved.</p>
            <p>Made with ❤️ in Chandigarh, India</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
