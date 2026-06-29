import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './ContactPage.css';
import logo from './logo.png';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    setIsSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  const faqs = [
    { question: "How quickly can I expect a response?", answer: "We typically respond within 24 hours during business days. For urgent matters, please call our helpline." },
    { question: "Is the chat support available 24/7?", answer: "Yes, our chat support is available 24/7 for immediate assistance with trained professionals." },
    { question: "Are your services confidential?", answer: "Absolutely. All conversations and data are encrypted and protected by strict privacy policies." },
    { question: "Do you offer emergency services?", answer: "For life-threatening emergencies, please call local emergency services immediately. We provide support for non-emergency mental health concerns." },
    { question: "Can I choose my counselor?", answer: "Yes, you can browse profiles and select a counselor that matches your needs and preferences." }
  ];

  const [activeFaq, setActiveFaq] = useState(null);
  const toggleFaq = (index) => setActiveFaq(activeFaq === index ? null : index);

  return (
    <div className="contact-page">
      {/* Consistent Navbar (same structure and styles as LandingPage) */}
      <header className="header">
        <style>{`
          .header {
            background-color: #ffffff;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            position: sticky;
            top: 0;
            z-index: 100;
            padding: 8px 0;
            height: 80px;
            display: flex;
            align-items: center;
          }
          .header-container { 
            width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 20px; 
            display: flex; justify-content: space-between; align-items: center; 
          }
          .logo { display:flex; align-items:center; gap:4px; font-size:1.5rem; font-weight:700; color:#4a9d8c; }
          .logo-image { width:110px; height:110px; display:flex; align-items:center; justify-content:center; }
          .logo-image img { width:100%; height:100%; object-fit:contain; display:block; }
          .nav ul { display:flex; list-style:none; }
          .nav li { margin: 0 15px; }
          .nav a { text-decoration:none; color:#2c3e50; font-weight:600; transition: color .3s; }
          .nav a:hover { color:#4a9d8c; }
          .nav a.active { color:#4a9d8c; }
          .auth-buttons { display:flex; align-items:center; gap:10px; }
          .auth-buttons a { padding:8px 15px; border:none; border-radius:20px; font-weight:600; cursor:pointer; transition:all .3s; display:flex; white-space:nowrap; }
          .login-btn { background:transparent; color:#4a9d8c; text-decoration:none; }
          .login-btn:hover { background:#f0f9f7; }
          .signup-btn { background:#4a9d8c; color:#fff; text-decoration:none; }
          .signup-btn:hover { background:#3a8a7a; }
        `}</style>
        <div className="header-container">
          <div className="logo">
            <div className="logo-image"><img src={logo} alt="MindBridge logo" /></div>
            <span>MindBridge</span>
          </div>
          <nav className="nav">
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><a href="#about">About</a></li>
              <li><Link to="/contact" className="active">Contact</Link></li>
            </ul>
          </nav>
          <div className="auth-buttons">
            <Link to="/login" className="login-btn">Login</Link>
            <Link to="/signup" className="signup-btn">Sign Up</Link>
          </div>
        </div>
      </header>

      <section className="contact-hero">
        <div className="section-container">
          <div className="contact-hero-content">
            <h1>Get in Touch</h1>
            <p>We're here to listen, support, and help you on your mental wellness journey. Reach out anytime.</p>
          </div>
        </div>
      </section>

      <section className="contact-content">
        <div className="section-container">
          <div className="contact-grid">
            <div className="contact-form-section">
              <h2>Send us a Message</h2>
              {isSubmitted && (
                <div className="success-message">
                  <i className="fas fa-check-circle"></i>
                  Thank you for your message! We'll get back to you within 24 hours.
                </div>
              )}
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required placeholder="Enter your full name" />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required placeholder="Enter your email address" />
                </div>
                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleChange} required placeholder="What is this regarding?" />
                </div>
                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" name="message" value={formData.message} onChange={handleChange} required rows="6" placeholder="Tell us how we can help you..."></textarea>
                </div>
                <button type="submit" className="submit-btn">Send Message</button>
              </form>
            </div>

            <div className="contact-info-section">
              <div className="contact-info-card">
                <h3>Contact Information</h3>
                <p>We're here to help and answer any questions you might have.</p>
                <div className="contact-method">
                  <div className="contact-icon"><i className="fas fa-map-marker-alt"></i></div>
                  <div className="contact-details">
                    <h4>Our Location</h4>
                    <p>123 Wellness Street<br />Mind City, MC 12345</p>
                  </div>
                </div>
                <div className="contact-method">
                  <div className="contact-icon"><i className="fas fa-phone"></i></div>
                  <div className="contact-details">
                    <h4>Phone Number</h4>
                    <p>+1 (800) 123-HELP<br />Mon-Fri: 9AM-6PM EST</p>
                  </div>
                </div>
                <div className="contact-method">
                  <div className="contact-icon"><i className="fas fa-envelope"></i></div>
                  <div className="contact-details">
                    <h4>Email Address</h4>
                    <p>support@mindmatters.com<br />response within 24 hours</p>
                  </div>
                </div>
                <div className="contact-method">
                  <div className="contact-icon"><i className="fas fa-comments"></i></div>
                  <div className="contact-details">
                    <h4>Live Chat</h4>
                    <p>Available 24/7<br />Instant support</p>
                  </div>
                </div>
                <div className="emergency-contact">
                  <h4>Emergency Support</h4>
                  <p>If you're experiencing a mental health emergency, please call:</p>
                  <div className="emergency-number">
                    <i className="fas fa-phone-alt"></i>
                    <span>911 or 1-800-273-TALK (8255)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="faq-section">
        <div className="section-container">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className={`faq-item ${activeFaq === index ? 'active' : ''}`}>
                <div className="faq-question" onClick={() => toggleFaq(index)}>
                  <span>{faq.question}</span>
                  <i className={`fas fa-chevron-${activeFaq === index ? 'up' : 'down'}`}></i>
                </div>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer (same as LandingPage) */}
      <style>{`
        .footer { background: #2c3e50; color: #ecf0f1; padding: 2.5rem 0 1.2rem; }
        .footer-content { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 2rem; margin-bottom: 1.8rem; }
        .footer-section h3 { color: #80c783; margin-bottom: 0.9rem; font-size: 1.3rem; letter-spacing: 0.2px; }
        .footer-section h4 { color: #ecf0f1; margin-bottom: 0.8rem; font-size: 1rem; }
        .footer-section p { margin-bottom: 0.8rem; line-height: 1.5; font-size: 0.85rem; color: #bdc3c7; }
        .footer-section ul { list-style: none; padding: 0; }
        .footer-section li { margin-bottom: 0.5rem; }
        .footer-section a { color: #bdc3c7; text-decoration: none; transition: color 0.3s; font-size: 0.85rem; }
        .footer-section a:hover { color: #80c783; text-decoration: underline; text-underline-offset: 3px; }
        .social-icons { display: flex; align-items: center; gap: 10px; margin-top: 0.5rem; }
        .social-icons a { color: #ecf0f1; background: rgba(255,255,255,0.06); width: 34px; height: 34px; border-radius: 50%; display:flex; align-items:center; justify-content:center; transition: transform .2s, background .2s; }
        .social-icons a:hover { transform: translateY(-2px); background: rgba(255,255,255,0.12); box-shadow: 0 3px 8px rgba(0,0,0,0.2); }
        .footer-section i { margin-right: 6px; color: #80c783; font-size: 0.9rem; }
        .footer-bottom { border-top: 1px solid #3a4a5a; padding-top: 1rem; text-align: center; }
        @media (max-width: 600px) { .footer-content { grid-template-columns: 1fr; gap: 1.5rem; } }
      `}</style>

      <footer className="footer">
        <div className="section-container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>MindBridge</h3>
              <p>Providing compassionate mental health support anytime, anywhere.</p>
              <div className="social-icons">
                <a href="#" aria-label="Facebook" title="Facebook" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.675 0h-21.35C.595 0 0 .595 0 1.325v21.351C0 23.405.595 24 1.325 24h11.494V14.706H9.691v-3.62h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.716-1.795 1.765v2.315h3.587l-.467 3.62h-3.12V24h6.116C23.405 24 24 23.405 24 22.676V1.325C24 .595 23.405 0 22.675 0z"/>
                  </svg>
                </a>
                <a href="#" aria-label="Twitter" title="Twitter" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.643 4.937a9.655 9.655 0 0 1-2.828.797 4.932 4.932 0 0 0 2.165-2.724 9.864 9.864 0 0 1-3.127 1.195 4.918 4.918 0 0 0-8.384 4.482A13.957 13.957 0 0 1 1.671 3.149a4.917 4.917 0  0 0 1.523 6.56 4.897 4.897 0 0 1-2.229-.616v.062a4.918 4.918 0 0 0 3.946 4.818 4.902 4.902 0 0 1-2.224.084 4.92 4.92 0 0 0 4.59 3.417A9.867 9.867 0 0 1 0 19.54a13.94 13.94 0 0 0 7.548 2.212c9.058 0 14.01-7.507 14.01-14.01 0-.213-.005-.426-.015-.637a10.012 10.012 0 0 0 2.1-2.168z"/>
                  </svg>
                </a>
                <a href="#" aria-label="Instagram" title="Instagram" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.35 3.608 1.325.975.975 1.263 2.242 1.325 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.35 2.633-1.325 3.608-.975.975-2.242 1.263-3.608 1.325-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.35-3.608-1.325-.975-.975-1.263-2.242-1.325-3.608C2.175 15.584 2.163 15.204 2.163 12s.012-3.584.07-4.85c.062-1.366.35-2.633 1.325-3.608.975-.975 2.242-1.263 3.608-1.325C8.416 2.175 8.796 2.163 12 2.163zm0 1.838c-3.16 0-3.532.012-4.777.069-1.027.047-1.584.218-1.953.365-.492.191-.843.418-1.214.789-.371.371-.598.722-.789 1.214-.147.369-.318.926-.365 1.953-.057 1.245-.069 1.617-.069 4.777s.012 3.532.069 4.777c.047 1.027.218 1.584.365 1.953.191.492.418.843.789 1.214.371.371.722.598 1.214.789.369.147.926.318 1.953.365 1.245.057 1.617.069 4.777.069s3.532-.012 4.777-.069c1.027-.047 1.584-.218 1.953-.365.492-.191.843-.418 1.214-.789.371-.371.598-.722.789-1.214.147-.369.318-.926.365-1.953.057-1.245.069-1.617.069-4.777s-.012-3.532-.069-4.777c-.047-1.027-.218-1.584-.365-1.953-.191-.492-.418-.843-.789-1.214-.371-.371-.722-.598-1.214-.789-.369-.147-.926-.318-1.953-.365-1.245-.057-1.617-.069-4.777-.069zm0 3.891a4.108 4.108 0 1 1 0 8.217 4.108 4.108 0 0 1 0-8.217zm0 1.838a2.27 2.27 0 1 0 0 4.54 2.27 2.27 0 0 0 0-4.54zm5.223-3.299a.96.96 0 1 1 0 1.92.96.96 0 0 1 0-1.92z"/>
                  </svg>
                </a>
                <a href="#" aria-label="LinkedIn" title="LinkedIn" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.329-.027-3.039-1.852-3.039-1.853 0-2.136 1.447-2.136 2.943v5.665H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.852 3.369-1.852 3.603 0 4.267 2.371 4.267 5.455v6.288zM5.337 7.433a2.063 2.063 0 1 1 0-4.126 2.063 2.063 0 0 1 0 4.126zM6.995 20.452H3.677V9h3.318v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.226.792 24 1.771 24h20.451C23.2 24 24 23.226 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
                  </svg>
                </a>
              </div>
            </div>

            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="#">Home</a></li>
                <li><a href="#">About</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>Contact Us</h4>
              <p><i className="fas fa-map-marker-alt"></i> 123 Wellness St, Mind City</p>
              <p><i className="fas fa-phone"></i> +1 (800) 123-HELP</p>
              <p><i className="fas fa-envelope"></i> support@mindbridge.com</p>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© 2023 MindBridge. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;