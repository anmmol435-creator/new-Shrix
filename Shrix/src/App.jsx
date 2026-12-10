import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import StickyActions from './components/StickyActions';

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
import Training from './components/Training';

// Admin Panel Imports
import AdminLogin from './components/admin/AdminLogin';
import AdminSignup from './components/admin/AdminSignup';
import TeamSignup from './components/admin/TeamSignup';
import AdminLayout from './components/admin/AdminLayout';
import Dashboard from './components/admin/Dashboard';
import UserManagement from './components/admin/UserManagement';
import BlogManagement from './components/admin/BlogManagement';
import LeadManagement from './components/admin/LeadManagement';
import ServiceManagement from './components/admin/ServiceManagement';
import SeoManagement from './components/admin/SeoManagement';
import LogsAndBackup from './components/admin/LogsAndBackup';
import StudentManagement from './components/admin/StudentManagement';
import StudentAttendance from './components/admin/StudentAttendance';
import StaffAttendance from './components/admin/StaffAttendance';
import LeaveManagement from './components/admin/LeaveManagement';

import RouteSEO from './components/RouteSEO';

import './App.css';

function App() {
  return (
    <Router>
      <RouteSEO />
      <ScrollToTop />
      <Routes>
        {/* ═══════════ Admin/Portal Routes (no Navbar/Footer) ═══════════ */}
        <Route path="/admin/login" element={<AdminLogin title="ShRiX Admin Panel" />} />
        <Route path="/admin/signup" element={<AdminSignup />} />
        <Route path="/manager/signup" element={<TeamSignup role="Manager" />} />
        <Route path="/staff/signup" element={<TeamSignup role="Staff" />} />
        <Route path="/admin/dashboard" element={<AdminLayout><Dashboard /></AdminLayout>} />
        <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
        <Route path="/admin/blogs" element={<AdminLayout><BlogManagement /></AdminLayout>} />
        <Route path="/admin/leads" element={<AdminLayout><LeadManagement /></AdminLayout>} />
        <Route path="/admin/services" element={<AdminLayout><ServiceManagement /></AdminLayout>} />
        <Route path="/admin/seo" element={<AdminLayout><SeoManagement /></AdminLayout>} />
        <Route path="/admin/logs" element={<AdminLayout><LogsAndBackup /></AdminLayout>} />
        <Route path="/admin/students" element={<AdminLayout><StudentManagement /></AdminLayout>} />
        <Route path="/admin/attendance/students" element={<AdminLayout><StudentAttendance /></AdminLayout>} />
        <Route path="/admin/attendance/staff" element={<AdminLayout><StaffAttendance /></AdminLayout>} />
        <Route path="/admin/leaves" element={<AdminLayout><LeaveManagement /></AdminLayout>} />

        {/* ═══════════ Public Routes ═══════════ */}
        <Route path="/*" element={
          <div className="app-container">
            <Navbar />
            <StickyActions />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/enroll-now" element={<Register />} />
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
                <Route path="/training" element={<Training />} />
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
                    <li><Link to="/training">Training</Link></li>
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
                    <li>📞 +91 9041997720</li>
                    <li>✉️ shrixtechnologies.com</li>
                    <li>✉️ info@shrixtechnologies.com</li>
                    <li>⏰ Mon–fri: 9AM – 6PM</li>
                  </ul>
                </div>
              </div>
              <div className="footer-bottom">
                <p>&copy; ShRiX Technologies Pvt. Ltd. All rights reserved.</p>
                <p>Made with ❤️ in Chandigarh, India</p>
              </div>
            </footer>
          </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;
