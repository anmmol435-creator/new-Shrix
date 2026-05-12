import React from 'react';
import { Link } from 'react-router-dom';

const ITConsulting = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>IT <span className="highlight">Consulting</span></h1>
        <p>Strategic technology guidance to help your business navigate the digital landscape and achieve sustainable growth.</p>
      </div>

      <div className="course-content-grid">
        <div className="detail-card">
          <h2>Digital Transformation</h2>
          <p className="detail-description">We help you modernize your business processes by integrating modern technology into all areas of your operation.</p>
          <div className="curriculum">
            <h3>Consulting Areas:</h3>
            <ul>
              <li>Technology Roadmap Planning</li>
              <li>Legacy System Modernization</li>
              <li>Business Process Automation</li>
              <li>Change Management Support</li>
            </ul>
          </div>
        </div>

        <div className="detail-card premium">
          <h2>Cloud & Infrastructure</h2>
          <p className="detail-description">Optimize your infrastructure for scalability and security with our expert cloud migration and management services.</p>
          <div className="curriculum">
            <h3>Consulting Areas:</h3>
            <ul>
              <li>AWS & Azure Migration</li>
              <li>Serverless Architecture</li>
              <li>Cybersecurity Audits</li>
              <li>Disaster Recovery Planning</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="about-card" style={{ marginTop: '4rem', borderLeft: '4px solid var(--primary-blue)' }}>
        <h3>Expert Advice for Complex Problems</h3>
        <p>Our consulting team brings decades of collective experience across various industries. We don't just recommend technology; we recommend solutions that align with your business goals and budget.</p>
      </div>

      <div className="back-link" style={{ marginTop: '4rem' }}>
        <Link to="/contact" className="btn btn-primary">Schedule a Consultation</Link>
      </div>
    </div>
  );
};

export default ITConsulting;
