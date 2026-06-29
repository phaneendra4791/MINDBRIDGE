import React from 'react';
import logo from './logo.png';

const Header = () => {
  return (
    <header className="header" style={{
      backgroundColor: '#ffffff',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '8px 0'
    }}>
      <div className="header-container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        maxWidth: 1200,
        margin: '0 auto',
        padding: '0 20px'
      }}>
        <div className="logo" style={{
          display: 'flex',
          alignItems: 'center',
          fontSize: '1.25rem',
          fontWeight: 700,
          color: '#4a9d8c'
        }}>
          <div className="logo-image" style={{ width: 60, height: 60, marginRight: 12 }}>
            <img src={logo} alt="MindBridge logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <span>MindBridge</span>
        </div>
        <nav className="nav">
          <ul style={{ display: 'flex', listStyle: 'none', margin: 0, padding: 0 }}>
            <li style={{ margin: '0 12px' }}><a href="#home" style={{ textDecoration: 'none', color: '#2c3e50', fontWeight: 600 }}>Home</a></li>
            <li style={{ margin: '0 12px' }}><a href="#services" style={{ textDecoration: 'none', color: '#2c3e50', fontWeight: 600 }}>Services</a></li>
            <li style={{ margin: '0 12px' }}><a href="#resources" style={{ textDecoration: 'none', color: '#2c3e50', fontWeight: 600 }}>Resources</a></li>
            <li style={{ margin: '0 12px' }}><a href="#about" style={{ textDecoration: 'none', color: '#2c3e50', fontWeight: 600 }}>About</a></li>
            <li style={{ margin: '0 12px' }}><a href="#contact" style={{ textDecoration: 'none', color: '#2c3e50', fontWeight: 600 }}>Contact</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;


