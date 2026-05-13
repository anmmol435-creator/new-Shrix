import { Link } from 'react-router-dom';

const AboutUs = ({ isFullPage = true }) => {
  return (
    <div className={`about-container ${isFullPage ? 'full-page' : 'section-page'}`}>
      <div className="about-header">
        <h2 className="about-slogan">Bringing <br /><span>Ideas</span> <br />to <br /><span>Life</span></h2>
        <h1 className="about-title">About Us</h1>
      </div>

      <div className="about-content">
        <div className="about-card main-about">
          <p>
            <strong>Shrix Technologies Private Limited</strong> was born out of a vision to bridge the gap between technology and business. Our team of experts has decades of experience in delivering cutting-edge IT solutions that meet the unique needs of our clients. From software development to CRM Solutions, we've built a reputation for quality, reliability, and customer satisfaction.
          </p>
          <p>
            At Shrix Technologies Private Limited, we're passionate about harnessing the power of technology to drive innovation and growth. As a leading IT solutions provider, we've been helping businesses and organizations thrive in the digital age.
          </p>
        </div>
      </div>

      {isFullPage && (
        <div className="about-expanded-content">
          <div className="mission-goals-section">
            <div className="mission-card">
              <div className="icon-wrapper">🎯</div>
              <h3>Our Mission</h3>
              <p>
                To empower businesses through transformative technology solutions that drive sustainable growth and digital excellence. We strive to be the catalyst for our clients' success by providing innovative, scalable, and reliable IT services that solve real-world challenges.
              </p>
            </div>
            <div className="goals-card">
              <div className="icon-wrapper">🚀</div>
              <h3>Our Goals</h3>
              <ul>
                <li><strong>Bridging Gaps:</strong> Connecting vision with reality through superior technical execution.</li>
                <li><strong>Continuous Learning:</strong> Fostering a culture where innovation meets experience.</li>
                <li><strong>Scalable Impact:</strong> Delivering software that grows with your business needs.</li>
              </ul>
            </div>
          </div>

          <div className="values-section">
            <h2 className="section-title">Core Pillars</h2>
            <div className="values-grid">
              <div className="value-item innovation" id="innovation-section">
                <div className="value-icon">💡</div>
                <h3>Innovation</h3>
                <p>
                  We embrace the unknown, turning complex challenges into elegant solutions. By staying ahead of emerging technologies like AI, Cloud, and Web3, we ensure our clients are always at the forefront of their industries. Our R&D focused approach allows us to deliver future-ready solutions today.
                </p>
              </div>
              <div className="value-item integrity" id="integrity-section">
                <div className="value-icon">🤝</div>
                <h3>Integrity</h3>
                <p>
                  Our foundation is built on trust, transparency, and ethical practices. We believe in building long-term partnerships defined by honesty and accountability. At Shrix, we don't just deliver code; we deliver promises, ensuring that every project is handled with the highest level of professionalism.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isFullPage && (
        <div className="about-footer">
          <Link to="/about" className="btn btn-primary">Learn More About Us</Link>
        </div>
      )}
    </div>
  );
};

export default AboutUs;

