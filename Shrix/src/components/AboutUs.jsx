import React from 'react';
import { Link } from 'react-router-dom';

const AboutUs = ({ isFullPage = true }) => {
  return (
    <div className={`about-container ${isFullPage ? 'full-page' : 'section-page'}`}>
      <div className="about-header">
        <h2 className="about-slogan">Bringing <br /><span>Ideas</span> <br />to <br /><span>Life</span></h2>
        <h1 className="about-title">About Us</h1>
      </div>

      <div className="about-content">
        <div className="about-card">
          <p>
            <strong>Shrix Technologies Private Limited</strong> was born out of a vision to bridge the gap between technology and business. Our team of experts has decades of experience in delivering cutting-edge IT solutions that meet the unique needs of our clients. From software development to CRM Solutions, we've built a reputation for quality, reliability, and customer satisfaction.
          </p>
          <p>
            At Shrix Technologies Private Limited, we're passionate about harnessing the power of technology to drive innovation and growth. As a leading IT solutions provider, we've been helping businesses and organizations thrive in the digital age.
          </p>
        </div>
      </div>

      {!isFullPage && (
        <div className="about-footer">
          <Link to="/about" className="btn btn-primary">Learn More About Us</Link>
        </div>
      )}
    </div>
  );
};

export default AboutUs;
