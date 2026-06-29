import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Login.css';
import logo from './logo.jpg';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [currentQuote, setCurrentQuote] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    userType: 'student'
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const quotes = [
    { text: "You are not alone in this journey.", author: "MindMatters Team" },
    { text: "It's okay to not be okay.", author: "Mental Health Advocate" },
    { text: "Your mental health matters.", author: "Wellness Expert" },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % quotes.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [quotes.length]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/login', {
        email: formData.email,
        password: formData.password,
        userType: formData.userType,
      });

      const { token, user } = res.data || {};
      if (token) {
        localStorage.setItem('token', token);
      }

      const dashboardPath = (user?.userType || formData.userType) === 'counsellor' ? '/counsellor' : '/student';
      navigate(dashboardPath);
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Link to="/" className="top-home-link">Home</Link>
      <div className="login-container">
        {/* Left Section - Branding and Image */}
        <div className="left-section">
          <div className="brand-section">
            <div className="logo">
              <img src={logo} alt="MindBridge logo" className="logo-img" />
              <span>MindBridge</span>
            </div>
            <div className="quote-section">
              <p className="quote-text">"{quotes[currentQuote].text}"</p>
              <p className="quote-author">- {quotes[currentQuote].author}</p>
            </div>
          </div>
          <div className="image-section">
            <img 
              src="https://img.freepik.com/premium-photo/mental-health-illustration-meditation-inner-peace-vibrant-color-psychology-cartoon_1003829-59788.jpg" 
              alt="Mental Wellness" 
              className="login-image"
            />
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div className="right-section">
          <div className="auth-form-container">
            <div className="form-header">
              <h2>Welcome Back 🌟</h2>
              <p>Sign in to continue your journey</p>
            </div>

            {errorMsg && (
              <div className="error-message">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="userType" className="form-label">Account Type</label>
                <select
                  id="userType"
                  name="userType"
                  value={formData.userType}
                  onChange={handleInputChange}
                  className="form-input"
                  required
                >
                  <option value="student">Student</option>
                  <option value="counsellor">Counsellor</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">Password</label>
                <div className="password-input-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="form-input password-input"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="remember-me">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <a href="#" className="forgot-password">Forgot Password?</a>
              </div>

              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Signing In...
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt"></i>
                    Sign In
                  </>
                )}
              </button>

              <div className="auth-switch">
                <p>New here? 
                  <button type="button" className="switch-link" onClick={() => navigate('/signup')}>
                    Create account
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;