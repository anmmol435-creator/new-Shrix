import React from 'react';

const ExpertiseValues = () => {
  const values = [
    {
      title: "Innovation",
      text: "We believe in pushing boundaries and exploring new ways to solve complex problems.",
      color: "#e8fdf5" // Vibrant light green
    },
    {
      title: "Integrity",
      text: "We're dedicated to transparency, honesty and ethics in all our interactions.",
      color: "#fef9e7" // Vibrant light yellow
    },
    {
      title: "Customer-centricity",
      text: "Our clients are at the heart of everything we do and we're committed to delivering tailored solutions.",
      color: "#ebf5ff" // Vibrant light blue
    },
    {
      title: "Collaboration",
      text: "We foster a culture of teamwork, knowledge-sharing and mutual support.",
      color: "#fff1f1" // Vibrant light red/pink
    }
  ];

  const expertise = [
    {
      title: "Software Development",
      text: "Custom software solutions, mobile app development, and web development.",
      color: "#e8fdf5"
    },
    {
      title: "CRM Solutions",
      text: "Build better customer relationships and grow your business.",
      color: "#fef9e7"
    },
    {
      title: "Digital Marketing",
      text: "Social Media, SEO, Digital Advertisement, SMS, WhatsApp, E-mails.",
      color: "#ebf5ff"
    },
    {
      title: "IT Consulting",
      text: "Strategic planning, IT infrastructure management, and cloud computing.",
      color: "#fff1f1"
    }
  ];

  const Card = ({ title, text, color }) => (
    <div className="status-card" style={{ backgroundColor: color }}>
      <div className="card-pin">📌</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );

  return (
    <div className="expertise-values-container">
      <section className="info-section">
        <h2 className="main-title">Our Values</h2>
        <div className="cards-grid">
          {values.map((v, i) => <Card key={i} {...v} />)}
        </div>
      </section>

      <section className="info-section">
        <h2 className="main-title">Our Expertise</h2>
        <div className="cards-grid">
          {expertise.map((e, i) => <Card key={i} {...e} />)}
        </div>
      </section>
    </div>
  );
};

export default ExpertiseValues;
