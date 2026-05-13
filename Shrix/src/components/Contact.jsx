import { useState } from 'react';
import OrbitImages from './OrbitImages';
import TiltedCard from './TiltedCard';
import logo from '../assets/logo.png';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="contact-page">
      {/* Page Header */}
      <div className="contact-header">
        <h1>Get In Touch <span style={{ color: '#0044ffff', fontStyle: 'italic' }}>With Us</span></h1>
        <p>Have a question or want to work together? We'd love to hear from you.</p>
      </div>

      <div className="contact-main-grid">
        {/* Contact Info Cards */}
        <div className="contact-info-panel">
          <div className="contact-info-card">
            <div className="info-icon">📍</div>
            <div>
              <h3>Our Office</h3>
              <p>Amayra Emporio,<br />Ropar - Chandigarh Highway Road,<br />Kharar, Chandigarh – 140301</p>
            </div>
          </div>
          <div className="contact-info-card">
            <div className="info-icon">📞</div>
            <div>
              <h3>Call Us</h3>
              <p>+91 1234567890</p>
              <p className="small-text">Mon – Sat: 9:00 AM – 6:00 PM</p>
            </div>
          </div>
          <div className="contact-info-card">
            <div className="info-icon">✉️</div>
            <div>
              <h3>Email Us</h3>
              <p>info@shrixtechnologies.com</p>
              <p>support@shrixtechnologies.com</p>
            </div>
          </div>
          <div className="contact-info-card">
            <div className="info-icon">⏰</div>
            <div>
              <h3>Working Hours</h3>
              <p>Monday – Friday: 9 AM – 6 PM</p>
              <p>Saturday: 10 AM – 4 PM</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form-panel">
          <h2>Send Us a Message</h2>
          {submitted && (
            <div className="success-banner">
              ✅ Thank you! Your message has been sent. We'll get back to you shortly.
            </div>
          )}
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="john@example.com" />
              </div>
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input type="text" name="subject" value={formData.subject} onChange={handleChange} required placeholder="How can we help you?" />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea name="message" value={formData.message} onChange={handleChange} required placeholder="Write your message here..." rows="5" />
            </div>
            <button type="submit" className="btn btn-primary contact-submit-btn">Send Message 🚀</button>
          </form>
        </div>
      </div>

      <div className="contact-tilted-section">
        <TiltedCard rotateDegree={20} glareOpacity={0.5}>
          <img src={logo} alt="ShRiX Logo" className="tilted-logo" />
          <div className="tilted-card-text">
            <h2 style={{ color: 'var(--primary-green)', marginTop: '1.5rem', fontSize: '2rem' }}>ShRiX Technologies</h2>
            <p style={{ color: 'var(--text-light)', fontSize: '1.1rem' }}>Innovation in every pixel.</p>
          </div>
        </TiltedCard>
      </div>

      <OrbitImages 
        title="Amayra Emporio"
        subtitle="Mohali's Premier Commercial Landmark"
      />

      {/* Google Map Embed */}
      <div className="map-section">
        <h2 className="section-title">Find Us Here</h2>
        <div className="map-wrapper">
          <iframe
            title="ShRiX Technologies Location - Kharar, Chandigarh"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3432.0!2d76.6454!3d30.7468!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ffb0000000000%3A0x0!2sAmayra+Emporio%2C+Ropar-Chandigarh+Highway%2C+Kharar%2C+Punjab!5e0!3m2!1sen!2sin!4v1699999999999!5m2!1sen!2sin"
            width="100%"
            height="450"
            style={{ border: 0, borderRadius: '20px' }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;
