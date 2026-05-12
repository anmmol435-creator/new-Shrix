import React from 'react';
import { Link } from 'react-router-dom';

const CppTraining = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>C++ <span className="highlight">Programming</span> Masterclass</h1>
        <p>From fundamentals to advanced systems programming and competitive coding.</p>
      </div>

      <div className="course-content-grid">
        <div className="detail-card">
          <div className="duration-badge">6 Weeks Program</div>
          <h2>Core C++ Fundamentals</h2>
          <p>Master the syntax and logic of one of the most powerful programming languages.</p>
          <ul>
            <li>✅ Variables, Data Types & Operators</li>
            <li>✅ Control Structures & Loops</li>
            <li>✅ Functions & Recursion</li>
            <li>✅ Arrays & Strings</li>
            <li>✅ Basic Problem Solving</li>
          </ul>
          <Link to="/register" className="btn btn-primary">Enroll in 6 Weeks 🚀</Link>
        </div>

        <div className="detail-card premium">
          <div className="duration-badge">6 Months Program</div>
          <h2>Advanced Systems Specialist</h2>
          <p>Deep dive into OOP, Memory Management, and Data Structures.</p>
          <ul>
            <li>✅ Object-Oriented Programming (OOP)</li>
            <li>✅ Pointers & Memory Management</li>
            <li>✅ Standard Template Library (STL)</li>
            <li>✅ Advanced Data Structures & Algorithms</li>
            <li>✅ Project: High-Performance Application</li>
            <li>✅ Internship Experience</li>
          </ul>
          <Link to="/register" className="btn btn-primary">Enroll in 6 Months 💎</Link>
        </div>
      </div>

      <div className="curriculum-section">
        <h2>Expertise Tracks</h2>
        <div className="curriculum-grid">
          <div className="curriculum-item">
            <h3>Competitive</h3>
            <p>Master DSA for coding competitions</p>
          </div>
          <div className="curriculum-item">
            <h3>Systems</h3>
            <p>Lower-level programming & OS concepts</p>
          </div>
          <div className="curriculum-item">
            <h3>Game Dev</h3>
            <p>Introduction to Unreal Engine & Graphics</p>
          </div>
          <div className="curriculum-item">
            <h3>Embedded</h3>
            <p>Programming for microcontrollers</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CppTraining;
