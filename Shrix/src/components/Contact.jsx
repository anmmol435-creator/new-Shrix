import { useState } from 'react';
import OrbitImages from './OrbitImages';
import TiltedCard from './TiltedCard';
import logo from '../assets/logo.png';

const contactEmail = 'shrixtechnologies@gmail.com';
const contactEndpoint = `https://formsubmit.co/ajax/${contactEmail}`;

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', contactNumber: '', course: '', duration: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleWhatsAppSubmit = (e) => {
    e.preventDefault();
    const form = e.target.closest('form');
    if (!form.reportValidity()) {
      return;
    }

    const whatsappNumber = '919041997720';
    const messageText = `Hello ShRiX Technologies, I have a message/inquiry.

*Full Name:* ${formData.name}
*Email Address:* ${formData.email}
*Contact Number:* ${formData.contactNumber}
*Course:* ${formData.course}
*Training Duration:* ${formData.duration}
*Message:* ${formData.message}`;

    const encodedText = encodeURIComponent(messageText);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(false);
    setError('');
    setLoading(true);

    try {
      const response = await fetch(contactEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          contactNumber: formData.contactNumber,
          course: formData.course,
          duration: formData.duration,
          message: formData.message,
          _subject: `New website inquiry from ${formData.name}`,
          _replyto: formData.email,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || 'Unable to send message.');
      }

      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);
      setFormData({ name: '', email: '', contactNumber: '', course: '', duration: '', message: '' });
    } catch (err) {
      setError(err.message || 'Message could not be sent. Please try again.');
    } finally {
      setLoading(false);
    }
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
              <p>+91 9041997720</p>
              <p className="small-text">Mon – Fri: 9:00 AM – 6:00 PM</p>
            </div>
          </div>
          <div className="contact-info-card">
            <div className="info-icon">✉️</div>
            <div>
              <h3>Email Us</h3>
              <p><a href="mailto:info@shrixtechnologies.com" style={{ color: 'inherit', textDecoration: 'none' }}>info@shrixtechnologies.com</a></p>
              <p><a href={`mailto:${contactEmail}`} style={{ color: 'inherit', textDecoration: 'none' }}>{contactEmail}</a></p>
            </div>
          </div>
          <div className="contact-info-card">
            <div className="info-icon">⏰</div>
            <div>
              <h3>Working Hours</h3>
              <p>Monday – Friday: 9 AM – 6 PM</p>
              <p>Saturday - Sunday: Holiday</p>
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
          {error && (
            <div className="error-banner">
              {error}
            </div>
          )}
          <form onSubmit={handleEmailSubmit} className="contact-form">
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
              <label>Contact Number</label>
              <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required placeholder="Your contact number" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Course</label>
                <select name="course" value={formData.course} onChange={handleChange} required style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '12px', border: '1px solid #ddd', background: '#fff', color: '#333', fontSize: '1rem', outline: 'none', fontFamily: 'inherit' }}>
                  <option value="" disabled>Select a course</option>
                  <option value="Python">Python</option>
                  <option value="C++">C++</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="Salesforce CRM">Salesforce CRM</option>
                  <option value="Fullstack Development (MERN)">Fullstack Development (MERN)</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                  <option value="Software Development">Software Development</option>
                </select>
              </div>
              <div className="form-group">
                <label>Training Duration</label>
                <select name="duration" value={formData.duration} onChange={handleChange} required style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '12px', border: '1px solid #ddd', background: '#fff', color: '#333', fontSize: '1rem', outline: 'none', fontFamily: 'inherit' }}>
                  <option value="" disabled>Select duration</option>
                  <option value="6 Weeks">6 Weeks</option>
                  <option value="6 Months">6 Months</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea name="message" value={formData.message} onChange={handleChange} required placeholder="Write your message here..." rows="5" />
            </div>
            <div className="contact-button-group" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                onClick={handleWhatsAppSubmit}
                className="btn btn-whatsapp contact-submit-btn"
                style={{ marginTop: 0 }}
              >
                Send Message (via WhatsApp)
              </button>
              <button
                type="submit"
                className="btn btn-email contact-submit-btn"
                style={{ marginTop: 0 }}
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Message (via Email) 🚀'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="contact-tilted-section">
        <TiltedCard rotateDegree={20} glareOpacity={0.5}>
          <img src={logo} alt="ShRiX Logo" className="tilted-logo" />
          <div className="tilted-card-text">
            <h2 className="tilted-card-title" style={{ color: 'var(--primary-green)', marginTop: '1.5rem' }}>ShRiX Technologies</h2>
            <p className="tilted-card-subtitle" style={{ color: 'var(--text-light)' }}>Innovation in every pixel.</p>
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
