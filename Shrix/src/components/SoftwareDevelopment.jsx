import React from 'react';
import { Link } from 'react-router-dom';

const SoftwareDevelopment = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>Software <span className="highlight">Development</span></h1>
        <p>Building scalable, robust, and innovative software solutions tailored to your business needs.</p>
      </div>

      <div className="course-content-grid">
        <div className="detail-card">
          <h2>Web Application Development</h2>
          <p className="detail-description">From simple websites to complex enterprise platforms, we build high-performance web applications using modern stacks like MERN and Next.js.</p>
          <div className="curriculum">
            <h3>Our Expertise:</h3>
            <ul>
              <li>Custom Web Portals</li>
              <li>E-commerce Solutions</li>
              <li>Progressive Web Apps (PWA)</li>
              <li>SaaS Product Development</li>
            </ul>
          </div>
        </div>

        <div className="detail-card premium">
          <h2>Mobile App Development</h2>
          <p className="detail-description">Create a seamless mobile experience for your users with our native and cross-platform mobile application development services.</p>
          <div className="curriculum">
            <h3>Our Expertise:</h3>
            <ul>
              <li>iOS & Android Apps</li>
              <li>React Native Development</li>
              <li>Flutter Development</li>
              <li>App Store Optimization</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="tech-stack-header" style={{ marginTop: '4rem' }}>
        <h2>Why Choose Our Development Services?</h2>
        <div className="course-grid" style={{ marginTop: '2rem' }}>
          <div className="course-card">
            <h3>Agile Methodology</h3>
            <p>Iterative development ensuring transparency and faster time-to-market.</p>
          </div>
          <div className="course-card">
            <h3>Quality Assurance</h3>
            <p>Rigorous testing to ensure bug-free and secure software delivery.</p>
          </div>
          <div className="course-card">
            <h3>Support & Maintenance</h3>
            <p>Post-launch support to keep your software running smoothly.</p>
          </div>
        </div>
      </div>

      <div className="back-link" style={{ marginTop: '4rem' }}>
        <Link to="/contact" className="btn btn-primary">Get a Quote</Link>
      </div>
    </div>
  );
};

export default SoftwareDevelopment;
