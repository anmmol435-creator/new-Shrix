import React from 'react';
import { Link } from 'react-router-dom';

const PythonCourse = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>Python Development Mastery</h1>
        <p>From Scripting to Advanced AI – Choose Your Path</p>
      </div>

      <div className="course-content-grid">
        {/* 6 Weeks Course */}
        <div className="detail-card">
          <div className="duration-tag">6 Weeks</div>
          <h2>Fast-Track Python</h2>
          <p className="detail-description">Perfect for beginners and professionals looking to automate tasks and understand core programming concepts.</p>
          
          <div className="curriculum">
            <h3>Curriculum Overview:</h3>
            <ul>
              <li>Introduction to Python Syntax & Data Types</li>
              <li>Control Flow and Loops</li>
              <li>Functions and Modules</li>
              <li>File Handling and Error Management</li>
              <li>Introduction to Web Scraping</li>
              <li>Mini Project: Automated Task Script</li>
            </ul>
          </div>
          
          <Link to="/register" className="btn btn-primary">Enroll Now</Link>
        </div>

        {/* 6 Months Course */}
        <div className="detail-card premium">
          <div className="duration-tag">6 Months</div>
          <h2>Professional Python Developer</h2>
          <p className="detail-description">Comprehensive training designed to take you from zero to a industry-ready backend or AI engineer.</p>
          
          <div className="curriculum">
            <h3>Curriculum Overview:</h3>
            <ul>
              <li>Advanced Object-Oriented Programming</li>
              <li>Database Integration (MySQL, MongoDB)</li>
              <li>Django & Flask Web Frameworks</li>
              <li>Data Science with NumPy & Pandas</li>
              <li>Introduction to Machine Learning (Scikit-Learn)</li>
              <li>Capstone Project: Full-Scale Web Application</li>
            </ul>
          </div>
          
          <Link to="/register" className="btn btn-primary">Apply for Internship</Link>
        </div>
      </div>

      <div className="back-link">
        <Link to="/" className="btn btn-secondary">← Back to Home</Link>
      </div>
    </div>
  );
};

export default PythonCourse;
