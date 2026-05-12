import React from 'react';
import { Link } from 'react-router-dom';
import ElectricBorder from './ElectricBorder';

const Internship = () => {
  const programs = [
    {
      duration: "6 Weeks",
      tag: "Summer Training",
      color: "#e8fdf5",
      border: "#28a745",
      features: [
        "Hands-on industry projects",
        "Mentorship from senior developers",
        "Certificate of completion",
        "Letter of recommendation",
        "Flexible work schedule"
      ]
    },
    {
      duration: "6 Months",
      tag: "Professional Internship",
      color: "#ebf5ff",
      border: "#004aad",
      features: [
        "Real-world client projects",
        "Dedicated team lead support",
        "Stipend-based program",
        "Pre-placement offer opportunity",
        "Industry-recognized certification",
        "Portfolio building assistance"
      ]
    }
  ];

  const domains = [
    { name: "Python Development", emoji: "🐍", desc: "Django, Flask, Data Science, ML", path: "/python-course" },
    { name: "JavaScript Fullstack", emoji: "⚡", desc: "React, Node.js, Express, MongoDB", path: "/javascript-fullstack" },
    { name: "C++ Programming", emoji: "⚙️", desc: "DSA, Competitive Programming, Systems", path: "/cpp-training" },
    { name: "Salesforce CRM", emoji: "☁️", desc: "Admin, Development, Lightning", path: "/salesforce-training" },
    { name: "Digital Marketing", emoji: "📈", desc: "SEO, Social Media, Google Ads", path: "/marketing" },
    { name: "UI/UX Design", emoji: "🎨", desc: "Figma, Wireframing, Prototyping", path: "/uiux-design" }
  ];

  const steps = [
    { step: "01", title: "Apply Online", desc: "Fill out the application form with your details and area of interest." },
    { step: "02", title: "Screening", desc: "Our team reviews your application and shortlists candidates." },
    { step: "03", title: "Interview", desc: "A brief technical and HR round to assess your skills and passion." },
    { step: "04", title: "Onboarding", desc: "Get your offer letter, meet your mentor, and start building!" }
  ];

  return (
    <div className="internship-page">
      {/* Hero */}
      <div className="intern-hero">
        <h1>Launch Your Career <span style={{ color: '#0044ff' }}>With Us</span></h1>
        <p>Join ShRiX Technologies' internship program and gain real-world experience with industry experts. We offer 6-week and 6-month programs designed to turn students into professionals.</p>
        <Link to="/register" className="btn btn-primary">Apply Now 🚀</Link>
      </div>

      {/* Programs */}
      <section className="intern-programs">
        <h2 className="section-title">Our Programs</h2>
        <div className="programs-grid">
          {programs.map((prog, i) => (
            <div key={i} className="program-card" style={{ background: prog.color, borderTop: `4px solid ${prog.border}` }}>
              <span className="program-tag" style={{ background: prog.border }}>{prog.tag}</span>
              <h3>{prog.duration}</h3>
              <ul>
                {prog.features.map((f, j) => <li key={j}>✅ {f}</li>)}
              </ul>
              <Link to="/register" className="btn btn-primary" style={{ background: prog.border }}>Enroll Now</Link>
            </div>
          ))}
        </div>
      </section>

      {/* Domains */}
      <section className="intern-domains">
        <h2 className="section-title">Available Domains</h2>
        <p className="section-subtitle">Choose the technology track that excites you the most.</p>
        <div className="domains-grid">
          {domains.map((d, i) => (
            <Link key={i} to={d.path} className="domain-card-link">
              <ElectricBorder backgroundColor="#000" colors={["#28a745", "#000", "#39ff14", "#000"]}>
                <div className="domain-card" style={{ border: 'none', margin: 0, height: '100%', color: '#fff' }}>
                  <div className="domain-emoji">{d.emoji}</div>
                  <h3 style={{ color: '#fff' }}>{d.name}</h3>
                  <p style={{ color: '#ccc' }}>{d.desc}</p>
                </div>
              </ElectricBorder>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="intern-process">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-grid">
          {steps.map((s, i) => (
            <Link key={i} to="/register" className="step-card-link">
              <ElectricBorder backgroundColor="#000" colors={["#39ff14", "#000", "#28a745", "#000"]}>
                <div className="step-card" style={{ border: 'none', margin: 0, height: '100%', color: '#fff' }}>
                  <div className="step-number" style={{ color: '#28a745' }}>{s.step}</div>
                  <h3 style={{ color: '#fff' }}>{s.title}</h3>
                  <p style={{ color: '#ccc' }}>{s.desc}</p>
                </div>
              </ElectricBorder>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="intern-cta">
        <h2>Ready to Start Your Journey?</h2>
        <p>Seats are limited. Apply today and take the first step towards a successful tech career.</p>
        <div className="cta-buttons">
          <Link to="/register" className="btn btn-primary">Apply Now</Link>
          <Link to="/contact" className="btn btn-secondary">Contact Us</Link>
        </div>
      </section>
    </div>
  );
};

export default Internship;
