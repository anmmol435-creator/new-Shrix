import React from 'react';
import { Link } from 'react-router-dom';

const JavascriptFullstack = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>Javascript <span className="highlight">Fullstack</span> Development</h1>
        <p>Master modern web development with the MERN stack and beyond.</p>
      </div>

      <div className="course-content-grid">
        <div className="detail-card">
          <div className="duration-badge">6 Weeks Program</div>
          <h2>Fast-Track Training</h2>
          <p>Perfect for those who want to quickly grasp the fundamentals and build their first fullstack application.</p>
          <ul>
            <li>✅ HTML5, CSS3 & Modern JavaScript</li>
            <li>✅ React.js Fundamentals</li>
            <li>✅ Node.js & Express Basics</li>
            <li>✅ Introduction to MongoDB</li>
            <li>✅ Building a Task Manager App</li>
          </ul>
          <Link to="/register" className="btn btn-primary">Enroll in 6 Weeks 🚀</Link>
        </div>

        <div className="detail-card premium">
          <div className="duration-badge">6 Months Program</div>
          <h2>Professional Internship</h2>
          <p>Our comprehensive flagship program designed to make you industry-ready with real-world experience.</p>
          <ul>
            <li>✅ Advanced React & State Management</li>
            <li>✅ Microservices with Node.js</li>
            <li>✅ Database Design & Optimization</li>
            <li>✅ Authentication & Security</li>
            <li>✅ Real-world Project Internship</li>
            <li>✅ Placement Assistance</li>
          </ul>
          <Link to="/register" className="btn btn-primary">Enroll in 6 Months 💎</Link>
        </div>
      </div>

      <div className="curriculum-section">
        <h2>What You'll Learn</h2>
        <div className="curriculum-grid">
          <div className="curriculum-item">
            <h3>Frontend</h3>
            <p>React, Redux, Next.js, Tailwind CSS</p>
          </div>
          <div className="curriculum-item">
            <h3>Backend</h3>
            <p>Node.js, Express, Socket.io, JWT</p>
          </div>
          <div className="curriculum-item">
            <h3>Database</h3>
            <p>MongoDB, Mongoose, Redis, SQL</p>
          </div>
          <div className="curriculum-item">
            <h3>DevOps</h3>
            <p>Docker, AWS, CI/CD, Git</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JavascriptFullstack;
