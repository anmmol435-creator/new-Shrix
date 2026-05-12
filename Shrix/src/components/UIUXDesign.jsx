import React from 'react';
import { Link } from 'react-router-dom';

const UIUXDesign = () => {
  const syllabus = [
    { module: "Module 1: Design Fundamentals", topics: ["Color Theory", "Typography", "Layout & Grids", "Visual Hierarchy"] },
    { module: "Module 2: User Research", topics: ["User Personas", "User Journeys", "Empathy Maps", "Competitive Analysis"] },
    { module: "Module 3: Wireframing & Prototyping", topics: ["Low-fidelity Sketches", "High-fidelity Wireframes", "Interactive Prototypes in Figma"] },
    { module: "Module 4: UI Design with Figma", topics: ["Components & Auto-layout", "Design Systems", "Prototyping Animations"] },
    { module: "Module 5: Real-world Projects", topics: ["E-commerce App Design", "SaaS Dashboard Design", "Portfolio Building"] }
  ];

  return (
    <div className="course-page-container">
      <div className="course-hero uiux-hero">
        <div className="hero-content">
          <span className="course-badge">🎨 Most Popular</span>
          <h1>UI/UX <span className="highlight">Design</span></h1>
          <p>Master the art of creating beautiful, user-centric digital experiences. Learn Figma, Adobe XD, and the principles of modern product design.</p>
          <div className="hero-btns">
            <Link to="/register" className="btn btn-primary">Enroll Now 🚀</Link>
            <a href="#syllabus" className="btn btn-secondary">View Syllabus</a>
          </div>
        </div>
        <div className="hero-visual">
           <div className="figma-float">Figma</div>
           <div className="design-dots"></div>
        </div>
      </div>

      <div className="course-details-grid">
        <div className="detail-card">
          <div className="detail-icon">⏱️</div>
          <h4>Duration</h4>
          <p>6 Weeks / 6 Months</p>
        </div>
        <div className="detail-card">
          <div className="detail-icon">👨‍🏫</div>
          <h4>Mentorship</h4>
          <p>Live Projects & Experts</p>
        </div>
        <div className="detail-card">
          <div className="detail-icon">📜</div>
          <h4>Certification</h4>
          <p>Industry Recognized</p>
        </div>
      </div>

      <section id="syllabus" className="syllabus-section">
        <h2 className="section-title">Course Curriculum</h2>
        <div className="syllabus-grid">
          {syllabus.map((s, i) => (
            <div key={i} className="syllabus-card">
              <h3>{s.module}</h3>
              <ul>
                {s.topics.map((t, j) => <li key={j}>{t}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="course-cta">
        <h2>Start Designing the Future</h2>
        <p>Join our UI/UX program and build a portfolio that gets you hired by top tech companies.</p>
        <Link to="/register" className="btn btn-primary">Apply for Internship</Link>
      </section>
    </div>
  );
};

export default UIUXDesign;
