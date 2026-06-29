import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Signup from './components/Signup';
import StudentDashboard from './components/StudentDashboard';
import CounsellorDashboard from './components/CounsellorDashboard';

import './App.css';
import './components/Chatbot.css';
import './components/SelfTest.css';
import './components/AppointmentBooking.css';
import './components/ResourceHub.css';
import './components/PeerForum.css';
import './components/MoodTracker.css';

function App() {
  return (
    <div className="App">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '10px',
          },
        }}
      />

      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Optional: keep dashboards accessible via routes */}
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/counsellor" element={<CounsellorDashboard />} />

          {/* Fallback to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
