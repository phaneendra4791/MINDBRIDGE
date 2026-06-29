
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AIChatbot from './AIChatbot';
import ResourceHub from './ResourceHub';
import AppointmentBooking from './AppointmentBooking';
import PeerForum from './PeerForum';
import '../components/Chatbot.css';
const StudentDashboard = () => {
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('dashboard');
    const [activeFaq, setActiveFaq] = useState(null);

    // Sample student data
    const studentData = {
      name: "John Doe",
      studentId: "STU2024001",
      email: "john.doe@university.edu",
      department: "Computer Science",
      semester: "4th Semester"
    };

    // Dashboard stats
    const stats = [
      { id: 1, title: "Sessions Completed", value: "12", color: "#5cbdb9" },
      { id: 2, title: "Upcoming Appointments", value: "2", color: "#80c783" },
      { id: 3, title: "Resources Accessed", value: "8", color: "#f4c271" },
      { id: 4, title: "Self-Assessments", value: "5", color: "#5cbdb9" }
    ];

    // Recent activities
    const recentActivities = [
      { id: 1, activity: "Completed anxiety assessment", time: "2 hours ago", type: "assessment" },
      { id: 2, activity: "Booked session with Dr. Smith", time: "1 day ago", type: "booking" },
      { id: 3, activity: "Accessed relaxation audio", time: "2 days ago", type: "resource" },
      { id: 4, activity: "Chat with AI support", time: "3 days ago", type: "chat" }
    ];

    // Upcoming appointments
    const appointments = [
      { id: 1, counselor: "Dr. Sarah Johnson", date: "Dec 15, 2024", time: "2:00 PM", type: "Video Call" },
      { id: 2, counselor: "Dr. Mike Chen", date: "Dec 20, 2024", time: "11:00 AM", type: "In-Person" }
    ];

    // FAQ data for dashboard
    const faqs = [
      {
        id: 1,
        question: "How do I reschedule an appointment?",
        answer: "You can reschedule appointments up to 24 hours before your scheduled time through the 'My Appointments' section."
      },
      {
        id: 2,
        question: "Are my chat conversations saved?",
        answer: "Yes, your conversations with AI support are saved securely for continuity of care, but only you and authorized counselors can access them."
      },
      {
        id: 3,
        question: "Can I download my assessment results?",
        answer: "Yes, you can download PDF reports of your self-assessment results from the 'Assessments' section."
      },
      {
        id: 4,
        question: "How do I contact my counselor between sessions?",
        answer: "You can send secure messages to your counselor through the messaging feature in your dashboard."
      }
    ];

    const toggleFaq = (id) => {
      setActiveFaq(activeFaq === id ? null : id);
    };

    const handleLogout = () => {
      try {
        localStorage.removeItem('token');
      } catch (_) {}
      navigate('/login');
    };

    // CSS for hover effects and layout
    const dashboardHoverStyles = `
      .dashboard-responsive {
        display: flex;
        min-height: 100vh;
        width: 100vw;
        background: #f6fafd;
        overflow: hidden;
      }
      .sidebar {
        width: 260px;
        min-width: 220px;
        max-width: 300px;
        background: #1e3c72;
        color: #fff;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        position: fixed;
        left: 0;
        top: 0;
        height: 100vh;
        z-index: 2;
        box-shadow: 2px 0 16px 0 rgba(30,60,114,0.07);
      }
      .sidebar-header {
        padding: 2rem 1.5rem 2rem 1.5rem;
        border-bottom: 1px solid #2a5298;
        margin-bottom: 1rem;
      }
      .sidebar-nav {
        padding: 0 1rem;
        flex: 1;
      }
      .sidebar-footer {
        padding: 1rem;
        border-top: 1px solid #2a5298;
      }
      .logout-btn {
        width: 100%;
        padding: 0.8rem 1rem;
        background: #e74c3c;
        color: #fff;
        border: none;
        border-radius: 8px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.2s, box-shadow 0.2s;
      }
      .logout-btn:hover {
        background: #c0392b;
        box-shadow: 0 2px 12px rgba(231, 76, 60, 0.25);
      }
      .sidebar-nav .nav-item {
        padding: 0.8rem 1rem;
        margin: 0.3rem 0;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        font-weight: 600;
        transition: all 0.3s;
        background: transparent;
        color: #e3eaf2;
      }
      .sidebar-nav .nav-item.active {
        background: #5cbdb9;
        color: #fff;
        box-shadow: 0 2px 12px 0 rgba(92,189,185,0.08);
      }
      .sidebar-nav .nav-item:hover {
        background: #80c783 !important;
        color: #fff !important;
        box-shadow: 0 2px 12px 0 rgba(128,199,131,0.10);
      }
      .main-content {
        flex: 1;
        padding: 2.5rem 2.5rem 2.5rem 0;
        min-width: 0;
        max-width: 100vw;
        overflow-x: auto;
        margin-left: 260px;
      }
      .stat-card {
        transition: transform 0.2s, box-shadow 0.2s;
        cursor: pointer;
      }
      .stat-card:hover {
        transform: translateY(-4px) scale(1.03);
        box-shadow: 0 6px 24px 0 rgba(30,60,114,0.13);
      }
      .activity-item {
        transition: background 0.2s;
        cursor: pointer;
      }
      .activity-item:hover {
        background: #e3eaf2;
      }
      .action-btn {
        transition: background 0.2s, box-shadow 0.2s, color 0.2s;
      }
      .action-btn:hover {
        background: #1e3c72 !important;
        color: #fff !important;
        box-shadow: 0 2px 12px 0 rgba(30,60,114,0.10);
      }
      .appointment-item {
        transition: background 0.2s;
        cursor: pointer;
      }
      .appointment-item:hover {
        background: #e3eaf2;
      }
      .faq-question {
        transition: background 0.2s, color 0.2s;
      }
      .faq-question:hover {
        background: #80c783 !important;
        color: #fff !important;
      }
      .sidebar-nav .nav-item {
        transition: all 0.2s;
      }
      .sidebar-nav .nav-item:hover {
        background: #80c783 !important;
        color: #fff !important;
        box-shadow: 0 2px 12px 0 rgba(128,199,131,0.10);
      }
    `;

    // Sidebar items
    const sidebarItems = [
      { id: 'dashboard', icon: '📊', label: 'Dashboard' },
      { id: 'appointments', icon: '📅', label: 'My Appointments' },
      { id: 'chat', icon: '💬', label: 'AI Chat Support' },
      { id: 'resources', icon: '📚', label: 'Resource Hub' },
      { id: 'peerforum', icon: '🤝', label: 'Peer Support' },
      { id: 'assessments', icon: '📝', label: 'Self-Assessments' },
      { id: 'messages', icon: '✉', label: 'Messages' },
      { id: 'profile', icon: '👤', label: 'Profile Settings' }
    ];

    // Main content switch
    let mainContent;
    if (activeSection === 'chat') {
      mainContent = (
        <div style={{height: '100%', minHeight: '80vh', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'stretch'}}>
          <AIChatbot />
        </div>
      );
    } else if (activeSection === 'resources') {
      mainContent = <ResourceHub />;
    } else if (activeSection === 'appointments') {
      mainContent = <AppointmentBooking />;
    } else if (activeSection === 'peerforum') {
      mainContent = <PeerForum />;
    } else {
      mainContent = null;
    }

    if (activeSection === 'chat') {
      mainContent = <AIChatbot />;
    } else if (activeSection === 'resources') {
      mainContent = <ResourceHub />;
    } else if (activeSection === 'appointments') {
      mainContent = <AppointmentBooking />;
    } else if (activeSection === 'peerforum') {
      mainContent = <PeerForum />;
    } else {
      mainContent = null;
    }

    return (
      <div className="dashboard-responsive">
        <style>{dashboardHoverStyles}</style>
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-header">
            <div className="logo" style={{display:'flex',alignItems:'center',fontSize:'1.5rem',fontWeight:700,color:'#5cbdb9'}}>
              <div className="logo-image" style={{width:40,height:40,marginRight:10,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'50%',background:'#5cbdb9'}}>
                <span role="img" aria-label="logo" style={{fontSize:'2rem',color:'#fff'}}>🧠</span>
              </div>
              <span>MindBridge</span>
            </div>
          </div>
          <nav className="sidebar-nav">
            {sidebarItems.map(item => (
              <div
                key={item.id}
                className={`nav-item${activeSection === item.id ? ' active' : ''}`}
                onClick={() => setActiveSection(item.id)}
              >
                <span style={{marginRight:10,fontSize:'1.1rem'}}>{item.icon}</span> {item.label}
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <button className="logout-btn" onClick={handleLogout} title="Log out">
              ⎋ Logout
            </button>
          </div>
        </div>
        {/* Main Content */}
        <div className="main-content">
          {mainContent || (
            <>
              {/* Dashboard Header */}
              <div className="dashboard-header" style={{background:'#fff',padding:'1.5rem 2rem',borderRadius:16,boxShadow:'0 4px 24px 0 rgba(30,60,114,0.07)',marginBottom:'2.5rem',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div className="user-info">
                  <h1 style={{fontSize:'1.7rem',fontWeight:700,color:'#1e3c72',marginBottom:4,letterSpacing:'-1px'}}>Welcome back, {studentData.name}!</h1>
                  <p style={{color:'#5a6c7d',fontSize:'1rem'}}>{studentData.department} • {studentData.studentId}</p>
                </div>
                <div className="quick-actions" style={{display:'flex',gap:'1rem'}}>
                  <button className="action-btn primary" style={{padding:'0.7rem 1.5rem',border:'none',borderRadius:30,fontWeight:700,background:'#5cbdb9',color:'#fff',fontSize:'1rem',boxShadow:'0 2px 8px 0 rgba(92,189,185,0.08)',cursor:'pointer'}}>Book Session</button>
                  <button className="action-btn secondary" style={{padding:'0.7rem 1.5rem',border:'none',borderRadius:30,fontWeight:700,background:'#f4c271',color:'#fff',fontSize:'1rem',boxShadow:'0 2px 8px 0 rgba(244,194,113,0.08)',cursor:'pointer'}}>AI Support</button>
                </div>
              </div>
              {/* Stats Grid */}
              <div className="stats-grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'1.5rem',marginBottom:'2.5rem'}}>
                {stats.map(stat => (
                  <div key={stat.id} className="stat-card" style={{background:'#fff',padding:'1.5rem',borderRadius:14,boxShadow:'0 2px 12px 0 rgba(30,60,114,0.06)',textAlign:'center',transition:'transform 0.3s, box-shadow 0.2s',borderTop:`4px solid ${stat.color}`}}>
                    <div className="stat-value" style={{fontSize:'2.2rem',fontWeight:800,marginBottom:6,color:stat.color}}>{stat.value}</div>
                    <div className="stat-title" style={{color:'#5a6c7d',fontSize:'1rem',fontWeight:700}}>{stat.title}</div>
                  </div>
                ))}
              </div>
              {/* Main Content Grid */}
              <div className="content-grid" style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:'2rem'}}>
                {/* Left Column */}
                <div>
                  {/* Recent Activities */}
                  <div className="section-card" style={{background:'#fff',padding:'1.5rem',borderRadius:14,boxShadow:'0 2px 12px 0 rgba(30,60,114,0.06)',marginBottom:'2rem'}}>
                    <h3 className="section-title" style={{fontSize:'1.2rem',fontWeight:700,color:'#1e3c72',marginBottom:'1rem',paddingBottom:'0.5rem',borderBottom:'2px solid #e3eaf2'}}>Recent Activities</h3>
                    {recentActivities.map(activity => (
                      <div key={activity.id} className="activity-item" style={{padding:'1rem 0',borderBottom:'1px solid #f0f0f0',display:'flex',alignItems:'center'}}>
                        <div className={`activity-icon ${activity.type}`} style={{width:40,height:40,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',marginRight:16,fontWeight:700,color:'#fff',background:activity.type==='assessment'? '#5cbdb9':activity.type==='booking'? '#80c783':activity.type==='resource'? '#f4c271':'#5cbdb9'}}>
                          {activity.type === 'assessment' ? '📊' :
                            activity.type === 'booking' ? '📅' :
                            activity.type === 'resource' ? '📚' : '💬'}
                        </div>
                        <div className="activity-content" style={{flex:1}}>
                          <p style={{marginBottom:2,fontWeight:700}}>{activity.activity}</p>
                          <span className="activity-time" style={{color:'#5a6c7d',fontSize:'0.9rem'}}>{activity.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Quick Resources */}
                  <div className="section-card" style={{background:'#fff',padding:'1.5rem',borderRadius:14,boxShadow:'0 2px 12px 0 rgba(30,60,114,0.06)'}}>
                    <h3 className="section-title" style={{fontSize:'1.2rem',fontWeight:700,color:'#1e3c72',marginBottom:'1rem',paddingBottom:'0.5rem',borderBottom:'2px solid #e3eaf2'}}>Quick Access Resources</h3>
                    <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'1rem'}}>
                      <button className="action-btn primary" style={{fontSize:'0.95rem',padding:'0.7rem',background:'#5cbdb9',color:'#fff',border:'none',borderRadius:10,fontWeight:700,cursor:'pointer'}}>Relaxation Audio</button>
                      <button className="action-btn secondary" style={{fontSize:'0.95rem',padding:'0.7rem',background:'#f4c271',color:'#fff',border:'none',borderRadius:10,fontWeight:700,cursor:'pointer'}}>Crisis Resources</button>
                      <button className="action-btn" style={{fontSize:'0.95rem',padding:'0.7rem',background:'#80c783',color:'#fff',border:'none',borderRadius:10,fontWeight:700,cursor:'pointer'}}>Wellness Videos</button>
                      <button className="action-btn" style={{fontSize:'0.95rem',padding:'0.7rem',background:'#1e3c72',color:'#fff',border:'none',borderRadius:10,fontWeight:700,cursor:'pointer'}}>Sleep Guide</button>
                    </div>
                  </div>
                </div>
                {/* Right Column */}
                <div>
                  {/* Upcoming Appointments */}
                  <div className="section-card" style={{background:'#fff',padding:'1.5rem',borderRadius:14,boxShadow:'0 2px 12px 0 rgba(30,60,114,0.06)',marginBottom:'2rem'}}>
                    <h3 className="section-title" style={{fontSize:'1.2rem',fontWeight:700,color:'#1e3c72',marginBottom:'1rem',paddingBottom:'0.5rem',borderBottom:'2px solid #e3eaf2'}}>Upcoming Appointments</h3>
                    {appointments.map(appointment => (
                      <div key={appointment.id} className="appointment-item" style={{padding:'1rem 0',borderBottom:'1px solid #f0f0f0'}}>
                        <div className="appointment-header" style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'0.5rem'}}>
                          <span className="counselor-name" style={{fontWeight:700,color:'#1e3c72'}}>{appointment.counselor}</span>
                          <span className="appointment-type" style={{background:'#e8f5e9',color:'#80c783',padding:'0.2rem 0.7rem',borderRadius:6,fontSize:'0.9rem',fontWeight:700}}>{appointment.type}</span>
                        </div>
                        <div className="appointment-time" style={{color:'#5a6c7d',fontSize:'1rem'}}>
                          {appointment.date} at {appointment.time}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* FAQ Section */}
                  <div className="section-card" style={{background:'#fff',padding:'1.5rem',borderRadius:14,boxShadow:'0 2px 12px 0 rgba(30,60,114,0.06)'}}>
                    <h3 className="section-title" style={{fontSize:'1.2rem',fontWeight:700,color:'#1e3c72',marginBottom:'1rem',paddingBottom:'0.5rem',borderBottom:'2px solid #e3eaf2'}}>Help & Support</h3>
                    <div className="faq-container">
                      {faqs.map(faq => (
                        <div key={faq.id} className="faq-item" style={{marginBottom:'0.8rem',borderRadius:10,overflow:'hidden',background:'#f8fafb',boxShadow:'0 2px 8px rgba(30,60,114,0.04)'}}>
                          <div
                            className={`faq-question${activeFaq === faq.id ? ' active' : ''}`}
                            style={{padding:'1rem 1.2rem',cursor:'pointer',display:'flex',justifyContent:'space-between',alignItems:'center',fontWeight:700,color:activeFaq===faq.id?'#fff':'#1e3c72',background:activeFaq===faq.id?'#5cbdb9':'#f8fafb',transition:'all 0.3s',fontSize:'1rem'}}
                            onClick={() => toggleFaq(faq.id)}
                          >
                            <span>{faq.question}</span>
                            <span className="faq-icon" style={{fontSize:'1.1rem',transform:activeFaq===faq.id?'rotate(180deg)':'none',transition:'transform 0.3s'}}>▼</span>
                          </div>
                          <div className={`faq-answer${activeFaq === faq.id ? ' active' : ''}`} style={{padding:activeFaq===faq.id?'1rem 1.2rem':'0 1.2rem',maxHeight:activeFaq===faq.id?'400px':'0',overflow:'hidden',transition:'all 0.3s'}}>
                            <p style={{color:'#5a6c7d',lineHeight:1.5,fontSize:'0.97rem',margin:0}}>{faq.answer}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
}

export default StudentDashboard;

