import React from 'react';
import { Link } from 'react-router-dom';

const CRMSolutions = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>CRM <span className="highlight">Solutions</span></h1>
        <p>Optimize your customer relationships and streamline your sales processes with our expert CRM services.</p>
      </div>

      <div className="course-content-grid">
        <div className="detail-card">
          <h2>Salesforce Implementation</h2>
          <p className="detail-description">As Salesforce experts, we help you implement and customize the world's leading CRM to drive business growth.</p>
          <div className="curriculum">
            <h3>Our Services:</h3>
            <ul>
              <li>Sales & Service Cloud Setup</li>
              <li>Custom Apex & LWC Development</li>
              <li>Data Migration & Cleanup</li>
              <li>Third-party Integrations</li>
            </ul>
          </div>
        </div>

        <div className="detail-card premium">
          <h2>Custom CRM Development</h2>
          <p className="detail-description">Need something unique? We build tailored CRM platforms designed specifically for your unique business workflows.</p>
          <div className="curriculum">
            <h3>Our Services:</h3>
            <ul>
              <li>Workflow Automation</li>
              <li>Custom Analytics Dashboards</li>
              <li>Lead Management Systems</li>
              <li>Customer Portal Development</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="impact-section" style={{ background: 'transparent', padding: '4rem 0' }}>
        <div className="impact-container">
          <h2 className="impact-title">Drive <span className="impact-accent">Efficiency</span> with Automation.</h2>
          <p className="impact-text">Our CRM solutions focus on reducing manual tasks and providing real-time insights into your customer lifecycle, allowing your team to focus on what matters most—closing deals.</p>
        </div>
      </div>

      <div className="back-link">
        <Link to="/contact" className="btn btn-primary">Request a Demo</Link>
      </div>
    </div>
  );
};

export default CRMSolutions;
