import React from 'react';
import { Link } from 'react-router-dom';

const DigitalMarketing = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>Digital <span className="highlight">Marketing</span></h1>
        <p>Enhance your online presence and reach your target audience with our data-driven marketing strategies.</p>
      </div>

      <div className="course-content-grid">
        <div className="detail-card">
          <h2>Search Engine Optimization (SEO)</h2>
          <p className="detail-description">Dominate search results and drive organic traffic with our comprehensive SEO audits and implementation.</p>
          <div className="curriculum">
            <h3>Key Strategies:</h3>
            <ul>
              <li>On-Page & Technical SEO</li>
              <li>Keyword Research & Strategy</li>
              <li>Content Optimization</li>
              <li>High-Quality Link Building</li>
            </ul>
          </div>
        </div>

        <div className="detail-card premium">
          <h2>Social Media Marketing</h2>
          <p className="detail-description">Engage with your audience on platforms they love. We manage your social presence to build brand loyalty and drive conversions.</p>
          <div className="curriculum">
            <h3>Key Strategies:</h3>
            <ul>
              <li>Platform Management (FB, IG, LI, X)</li>
              <li>Paid Ad Campaigns (PPC)</li>
              <li>Content Creation & Design</li>
              <li>Community Management</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="tech-stack-header" style={{ marginTop: '4rem' }}>
        <h2>Results-Oriented Approach</h2>
        <p>We don't just provide services; we provide measurable results for your brand.</p>
        <div className="course-grid" style={{ marginTop: '2rem' }}>
          <div className="course-card">
            <h3>Analytics Driven</h3>
            <p>Every campaign is backed by data and constant performance tracking.</p>
          </div>
          <div className="course-card">
            <h3>Targeted Reach</h3>
            <p>We ensure your message reaches the people who are most likely to convert.</p>
          </div>
          <div className="course-card">
            <h3>Brand Growth</h3>
            <p>Our long-term strategies focus on sustainable and compounding brand value.</p>
          </div>
        </div>
      </div>

      <div className="back-link" style={{ marginTop: '4rem' }}>
        <Link to="/contact" className="btn btn-primary">Start Your Campaign</Link>
      </div>
    </div>
  );
};

export default DigitalMarketing;
