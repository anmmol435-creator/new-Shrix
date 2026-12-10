import { useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

const registrationEmail = 'shrixtechnologies@gmail.com';
const registrationEndpoint = `https://formsubmit.co/ajax/${registrationEmail}`;
const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

const Register = () => {
  const recaptchaRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    interest: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');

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
    const messageText = `Hello ShRiX Technologies, I would like to enroll.

*Full Name:* ${formData.name}
*Email:* ${formData.email}
*Phone Number:* ${formData.phone || 'N/A'}
*Interested In:* ${formData.interest}`;

    const encodedText = encodeURIComponent(messageText);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!recaptchaToken) {
      setError('Please complete the reCAPTCHA before enrolling.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(registrationEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          interest: formData.interest,
          _subject: `New registration request from ${formData.name}`,
          _replyto: formData.email,
          _template: 'table',
          _captcha: 'false',
          recaptchaCompleted: 'Yes',
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || 'Registration request could not be sent.');
      }

      setMessage('Registration request sent successfully!');
      setFormData({ name: '', email: '', phone: '', interest: '' });
      setRecaptchaToken('');
      recaptchaRef.current?.reset();
    } catch (err) {
      setError(err.message || 'Registration request could not be sent. Please try again.');
      setRecaptchaToken('');
      recaptchaRef.current?.reset();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="enroll-title">Enroll Now</h2>
        <p className="auth-subtitle">Join ShRiX Technologies today</p>

        <form onSubmit={handleEmailSubmit} className="auth-form">
          {error && <div className="error-banner">{error}</div>}
          {message && <div className="success-banner">{message}</div>}

          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
            />
          </div>

          <div className="form-group">
            <label htmlFor="interest">Interested In</label>
            <select
              id="interest"
              name="interest"
              value={formData.interest}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Select a course, internship, or service</option>
              <option value="Python Training">Python Training</option>
              <option value="C++ Training">C++ Training</option>
              <option value="JavaScript Fullstack">JavaScript Fullstack</option>
              <option value="Salesforce CRM">Salesforce CRM</option>
              <option value="Fullstack Development (MERN)">Fullstack Development (MERN)</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="Digital Marketing">Digital Marketing</option>
              <option value="Software Development">Software Development</option>
              <option value="Internship Program">Internship Program</option>
              <option value="Industrial Training">Industrial Training</option>
            </select>
          </div>

          <div className="form-group recaptcha-wrapper">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={recaptchaSiteKey}
              onChange={(token) => setRecaptchaToken(token || '')}
              onExpired={() => setRecaptchaToken('')}
            />
          </div>

          <div className="auth-button-group" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              onClick={handleWhatsAppSubmit}
              className="btn btn-whatsapp auth-btn"
            >
              Enroll Now (via WhatsApp)
            </button>
            <button
              type="submit"
              className="btn btn-email auth-btn"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Enroll Now (via Email)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
