import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Signup.css';
import logo from './logo.jpg';

const SignupPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [userType, setUserType] = useState('student');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [studentData, setStudentData] = useState({
    fullName: '',
    nickName: '',
    gender: '',
    dateOfBirth: '',
    email: '',
    studentId: '',
    college: '',
    password: '',
    confirmPassword: ''
  });

  const [counsellorData, setCounsellorData] = useState({
    fullName: '',
    gender: '',
    dateOfBirth: '',
    email: '',
    counsellorId: '',
    college: '',
    specialization: '',
    yearsOfExperience: '',
    password: '',
    confirmPassword: ''
  });

  const colleges = [
    'University of California, Berkeley',
    'Stanford University',
    'MIT',
    'Harvard University',
    'University of Michigan',
    'Columbia University',
    'Other'
  ];

  const specializations = [
    'Anxiety Disorders',
    'Depression',
    'Relationship Issues',
    'Academic Stress',
    'Career Counseling',
    'Trauma Therapy',
    'Substance Abuse',
    'Eating Disorders',
    'General Counseling'
  ];

  const handleStudentChange = (e) => {
    setStudentData({
      ...studentData,
      [e.target.name]: e.target.value
    });
  };

  const handleCounsellorChange = (e) => {
    setCounsellorData({
      ...counsellorData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Basic validation
    const pwd = userType === 'student' ? studentData.password : counsellorData.password;
    const cpwd = userType === 'student' ? studentData.confirmPassword : counsellorData.confirmPassword;
    if (pwd !== cpwd) {
      setErrorMsg('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      const payload =
        userType === 'student'
          ? {
              name: studentData.fullName.trim(),
              email: studentData.email.trim(),
              password: studentData.password,
              userType: 'student',
              college: String(studentData.college || '').trim(),
              studentId: String(studentData.studentId || '').trim(),
            }
          : {
              name: counsellorData.fullName.trim(),
              email: counsellorData.email.trim(),
              password: counsellorData.password,
              userType: 'counsellor',
              college: String(counsellorData.college || '').trim(),
            };

      const res = await axios.post('/api/auth/register', payload);
      const { token, user } = res.data || {};
      if (token) {
        localStorage.setItem('token', token);
      }
      const next = (user?.userType || userType) === 'counsellor' ? '/counsellor' : '/student';
      navigate(next);
    } catch (err) {
      // Prefer backend message, fallback to error string for network issues
      const backend = err.response?.data;
      const msg = backend?.message || backend?.error || err.message || 'Registration failed. Please try again.';
      setErrorMsg(msg);
      // Optional: log details for debugging in devtools
      // eslint-disable-next-line no-console
      console.error('Register error:', err.response?.status, backend || err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <Link to="/" className="top-home-link">Home</Link>
      {/* Floating Background Elements */}
      <div className="floating-elements">
        <div className="floating-circle circle-1"></div>
        <div className="floating-circle circle-2"></div>
        <div className="floating-circle circle-3"></div>
      </div>

      <div className="signup-container">
        {/* Left Side - Project Info */}
        <div className="left-section">
          <div className="project-info">
            <div className="logo-section">
              <div className="logo">
                <img src={logo} alt="MindBridge logo" className="logo-img" />
                <span>MindBridge</span>
              </div>
              <h1>Join Our Supportive Community</h1>
              <p className="description">
                MindMatters provides a safe, confidential space for students and counsellors 
                to connect and support mental wellness journeys. Together, we can make a difference.
              </p>
            </div>

            <div className="features-list">
              <div className="feature-item">
                <i className="fas fa-shield-alt"></i>
                <div>
                  <h4>Safe & Confidential</h4>
                  <p>Your privacy is our top priority</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-users"></i>
                <div>
                  <h4>Professional Support</h4>
                  <p>Licensed counsellors available</p>
                </div>
              </div>
              <div className="feature-item">
                <i className="fas fa-clock"></i>
                <div>
                  <h4>24/7 Access</h4>
                  <p>Support whenever you need it</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Signup Form */}
        <div className="right-section">
          <div className="auth-container">
            <div className="auth-form">
              <div className="form-header">
                <h2>Create Your Account</h2>
                <p>Choose your account type and complete your profile</p>
              </div>

              {errorMsg && (
                <div className="error-message" style={{background:'#fde2e2',color:'#a11',padding:'8px 12px',borderRadius:8,marginBottom:12,textAlign:'center',fontSize:'0.9rem'}}>
                  {errorMsg}
                </div>
              )}

              {/* User Type Selection */}
              <div className="user-type-selection">
                <div className="type-options">
                  <button
                    type="button"
                    className={`type-option ${userType === 'student' ? 'active' : ''}`}
                    onClick={() => setUserType('student')}
                  >
                    <i className="fas fa-user-graduate"></i>
                    <span>Student</span>
                  </button>
                  <button
                    type="button"
                    className={`type-option ${userType === 'counsellor' ? 'active' : ''}`}
                    onClick={() => setUserType('counsellor')}
                  >
                    <i className="fas fa-user-md"></i>
                    <span>Counsellor</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {userType === 'student' ? (
                  /* Student Registration Form */
                  <div className="form-content">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Full Name *</label>
                        <input
                          type="text"
                          name="fullName"
                          value={studentData.fullName}
                          onChange={handleStudentChange}
                          className="form-input"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Nick Name</label>
                        <input
                          type="text"
                          name="nickName"
                          value={studentData.nickName}
                          onChange={handleStudentChange}
                          className="form-input"
                          placeholder="Preferred name"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Gender *</label>
                        <select
                          name="gender"
                          value={studentData.gender}
                          onChange={handleStudentChange}
                          className="form-input"
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                          <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Date of Birth *</label>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={studentData.dateOfBirth}
                          onChange={handleStudentChange}
                          className="form-input"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        value={studentData.email}
                        onChange={handleStudentChange}
                        className="form-input"
                        placeholder="Enter your college email"
                        required
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Student ID *</label>
                        <input
                          type="text"
                          name="studentId"
                          value={studentData.studentId}
                          onChange={handleStudentChange}
                          className="form-input"
                          placeholder="Enter student ID"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">College/University *</label>
                        <select
                          name="college"
                          value={studentData.college}
                          onChange={handleStudentChange}
                          className="form-input"
                          required
                        >
                          <option value="">Select College</option>
                          {colleges.map((college, index) => (
                            <option key={index} value={college}>{college}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Password *</label>
                        <div className="password-input-container">
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={studentData.password}
                            onChange={handleStudentChange}
                            className="form-input password-input"
                            placeholder="Create password"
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
                      <div className="form-group">
                        <label className="form-label">Confirm Password *</label>
                        <div className="password-input-container">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={studentData.confirmPassword}
                            onChange={handleStudentChange}
                            className="form-input password-input"
                            placeholder="Confirm password"
                            required
                          />
                          <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            <i className={`fas fa-${showConfirmPassword ? 'eye-slash' : 'eye'}`}></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Counsellor Registration Form */
                  <div className="form-content">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        value={counsellorData.fullName}
                        onChange={handleCounsellorChange}
                        className="form-input"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Gender *</label>
                        <select
                          name="gender"
                          value={counsellorData.gender}
                          onChange={handleCounsellorChange}
                          className="form-input"
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                          <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Date of Birth *</label>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={counsellorData.dateOfBirth}
                          onChange={handleCounsellorChange}
                          className="form-input"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        value={counsellorData.email}
                        onChange={handleCounsellorChange}
                        className="form-input"
                        placeholder="Enter your professional email"
                        required
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Counsellor ID *</label>
                        <input
                          type="text"
                          name="counsellorId"
                          value={counsellorData.counsellorId}
                          onChange={handleCounsellorChange}
                          className="form-input"
                          placeholder="Enter counsellor ID"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">College/University *</label>
                        <select
                          name="college"
                          value={counsellorData.college}
                          onChange={handleCounsellorChange}
                          className="form-input"
                          required
                        >
                          <option value="">Select Institution</option>
                          {colleges.map((college, index) => (
                            <option key={index} value={college}>{college}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Specialization *</label>
                        <select
                          name="specialization"
                          value={counsellorData.specialization}
                          onChange={handleCounsellorChange}
                          className="form-input"
                          required
                        >
                          <option value="">Select Specialization</option>
                          {specializations.map((spec, index) => (
                            <option key={index} value={spec}>{spec}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Years of Experience *</label>
                        <select
                          name="yearsOfExperience"
                          value={counsellorData.yearsOfExperience}
                          onChange={handleCounsellorChange}
                          className="form-input"
                          required
                        >
                          <option value="">Select Experience</option>
                          <option value="0-2">0-2 years</option>
                          <option value="3-5">3-5 years</option>
                          <option value="6-10">6-10 years</option>
                          <option value="10+">10+ years</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Password *</label>
                        <div className="password-input-container">
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={counsellorData.password}
                            onChange={handleCounsellorChange}
                            className="form-input password-input"
                            placeholder="Create password"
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
                      <div className="form-group">
                        <label className="form-label">Confirm Password *</label>
                        <div className="password-input-container">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={counsellorData.confirmPassword}
                            onChange={handleCounsellorChange}
                            className="form-input password-input"
                            placeholder="Confirm password"
                            required
                          />
                          <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            <i className={`fas fa-${showConfirmPassword ? 'eye-slash' : 'eye'}`}></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <button type="submit" className="signup-btn" disabled={loading}>
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>

                <div className="auth-switch">
                  <p>Already have an account? <Link to="/login" className="switch-link">Sign In</Link></p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;