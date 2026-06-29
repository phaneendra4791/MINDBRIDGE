import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import {
  Calendar,
  Users,
  MessageCircle,
  BarChart3,
  Clock,
  CheckCircle,
  Activity,
  User,
  Phone,
  Mail,
  Video,
  FileText,
  Heart,
  Bell,
  LogOut,
} from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";
import "./CounsellorDashboard.css";

const CounsellorDashboard = () => {
  const [activeTab, setActiveTab] = useState("appointments");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    studentId: "",
    date: "",
    time: "",
    type: "video",
    reason: "",
    urgency: "normal",
    duration: 60,
    notes: "",
  });

  useEffect(() => {
    const load = async () => {
      const uid = user?._id || user?.id;
      if (!uid) return;
      try {
        const token = localStorage.getItem("token");
        const { data } = await axios.get(`/api/counsellor/${uid}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const list = Array.isArray(data.appointments) ? data.appointments : [];
        setAppointments(
          list.map((a) => ({
            id: a._id,
            student: a.studentName || a.studentId?.name || "Student",
            studentId: a.studentId?._id || "",
            // prefer new dateTime, fallback to legacy date/time
            date: (a.dateTime ? new Date(a.dateTime) : new Date(a.date || Date.now())).toISOString().slice(0, 10),
            time: a.time || (a.dateTime ? new Date(a.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''),
            type: a.type || 'video',
            status: a.status || 'pending',
            reason: a.reason || a.topic || '',
            urgency: a.urgency || 'normal',
            notes: a.notes || '',
            duration: a.duration || 60,
            meetingUrl: a.meetingUrl || '',
          }))
        );
      } catch (e) {
        toast.error("Failed to load appointments");
      }
    };
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [user?._id, user?.id]);

  const students = [];

  const stats = {
    totalStudents: 0,
    activeSessions: 0,
    completedSessions: 0,
    scheduledAppointments: appointments.filter((apt) => apt.status === "scheduled").length,
    pendingAppointments: appointments.filter((apt) => apt.status === "pending").length,
    completedAppointments: appointments.filter((apt) => apt.status === "completed").length,
    averageRating: 4.8,
    thisWeekAppointments: 0,
    urgentCases: 0,
  };

  const handleAppointmentAction = async (appointmentId, action) => {
    try {
      const token = localStorage.getItem("token");
      if (action === 'complete') {
        const { data } = await axios.patch(`/api/appointments/${appointmentId}/complete`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const updated = data?.appointment;
        setAppointments((prev) => prev.map((apt) => (
          apt.id === appointmentId ? { ...apt, status: updated?.status || 'completed' } : apt
        )));
        toast.success('Marked as completed');
      }
    } catch (error) {
      toast.error(`Failed to ${action} appointment`);
    }
  };

  const handleScheduleAppointment = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "/api/appointments",
        {
          ...newAppointment,
          counsellorId: user?._id || "current-counsellor-id",
          status: "pending",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAppointments((prev) => [
        ...prev,
        {
          id: response.data?._id || Math.random().toString(36).slice(2),
          ...newAppointment,
          student: newAppointment.studentId || "Student",
          status: "pending",
        },
      ]);

      setShowScheduleModal(false);
      setNewAppointment({
        studentId: "",
        date: "",
        time: "",
        type: "video",
        reason: "",
        urgency: "normal",
        duration: 60,
        notes: "",
      });
      toast.success("Appointment scheduled successfully");
    } catch (error) {
      toast.error("Failed to schedule appointment");
    }
  };

  const handleAddNotes = (appointmentId) => {
    setSelectedAppointment(appointments.find((apt) => apt.id === appointmentId));
    toast.success("Notes updated");
  };

  const generateVideoLink = (appointmentId) => {
    const baseUrl = "https://meet.jit.si";
    const roomName = `mindbridge-${appointmentId}-${Date.now()}`;
    return `${baseUrl}/${roomName}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return "#2196F3";
      case "completed":
        return "#4CAF50";
      case "cancelled":
        return "#F44336";
      case "in-progress":
        return "#FF9800";
      default:
        return "#666";
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case "low":
        return "#4CAF50";
      case "normal":
        return "#FFC107";
      case "high":
        return "#FF9800";
      case "urgent":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case "low":
        return "#4CAF50";
      case "medium":
        return "#FFC107";
      case "high":
        return "#F44336";
      default:
        return "#666";
    }
  };

  const sortedAppointments = useMemo(() => {
    const urgencyRank = { urgent: 3, high: 2, normal: 1, low: 0 };
    const source = appointments && appointments.length > 0 ? appointments : [];
    return [...source].sort((a, b) => {
      const uDiff = (urgencyRank[b.urgency] || 0) - (urgencyRank[a.urgency] || 0);
      if (uDiff !== 0) return uDiff;
      const aDateTime = new Date(`${a.date} ${a.time}`);
      const bDateTime = new Date(`${b.date} ${b.time}`);
      return aDateTime - bDateTime;
    });
  }, [appointments]);

  return (
    <div className="counsellor-dashboard">
      <div className="dashboard-header">
        <h1>Counsellor Dashboard</h1>
        <div style={{ color: '#fff', fontWeight: 600 }}>Welcome, {user?.name || 'Counsellor'}</div>
        <div className="header-actions" style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <button className="notification-button" onClick={() => window.location.reload()}>
            <Bell className="w-5 h-5" />
            <span className="notification-badge">3</span>
          </button>
          <button className="action-button" onClick={() => {
            // manual refresh
            const token = localStorage.getItem('token');
            const uid = user?._id || user?.id;
            if (!uid || !token) return;
            axios.get(`/api/counsellor/${uid}/appointments`, { headers: { Authorization: `Bearer ${token}` }})
              .then(({data}) => {
                const list = Array.isArray(data.appointments) ? data.appointments : [];
                setAppointments(list.map((a) => ({
                  id: a._id,
                  student: a.studentName || a.studentId?.name || "Student",
                  studentId: a.studentId?._id || "",
                  date: (a.dateTime ? new Date(a.dateTime) : new Date(a.date || Date.now())).toISOString().slice(0, 10),
                  time: a.time || (a.dateTime ? new Date(a.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''),
                  type: a.type || 'video',
                  status: a.status || 'pending',
                  reason: a.reason || a.topic || '',
                  urgency: a.urgency || 'normal',
                  notes: a.notes || '',
                  duration: a.duration || 60,
                  meetingUrl: a.meetingUrl || '',
                })));
                toast.success('Refreshed');
              })
              .catch(() => toast.error('Refresh failed'));
          }}>
            Refresh
          </button>
          <button
            className="action-button secondary"
            onClick={() => {
              logout();
              toast.success("Logged out");
              navigate("/");
            }}
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
          <div className="profile-menu" style={{ position: "relative" }}>
            <button className="action-button" onClick={() => navigate("/counsellor/profile")}> 
              <User className="w-4 h-4" />
              Profile
            </button>
          </div>
        </div>
      </div>

      <div className="stats-overview">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
          <div className="stat-icon"><Users className="w-6 h-6" /></div>
          <div className="stat-content">
            <h3>{stats.totalStudents}</h3>
            <p>Total Students</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card">
          <div className="stat-icon"><Calendar className="w-6 h-6" /></div>
          <div className="stat-content">
            <h3>{appointments.length}</h3>
            <p>Total Appointments</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card">
          <div className="stat-icon"><Clock className="w-6 h-6" /></div>
          <div className="stat-content">
            <h3>{stats.pendingAppointments}</h3>
            <p>Pending</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="stat-card">
          <div className="stat-icon"><CheckCircle className="w-6 h-6" /></div>
          <div className="stat-content">
            <h3>{stats.completedAppointments}</h3>
            <p>Completed</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="stat-card">
          <div className="stat-icon"><Heart className="w-6 h-6" /></div>
          <div className="stat-content">
            <h3>{stats.averageRating}</h3>
            <p>Avg Rating</p>
          </div>
        </motion.div>
      </div>

      <div className="dashboard-tabs">
        {[{ id: "appointments", label: "Appointments", icon: Calendar }, { id: "students", label: "Students", icon: Users }, { id: "analytics", label: "Analytics", icon: BarChart3 }, { id: "messages", label: "Messages", icon: MessageCircle }].map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`tab-button ${activeTab === tab.id ? "active" : ""}`}>
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="dashboard-content">
        {activeTab === "appointments" && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="appointments-section">
            <div className="section-header">
              <h2>Appointment Management</h2>
              <div className="section-actions">
                <button className="action-button" onClick={() => setShowScheduleModal(true)}>
                  <Calendar className="w-4 h-4" />
                  Schedule New
                </button>
                <button className="action-button secondary">
                  <BarChart3 className="w-4 h-4" />
                  View Calendar
                </button>
              </div>
            </div>

            <div className="appointments-list">
              {sortedAppointments.map((appointment) => (
                <div key={appointment.id} className="appointment-card" data-status={appointment.status}>
                  <div className="appointment-header">
                    <div className="appointment-info">
                      <h3>{appointment.student}</h3>
                      <p className="appointment-meta">{appointment.date} at {appointment.time} • {appointment.duration} min</p>
                    </div>
                    <div className="appointment-status">
                      <span className="status-badge" style={{ backgroundColor: getStatusColor(appointment.status) }}>{appointment.status}</span>
                      <span className="urgency-badge" style={{ backgroundColor: getUrgencyColor(appointment.urgency) }}>{appointment.urgency}</span>
                    </div>
                  </div>

                  <div className="appointment-details">
                    <div className="detail-row">
                      <span className="detail-label">Reason:</span>
                      <span className="detail-value">{appointment.reason}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Type:</span>
                      <span className="detail-value">{appointment.type === "video" ? "Video Call" : appointment.type === "phone" ? "Phone" : "In-Person"}</span>
                    </div>
                    {appointment.notes && (
                      <div className="detail-row">
                        <span className="detail-label">Notes:</span>
                        <span className="detail-value">{appointment.notes}</span>
                      </div>
                    )}
                  </div>

                  <div className="appointment-actions">
                    {appointment.status !== 'completed' && (
                      <button onClick={() => handleAppointmentAction(appointment.id, 'complete')} className="action-btn start">
                        <CheckCircle className="w-4 h-4" />
                        Mark Completed
                      </button>
                    )}

                    <button onClick={() => handleAddNotes(appointment.id)} className="action-btn notes">
                      <FileText className="w-4 h-4" />
                      Add Notes
                    </button>

                    <label className="action-btn secondary" style={{ cursor: "pointer" }}>
                      Upload Session Video
                      <input type="file" accept="video/*" style={{ display: "none" }} onChange={() => toast.success("Video uploaded")} />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "students" && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="students-section">
            <div className="section-header">
              <h2>Student Management</h2>
              <div className="section-actions">
                <button className="action-button">
                  <Users className="w-4 h-4" />
                  Add Student
                </button>
              </div>
            </div>

            <div className="students-list">
              {/* You can render real students here when available */}
            </div>
          </motion.div>
        )}

        {activeTab === "analytics" && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="analytics-section">
            <div className="section-header">
              <h2>Analytics & Reports</h2>
            </div>

            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Session Trends</h3>
                <div className="chart-placeholder">
                  <BarChart3 className="w-12 h-12" />
                  <p>Session completion rates over time</p>
                </div>
              </div>

              <div className="analytics-card">
                <h3>Common Issues</h3>
                <div className="issues-list">
                  <div className="issue-item">
                    <span className="issue-name">Academic Stress</span>
                    <span className="issue-count">45%</span>
                  </div>
                  <div className="issue-item">
                    <span className="issue-name">Anxiety</span>
                    <span className="issue-count">32%</span>
                  </div>
                  <div className="issue-item">
                    <span className="issue-name">Depression</span>
                    <span className="issue-count">28%</span>
                  </div>
                  <div className="issue-item">
                    <span className="issue-name">Relationship Issues</span>
                    <span className="issue-count">18%</span>
                  </div>
                </div>
              </div>

              <div className="analytics-card">
                <h3>Student Satisfaction</h3>
                <div className="satisfaction-metrics">
                  <div className="metric">
                    <span className="metric-label">Overall Rating</span>
                    <span className="metric-value">4.8/5</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Response Time</span>
                    <span className="metric-value">2.3 hours</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Follow-up Rate</span>
                    <span className="metric-value">87%</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "messages" && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="messages-section">
            <div className="section-header">
              <h2>Messages & Communications</h2>
            </div>

            <div className="messages-list">
              <div className="message-card urgent">
                <div className="message-header">
                  <h4>Urgent: Student Crisis Alert</h4>
                  <span className="message-time">2 hours ago</span>
                </div>
                <p>Student STU004 has reported severe depression symptoms. Immediate attention required.</p>
                <div className="message-actions">
                  <button className="action-btn urgent">Respond Now</button>
                </div>
              </div>

              <div className="message-card">
                <div className="message-header">
                  <h4>Session Follow-up Request</h4>
                  <span className="message-time">1 day ago</span>
                </div>
                <p>Sarah Johnson is requesting a follow-up session for next week.</p>
                <div className="message-actions">
                  <button className="action-btn primary">Schedule</button>
                  <button className="action-btn secondary">Reply</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {showScheduleModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Schedule New Appointment</h2>
              <button className="modal-close" onClick={() => setShowScheduleModal(false)}>×</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Student</label>
                <input
                  value={newAppointment.studentId}
                  onChange={(e) => setNewAppointment((prev) => ({ ...prev, studentId: e.target.value }))}
                  placeholder="Enter Student ID"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={newAppointment.date} onChange={(e) => setNewAppointment((prev) => ({ ...prev, date: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input type="time" value={newAppointment.time} onChange={(e) => setNewAppointment((prev) => ({ ...prev, time: e.target.value }))} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select value={newAppointment.type} onChange={(e) => setNewAppointment((prev) => ({ ...prev, type: e.target.value }))}>
                    <option value="video">Video Call</option>
                    <option value="phone">Phone Call</option>
                    <option value="in-person">In-Person</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Duration (minutes)</label>
                  <select value={newAppointment.duration} onChange={(e) => setNewAppointment((prev) => ({ ...prev, duration: parseInt(e.target.value) }))}>
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Urgency Level</label>
                <select value={newAppointment.urgency} onChange={(e) => setNewAppointment((prev) => ({ ...prev, urgency: e.target.value }))}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="form-group">
                <label>Reason for Appointment</label>
                <textarea value={newAppointment.reason} onChange={(e) => setNewAppointment((prev) => ({ ...prev, reason: e.target.value }))} placeholder="Brief description of the appointment purpose..." rows={3} required />
              </div>

              <div className="form-group">
                <label>Notes (Optional)</label>
                <textarea value={newAppointment.notes} onChange={(e) => setNewAppointment((prev) => ({ ...prev, notes: e.target.value }))} placeholder="Any additional notes..." rows={2} />
              </div>
            </div>

            <div className="modal-footer">
              <button className="action-button secondary" onClick={() => setShowScheduleModal(false)}>Cancel</button>
              <button className="action-button primary" onClick={handleScheduleAppointment}>Schedule Appointment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CounsellorDashboard;
