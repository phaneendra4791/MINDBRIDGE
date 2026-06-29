import React from 'react';

const Footer = () => {
  return (
    <footer className="footer" style={{ background: '#2c3e50', color: '#ecf0f1', padding: '24px 0 16px' }}>
      <div className="section-container" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>
        <div className="footer-content" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          <div className="footer-section">
            <h3 style={{ color: '#80c783', marginBottom: 8, fontSize: '1.1rem' }}>MindBridge</h3>
            <p style={{ color: '#bdc3c7', fontSize: '0.9rem' }}>Providing compassionate mental health support anytime, anywhere.</p>
          </div>
          <div className="footer-section">
            <h4 style={{ marginBottom: 8, fontSize: '1rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li style={{ marginBottom: 6 }}><a href="#" style={{ color: '#bdc3c7', textDecoration: 'none' }}>Home</a></li>
              <li style={{ marginBottom: 6 }}><a href="#" style={{ color: '#bdc3c7', textDecoration: 'none' }}>Services</a></li>
              <li style={{ marginBottom: 6 }}><a href="#" style={{ color: '#bdc3c7', textDecoration: 'none' }}>Resources</a></li>
              <li style={{ marginBottom: 6 }}><a href="#" style={{ color: '#bdc3c7', textDecoration: 'none' }}>About</a></li>
              <li style={{ marginBottom: 6 }}><a href="#" style={{ color: '#bdc3c7', textDecoration: 'none' }}>Contact</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4 style={{ marginBottom: 8, fontSize: '1rem' }}>Contact Us</h4>
            <p style={{ color: '#bdc3c7', fontSize: '0.9rem' }}>123 Wellness St, Mind City</p>
            <p style={{ color: '#bdc3c7', fontSize: '0.9rem' }}>+1 (800) 123-HELP</p>
            <p style={{ color: '#bdc3c7', fontSize: '0.9rem' }}>support@mindbridge.com</p>
          </div>
        </div>
        <div className="footer-bottom" style={{ borderTop: '1px solid #3a4a5a', paddingTop: 16, textAlign: 'center', fontSize: '0.8rem', color: '#bdc3c7' }}>
          <p>© 2023 MindBridge. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;


