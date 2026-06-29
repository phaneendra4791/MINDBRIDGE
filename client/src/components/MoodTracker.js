import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  BarChart3,
  Smile,
  Frown,
  Meh,
  Sun,
  Cloud,
  CloudRain,
  Zap,
  Target,
  Award,
  Clock,
  Activity,
  BookOpen,
  Users,
  Moon,
  Briefcase
} from 'lucide-react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import toast from 'react-hot-toast';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const MoodTracker = ({ onMoodSubmit }) => {
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodData, setMoodData] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [showMoodForm, setShowMoodForm] = useState(false);
  const [moodNote, setMoodNote] = useState('');

  const moodOptions = [
    { value: 'excellent', label: 'Excellent', emoji: '😄', color: '#4CAF50', icon: Sun },
    { value: 'good', label: 'Good', emoji: '😊', color: '#8BC34A', icon: Smile },
    { value: 'okay', label: 'Okay', emoji: '😐', color: '#FFC107', icon: Meh },
    { value: 'poor', label: 'Poor', emoji: '😔', color: '#FF9800', icon: Frown },
    { value: 'terrible', label: 'Terrible', emoji: '😢', color: '#F44336', icon: CloudRain }
  ];

  const activities = [
    { id: 'exercise', name: 'Exercise', icon: Activity, color: '#4CAF50' },
    { id: 'study', name: 'Study', icon: BookOpen, color: '#2196F3' },
    { id: 'social', name: 'Social Time', icon: Users, color: '#9C27B0' },
    { id: 'hobby', name: 'Hobby', icon: Heart, color: '#FF5722' },
    { id: 'rest', name: 'Rest', icon: Moon, color: '#607D8B' },
    { id: 'work', name: 'Work', icon: Briefcase, color: '#795548' }
  ];

  // Sample mood data for the last 30 days
  useEffect(() => {
    const sampleData = generateSampleMoodData();
    setMoodData(sampleData);
  }, []);

  const generateSampleMoodData = () => {
    const data = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      
      const moods = ['excellent', 'good', 'okay', 'poor', 'terrible'];
      const weights = [0.1, 0.3, 0.3, 0.2, 0.1]; // Weighted distribution
      
      const randomMood = moods[Math.floor(Math.random() * moods.length)];
      const moodValue = moods.indexOf(randomMood) + 1;
      
      data.push({
        date: date.toISOString().split('T')[0],
        mood: randomMood,
        value: moodValue,
        note: i % 3 === 0 ? 'Had a great day!' : '',
        activities: ['exercise', 'study'].slice(0, Math.floor(Math.random() * 3))
      });
    }
    
    return data;
  };

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    setShowMoodForm(true);
  };

  const handleMoodSubmit = () => {
    if (!selectedMood) return;

    const today = new Date().toISOString().split('T')[0];
    const newMoodEntry = {
      date: today,
      mood: selectedMood.value,
      value: moodOptions.indexOf(selectedMood) + 1,
      note: moodNote,
      activities: [] // You can add activity selection later
    };

    setMoodData(prev => {
      const filtered = prev.filter(entry => entry.date !== today);
      return [...filtered, newMoodEntry].sort((a, b) => new Date(a.date) - new Date(b.date));
    });

    if (onMoodSubmit) {
      onMoodSubmit(selectedMood.value);
    }

    toast.success('Mood recorded successfully!');
    setShowMoodForm(false);
    setSelectedMood(null);
    setMoodNote('');
  };

  const getMoodStats = () => {
    const recentData = moodData.slice(-7); // Last 7 days
    const averageMood = recentData.reduce((sum, entry) => sum + entry.value, 0) / recentData.length;
    const trend = recentData.length > 1 ? 
      (recentData[recentData.length - 1].value - recentData[0].value) : 0;
    
    return {
      average: averageMood,
      trend: trend > 0 ? 'up' : trend < 0 ? 'down' : 'stable',
      entries: recentData.length
    };
  };

  const getChartData = () => {
    const periodData = selectedPeriod === 'week' ? moodData.slice(-7) : 
                      selectedPeriod === 'month' ? moodData.slice(-30) : moodData;
    
    return {
      labels: periodData.map(entry => {
        const date = new Date(entry.date);
        return selectedPeriod === 'week' ? 
          date.toLocaleDateString('en', { weekday: 'short' }) :
          date.toLocaleDateString('en', { month: 'short', day: 'numeric' });
      }),
      datasets: [
        {
          label: 'Mood Level',
          data: periodData.map(entry => entry.value),
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          borderWidth: 3,
          pointBackgroundColor: '#667eea',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          tension: 0.4
        }
      ]
    };
  };

  const getActivityData = () => {
    const activityCounts = {};
    moodData.forEach(entry => {
      entry.activities?.forEach(activity => {
        activityCounts[activity] = (activityCounts[activity] || 0) + 1;
      });
    });

    return {
      labels: Object.keys(activityCounts).map(id => 
        activities.find(a => a.id === id)?.name || id
      ),
      datasets: [
        {
          label: 'Activities',
          data: Object.values(activityCounts),
          backgroundColor: [
            '#4CAF50',
            '#2196F3',
            '#9C27B0',
            '#FF5722',
            '#607D8B',
            '#795548'
          ]
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#667eea',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 5,
        ticks: {
          stepSize: 1,
          callback: function(value) {
            const mood = moodOptions[value - 1];
            return mood ? mood.emoji : '';
          }
        }
      }
    }
  };

  const stats = getMoodStats();

  return (
    <div className="mood-tracker-container">
      <div className="mood-header">
        <h2>Mood Tracker</h2>
        <p>Track your daily mood and see patterns over time</p>
      </div>

      {/* Quick Stats */}
      <div className="mood-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Heart className="w-6 h-6" />
          </div>
          <div className="stat-content">
            <h4>Average Mood</h4>
            <p className="stat-value">
              {moodOptions[Math.round(stats.average) - 1]?.emoji} {moodOptions[Math.round(stats.average) - 1]?.label}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            {stats.trend === 'up' ? <TrendingUp className="w-6 h-6" /> : 
             stats.trend === 'down' ? <TrendingDown className="w-6 h-6" /> : 
             <BarChart3 className="w-6 h-6" />}
          </div>
          <div className="stat-content">
            <h4>Trend</h4>
            <p className="stat-value">
              {stats.trend === 'up' ? 'Improving' : 
               stats.trend === 'down' ? 'Declining' : 'Stable'}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="stat-content">
            <h4>Entries</h4>
            <p className="stat-value">{stats.entries} days</p>
          </div>
        </div>
      </div>

      {/* Mood Selection */}
      <div className="mood-selection">
        <h3>How are you feeling today?</h3>
        <div className="mood-options">
          {moodOptions.map((mood) => {
            const Icon = mood.icon;
            return (
              <button
                key={mood.value}
                onClick={() => handleMoodSelect(mood)}
                className="mood-option"
                style={{ '--mood-color': mood.color }}
              >
                <div className="mood-emoji">{mood.emoji}</div>
                <div className="mood-icon">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="mood-label">{mood.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Period Selection */}
      <div className="period-selector">
        <h3>View Data</h3>
        <div className="period-buttons">
          {[
            { value: 'week', label: 'Last 7 Days' },
            { value: 'month', label: 'Last 30 Days' },
            { value: 'all', label: 'All Time' }
          ].map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              className={`period-button ${selectedPeriod === period.value ? 'active' : ''}`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="charts-container">
        <div className="chart-card">
          <h4>Mood Trend</h4>
          <div className="chart-wrapper">
            <Line data={getChartData()} options={chartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <h4>Activities</h4>
          <div className="chart-wrapper">
            <Bar data={getActivityData()} options={{
              ...chartOptions,
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    stepSize: 1
                  }
                }
              }
            }} />
          </div>
        </div>
      </div>

      {/* Recent Entries */}
      <div className="recent-entries">
        <h3>Recent Entries</h3>
        <div className="entries-list">
          {moodData.slice(-5).reverse().map((entry, index) => {
            const mood = moodOptions.find(m => m.value === entry.mood);
            return (
              <div key={index} className="entry-card">
                <div className="entry-date">
                  {new Date(entry.date).toLocaleDateString('en', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </div>
                <div className="entry-mood">
                  <span className="mood-emoji">{mood?.emoji}</span>
                  <span className="mood-label">{mood?.label}</span>
                </div>
                {entry.note && (
                  <div className="entry-note">
                    "{entry.note}"
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mood Form Modal */}
      <AnimatePresence>
        {showMoodForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowMoodForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="mood-form-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Record Your Mood</h3>
                <button
                  onClick={() => setShowMoodForm(false)}
                  className="close-button"
                >
                  ×
                </button>
              </div>

              <div className="modal-content">
                <div className="selected-mood-display">
                  <div className="mood-emoji-large">{selectedMood?.emoji}</div>
                  <h4>{selectedMood?.label}</h4>
                </div>

                <div className="form-group">
                  <label>Add a note (optional)</label>
                  <textarea
                    value={moodNote}
                    onChange={(e) => setMoodNote(e.target.value)}
                    placeholder="What's contributing to your mood today?"
                    className="mood-textarea"
                    rows="3"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  onClick={() => setShowMoodForm(false)}
                  className="cancel-button"
                >
                  Cancel
                </button>
                <button
                  onClick={handleMoodSubmit}
                  className="submit-button"
                >
                  <Heart className="w-4 h-4" />
                  Record Mood
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MoodTracker;
