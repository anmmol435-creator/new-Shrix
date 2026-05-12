import React from 'react';
import { Link } from 'react-router-dom';

const SalesforceTraining = () => {
  return (
    <div className="course-detail-container">
      <div className="course-header">
        <h1>Salesforce <span className="highlight">CRM</span> & Cloud</h1>
        <p>Master the world's #1 CRM platform and become a certified professional.</p>
      </div>

      <div className="course-content-grid">
        <div className="detail-card">
          <div className="duration-badge">6 Weeks Program</div>
          <h2>Admin Fundamentals</h2>
          <p>Get started with Salesforce administration and configuration.</p>
          <ul>
            <li>✅ Salesforce Platform Basics</li>
            <li>✅ Data Modeling & Security</li>
            <li>✅ Reports & Dashboards</li>
            <li>✅ Process Automation (Flows)</li>
            <li>✅ Certification Prep (Admin 201)</li>
          </ul>
          <Link to="/register" className="btn btn-primary">Enroll in 6 Weeks 🚀</Link>
        </div>

        <div className="detail-card premium">
          <div className="duration-badge">6 Months Program</div>
          <h2>Developer & Consultant</h2>
          <p>Advanced Apex programming and integration specialist program.</p>
          <ul>
            <li>✅ Apex Programming & Triggers</li>
            <li>✅ Lightning Web Components (LWC)</li>
            <li>✅ Salesforce Integration (APIs)</li>
            <li>✅ Marketing & Service Cloud</li>
            <li>✅ Real-world CRM Internship</li>
            <li>✅ Job Placement Support</li>
          </ul>
          <Link to="/register" className="btn btn-primary">Enroll in 6 Months 💎</Link>
        </div>
      </div>

      <div className="curriculum-section">
        <h2>Career Paths</h2>
        <div className="curriculum-grid">
          <div className="curriculum-item">
            <h3>Administrator</h3>
            <p>Manage & optimize the SF platform</p>
          </div>
          <div className="curriculum-item">
            <h3>Developer</h3>
            <p>Build custom apps with Apex & LWC</p>
          </div>
          <div className="curriculum-item">
            <h3>Consultant</h3>
            <p>Design business solutions on Cloud</p>
          </div>
          <div className="curriculum-item">
            <h3>Architect</h3>
            <p>Design end-to-end system landscapes</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesforceTraining;
