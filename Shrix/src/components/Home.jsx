import { Link } from 'react-router-dom';
import AboutUs from './AboutUs';
import TechStack from './TechStack';
import CircularText from './CircularText';
import ExpertiseValues from './ExpertiseValues';
import LogoLoop from './LogoLoop';
import RotatingText from './RotatingText';
import trainingDevelopmentImage from '../assets/training-development-hd.jpeg';
import ScrollFloat from './ScrollFloat';

const Home = () => {
  return (
    <div className="home-container">
      <header className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to <span className="highlight">ShRiX</span> Technologies</h1>
          <p className="hero-subtitle">Innovating the future with cutting-edge software solutions.</p>
          <div className="hero-buttons">
            <Link to="/enroll-now" className="btn btn-primary">Enroll Now</Link>
          </div>
          <div className="hero-logo-loop">
            <p className="loop-label">Trusted Technologies & Skills</p>
            <LogoLoop />
          </div>
        </div>
      </header>

      <RotatingText />

      <AboutUs isFullPage={false} />

      <section className="impact-section">
        <div className="impact-container">
          <ScrollFloat
            animationDuration={1}
            ease="back.inOut(2)"
            scrollStart="center bottom+=50%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.03}
            containerClassName="impact-title"
          >
            Turning Code into Impact.
          </ScrollFloat>
          <p className="impact-text">
            <strong>Shrix Technologies Pvt. Ltd.</strong> is a leading custom software development company specializing in product development, legacy system modernization, and data-driven eCommerce solutions. We also provide expert web and mobile app development, CRM implementation, and cloud-based software services. Our team is committed to delivering innovative, scalable, and tailored IT solutions to help businesses grow efficiently.
          </p>
        </div>
      </section>

      <ExpertiseValues />


      <section className="training-section" style={{ background: 'var(--white)' }}>
        <h2 className="section-title">Our Services</h2>
        <p className="section-subtitle">Comprehensive IT solutions designed to empower your business growth.</p>
        <div className="course-grid">
          <div className="course-card">
            <h3>Software Development</h3>
            <p>Custom web and mobile applications built with modern technologies.</p>
            <Link to="/services" className="btn course-btn">Explore Service</Link>
          </div>
          <div className="course-card">
            <h3>CRM Solutions</h3>
            <p>Salesforce and custom CRM implementations to optimize your sales.</p>
            <Link to="/crm" className="btn course-btn">Explore Service</Link>
          </div>
          <div className="course-card">
            <h3>Digital Marketing</h3>
            <p>Data-driven strategies to boost your online presence and reach.</p>
            <Link to="/marketing" className="btn course-btn">Explore Service</Link>
          </div>
          <div className="course-card">
            <h3>IT Consulting</h3>
            <p>Strategic guidance to navigate the digital landscape effectively.</p>
            <Link to="/consulting" className="btn course-btn">Explore Service</Link>
          </div>
        </div>
      </section>

      <TechStack />

      <CircularText 
        text="ShRiX TECHNOLOGIES • ShRiX TECHNOLOGIES • " 
        spinDuration={20} 
        radius={220}
        fontSize="1.8rem"
        logoSize={340}
        centerImage={trainingDevelopmentImage}
      />

      <section className="training-section">
        <h2 className="section-title">Training & Development</h2>
        <p className="section-subtitle">Accelerate your career with our specialized 6-weeks and 6-months training programs.</p>
        
        <div className="course-grid">
          <div className="course-card">
            <h3>Python Development</h3>
            <p>Master Python from basics to advanced automation and AI.</p>
            <div className="course-btns">
              <Link to="/python-course" className="btn course-btn">6 Weeks</Link>
              <Link to="/python-course" className="btn course-btn">6 Months</Link>
            </div>
          </div>
          <div className="course-card">
            <h3>Javascript Fullstack</h3>
            <p>Modern web development with React, Node.js, and more.</p>
            <div className="course-btns">
              <Link to="/javascript-fullstack" className="btn course-btn">6 Weeks</Link>
              <Link to="/javascript-fullstack" className="btn course-btn">6 Months</Link>
            </div>
          </div>
          <div className="course-card">
            <h3>C++ Programming</h3>
            <p>High-performance computing and systems programming.</p>
            <div className="course-btns">
              <Link to="/cpp-training" className="btn course-btn">6 Weeks</Link>
              <Link to="/cpp-training" className="btn course-btn">6 Months</Link>
            </div>
          </div>
          <div className="course-card">
            <h3>Salesforce CRM</h3>
            <p>Become a certified Salesforce professional and developer.</p>
            <div className="course-btns">
              <Link to="/salesforce-training" className="btn course-btn">6 Weeks</Link>
              <Link to="/salesforce-training" className="btn course-btn">6 Months</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
