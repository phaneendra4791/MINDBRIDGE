import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import {
  Calendar,
  Clock,
  User,
  MapPin,
  CheckCircle,
  Video,
  MessageCircle,
  Heart,
  Shield,
} from "lucide-react";
import toast from "react-hot-toast";

const AppointmentBooking = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedCounsellor, setSelectedCounsellor] = useState(null);
  const [appointmentType, setAppointmentType] = useState('in-person');
  const [reason, setReason] = useState('');
  const [urgency, setUrgency] = useState('normal');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [counsellors, setCounsellors] = useState([]);
  const [counsellorLoading, setCounsellorLoading] = useState(false);
  const [counsellorError, setCounsellorError] = useState('');
  const [scope, setScope] = useState('college'); // 'college' | 'others'

  // Helper: format local date as yyyy-mm-dd for input[min]
  const formatDateLocal = (d) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const today = new Date();
  const todayStr = formatDateLocal(today);

  // Fetch counsellors with scope + student's college
  useEffect(() => {
    const fetchCounsellors = async () => {
      try {
        // For college scope, wait until student college is available
        if (scope === 'college' && !user?.college) {
          setCounsellors([]);
          return;
        }
        const params = { scope, college: user?.college || undefined };
        const response = await axios.get('/api/counsellors', { params });
        setCounsellors(response.data.counsellors || []);
      } catch (error) {
        toast.error('Failed to load counsellors');
        setCounsellors([]);
      }
    };
    fetchCounsellors();
  }, [scope, user?.college]);

  const timeSlots = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'
  ];

  const urgencyLevels = [
    { value: 'low', label: 'Low Priority', color: '#4CAF50', description: 'Can wait 1-2 weeks' },
    { value: 'normal', label: 'Normal', color: '#FFC107', description: 'Can wait 3-5 days' },
    { value: 'high', label: 'High Priority', color: '#FF9800', description: 'Needs attention within 1-2 days' },
    { value: 'urgent', label: 'Urgent', color: '#F44336', description: 'Needs immediate attention' }
  ];

  // Keep helper for potential future grid view
  const getNextAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      if (date.getDay() !== 0 && date.getDay() !== 6) dates.push(date);
    }
    return dates;
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setCurrentStep(2);
  };

  const handleDateInputChange = (e) => {
    const value = e.target.value; // yyyy-mm-dd
    if (!value) return;
    const parts = value.split('-');
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      // Disallow past dates (compare local midnight)
      const picked = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      if (picked < todayMid) {
        toast.error('Please select today or a future date');
        return;
      }
      handleDateSelect(picked);
    }
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setCurrentStep(3);
  };

  const handleCounsellorSelect = (counsellor) => {
    setSelectedCounsellor(counsellor);
    setCurrentStep(4);
  };

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTime || !selectedCounsellor) {
      toast.error("Please complete all required fields");
      return;
    }
    try {
      const payload = {
        counsellorId: String(selectedCounsellor._id || selectedCounsellor.id),
        date: selectedDate?.toISOString(),
        time: selectedTime,
        type: appointmentType,
        reason,
        urgency,
      };
      const token = localStorage.getItem('token');
      await axios.post('/api/appointments', payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      setShowConfirmation(true);
      toast.success("Appointment booked successfully!");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to book");
    }
  };

  const resetBooking = () => {
    setSelectedDate(null);
    setSelectedTime(null);
    setSelectedCounsellor(null);
    setReason('');
    setUrgency('normal');
    setCurrentStep(1);
    setShowConfirmation(false);
  };

  const getUrgencyColor = (level) => {
    const urgencyLevel = urgencyLevels.find(u => u.value === level);
    return urgencyLevel ? urgencyLevel.color : '#666';
  };

  if (showConfirmation) {
    return (
      <div className="appointment-container">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="confirmation-card"
        >
          <div className="confirmation-header">
            <CheckCircle className="w-16 h-16 text-green-500" />
            <h2>Appointment Confirmed!</h2>
            <p>Your appointment has been successfully booked</p>
          </div>

          <div className="appointment-details">
            <div className="detail-item">
              <Calendar className="w-5 h-5" />
              <div>
                <h4>Date & Time</h4>
                <p>{selectedDate?.toLocaleDateString()} at {selectedTime}</p>
              </div>
            </div>

            <div className="detail-item">
              <User className="w-5 h-5" />
              <div>
                <h4>Counsellor</h4>
                <p>{selectedCounsellor?.name} - {selectedCounsellor?.specialization}</p>
              </div>
            </div>

            <div className="detail-item">
              <MessageCircle className="w-5 h-5" />
              <div>
                <h4>Session Type</h4>
                <p>{appointmentType === 'in-person' ? 'In-Person Session' : 'Video Call'}</p>
              </div>
            </div>

            {reason && (
              <div className="detail-item">
                <Heart className="w-5 h-5" />
                <div>
                  <h4>Reason</h4>
                  <p>{reason}</p>
                </div>
              </div>
            )}
          </div>

          <div className="confirmation-actions">
            <button onClick={resetBooking} className="book-another-button">
              Book Another Appointment
            </button>
            <button onClick={() => setShowConfirmation(false)} className="view-calendar-button">
              View My Calendar
            </button>
          </div>

          <div className="reminder-note">
            <Shield className="w-5 h-5" />
            <p>You will receive a confirmation email and reminder before your appointment.</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="appointment-container">
      <div className="booking-header">
        <h2>Book an Appointment</h2>
        <p>Schedule a confidential session with our qualified counsellors</p>
      </div>

      <div className="booking-progress">
        <div className="progress-steps">
          {[
            { step: 1, label: "Select Date", active: currentStep >= 1 },
            { step: 2, label: "Choose Time", active: currentStep >= 2 },
            { step: 3, label: "Pick Counsellor", active: currentStep >= 3 },
            { step: 4, label: "Confirm Details", active: currentStep >= 4 },
          ].map((step) => (
            <div
              key={step.step}
              className={`progress-step ${step.active ? "active" : ""}`}
            >
              <div className="step-number">{step.step}</div>
              <span className="step-label">{step.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="booking-content">
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="booking-step"
            >
              <h3>Select a Date</h3>
              {/* Segmented source control */}
              <div style={{display:'inline-flex', gap:'0.6rem', margin:'0.8rem 0 1rem 0'}}>
                <button
                  type="button"
                  className="session-option"
                  onClick={() => setScope('college')}
                  style={{
                    background: scope==='college' ? '#80c783' : '#fff',
                    color: scope==='college' ? '#fff' : '#1e3c72',
                    border:'1px solid #e3eaf2',
                    padding:'0.6rem 1rem', borderRadius:10, fontWeight:700,
                    boxShadow: scope==='college' ? '0 6px 16px rgba(128,199,131,0.25)' : 'none'
                  }}
                >
                  College Counsellors
                </button>
                <button
                  type="button"
                  className="session-option"
                  onClick={() => setScope('others')}
                  style={{
                    background: scope==='others' ? '#80c783' : '#fff',
                    color: scope==='others' ? '#fff' : '#1e3c72',
                    border:'1px solid #e3eaf2',
                    padding:'0.6rem 1rem', borderRadius:10, fontWeight:700,
                    boxShadow: scope==='others' ? '0 6px 16px rgba(128,199,131,0.25)' : 'none'
                  }}
                >
                  Others
                </button>
              </div>

              {/* Date input field */}
              <div style={{display:'flex', justifyContent:'center'}}>
                <input
                  type="date"
                  onChange={handleDateInputChange}
                  min={todayStr}
                  className="form-input"
                  style={{
                    width:'280px',
                    padding:'0.75rem 1rem',
                    border:'2px solid #e3eaf2',
                    borderRadius:12,
                    fontSize:'1rem'
                  }}
                />
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="booking-step"
            >
              <h3>Choose a Time</h3>
              <p className="selected-date">
                {selectedDate?.toLocaleDateString('en', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <div className="times-grid">
                {timeSlots.map((time, index) => (
                  <button
                    key={index}
                    onClick={() => handleTimeSelect(time)}
                    className={`time-option ${selectedTime === time ? 'selected' : ''}`}
                  >
                    <Clock className="w-4 h-4" />
                    {time}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setCurrentStep(1)}
                className="back-button"
              >
                ← Back to Date Selection
              </button>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="booking-step"
            >
              <h3>Select a Counsellor</h3>
              <div style={{marginBottom:'0.75rem', color:'#5a6c7d'}}>
                <div>
                  Available counsellors: <strong>{counsellors.filter(c => c.available !== false).length}</strong>
                </div>
                {counsellors.filter(c => c.available !== false).length > 0 ? (
                  <div style={{ marginTop: '0.25rem', fontSize: '0.9rem' }}>
                    {counsellors
                      .filter(c => c.available !== false)
                      .slice(0, 12)
                      .map((c, idx, arr) => (
                        <span key={c._id || idx} style={{ marginRight: 8 }}>
                          {c.name}{idx < arr.length - 1 ? ',' : ''}
                        </span>
                      ))}
                    {counsellors.filter(c => c.available !== false).length > 12 && ' …'}
                  </div>
                ) : (
                  <div style={{ marginTop: '0.25rem' }}>No counsellors found for this selection.</div>
                )}
              </div>
              <div className="counsellors-grid">
                {counsellors
                  .filter((c) => c.available !== false)
                  .map((counsellor) => (
                    <button
                      key={counsellor._id || counsellor.id}
                      onClick={() => handleCounsellorSelect(counsellor)}
                      className={`counsellor-card ${ (selectedCounsellor?._id || selectedCounsellor?.id) === (counsellor._id || counsellor.id) ? 'selected' : ''}`}
                    >
                      <div className="counsellor-avatar">{counsellor.avatar || '👩‍⚕️'}</div>
                      <div className="counsellor-info">
                        <h4>{counsellor.name}</h4>
                        <p className="specialization">Expert in: {counsellor.expertise || counsellor.specialization || 'General counselling'}</p>
                        { (counsellor.experience) && (
                          <p className="experience">{counsellor.experience} {String(counsellor.experience).includes('year') ? '' : 'years'} experience</p>
                        )}
                        {counsellor.about && (
                          <p className="experience">{counsellor.about}</p>
                        )}
                        <div className="rating">
                          {counsellor.rating && <span>⭐ {counsellor.rating}</span>}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            
            <button 
              onClick={() => setCurrentStep(2)}
              className="back-button"
            >
              ← Back to Time Selection
            </button>
          </motion.div>
        )}

          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="booking-step"
            >
              <h3>Confirm Your Appointment</h3>
              
              <div className="appointment-summary">
                <div className="summary-item">
                  <Calendar className="w-5 h-5" />
                  <div>
                    <h4>Date & Time</h4>
                    <p>{selectedDate?.toLocaleDateString()} at {selectedTime}</p>
                  </div>
                </div>

                <div className="summary-item">
                  <User className="w-5 h-5" />
                  <div>
                    <h4>Counsellor</h4>
                    <p>{selectedCounsellor?.name} - {selectedCounsellor?.specialization}</p>
                  </div>
                </div>
              </div>

              <div className="appointment-options">
                <div className="option-group">
                  <label>Session Type</label>
                  <div className="session-type-options">
                    <button
                      onClick={() => setAppointmentType('in-person')}
                      className={`session-option ${appointmentType === 'in-person' ? 'selected' : ''}`}
                    >
                      <MapPin className="w-4 h-4" />
                      In-Person
                    </button>
                    <button
                      onClick={() => setAppointmentType('video')}
                      className={`session-option ${appointmentType === 'video' ? 'selected' : ''}`}
                    >
                      <Video className="w-4 h-4" />
                      Video Call
                    </button>
                  </div>
                </div>

                <div className="option-group">
                  <label>Urgency Level</label>
                  <div className="urgency-options">
                    {urgencyLevels.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => setUrgency(level.value)}
                        className={`urgency-option ${urgency === level.value ? 'selected' : ''}`}
                        style={{ '--urgency-color': level.color }}
                      >
                        <div className="urgency-color-dot"></div>
                        <div>
                          <span className="urgency-label">{level.label}</span>
                          <span className="urgency-description">{level.description}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="option-group">
                  <label>Reason for Appointment (Optional)</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Briefly describe what you'd like to discuss..."
                    className="reason-textarea"
                    rows="3"
                  />
                </div>
              </div>

              <div className="booking-actions">
                <button 
                  onClick={() => setCurrentStep(3)}
                  className="back-button"
                >
                  ← Back to Counsellor Selection
                </button>
                <button 
                  onClick={handleBookAppointment}
                  className="book-button"
                >
                  <CheckCircle className="w-5 h-5" />
                  Book Appointment
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AppointmentBooking;


