import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  AlertTriangle, 
  Heart, 
  Calendar, 
  BookOpen,
  MessageCircle,
  BarChart3,
  Shield,
  Lightbulb,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

const SelfTest = () => {
  const [currentTest, setCurrentTest] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [testResults, setTestResults] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const tests = [
    {
      id: 'phq9',
      name: 'PHQ-9 Depression Screening',
      description: 'Patient Health Questionnaire - 9 items to assess depression severity',
      duration: '5-10 minutes',
      questions: [
        {
          id: 1,
          text: 'Little interest or pleasure in doing things',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 2,
          text: 'Feeling down, depressed, or hopeless',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 3,
          text: 'Trouble falling or staying asleep, or sleeping too much',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 4,
          text: 'Feeling tired or having little energy',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 5,
          text: 'Poor appetite or overeating',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 6,
          text: 'Feeling bad about yourself - or that you are a failure or have let yourself or your family down',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 7,
          text: 'Trouble concentrating on things, such as reading the newspaper or watching television',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 8,
          text: 'Moving or speaking so slowly that other people could have noticed, or the opposite - being so fidgety or restless that you have been moving around a lot more than usual',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 9,
          text: 'Thoughts that you would be better off dead, or of hurting yourself',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        }
      ]
    },
    {
      id: 'gad7',
      name: 'GAD-7 Anxiety Screening',
      description: 'Generalized Anxiety Disorder - 7 items to assess anxiety severity',
      duration: '3-5 minutes',
      questions: [
        {
          id: 1,
          text: 'Feeling nervous, anxious, or on edge',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 2,
          text: 'Not being able to stop or control worrying',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 3,
          text: 'Worrying too much about different things',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 4,
          text: 'Trouble relaxing',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 5,
          text: 'Being so restless that it is hard to sit still',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 6,
          text: 'Becoming easily annoyed or irritable',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        },
        {
          id: 7,
          text: 'Feeling afraid, as if something awful might happen',
          options: [
            { value: 0, label: 'Not at all' },
            { value: 1, label: 'Several days' },
            { value: 2, label: 'More than half the days' },
            { value: 3, label: 'Nearly every day' }
          ]
        }
      ]
    }
  ];

  const handleAnswerSelect = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNext = () => {
    if (currentQuestion < currentTest.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      calculateResults();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const calculateResults = () => {
    const totalScore = Object.values(answers).reduce((sum, score) => sum + score, 0);
    const maxScore = currentTest.questions.length * 3;
    const percentage = (totalScore / maxScore) * 100;

    let severity, recommendation, color;

    if (currentTest.id === 'phq9') {
      if (totalScore <= 4) {
        severity = 'Minimal Depression';
        recommendation = 'Your responses suggest minimal depression symptoms. Continue practicing good self-care and mental health habits.';
        color = '#4CAF50';
      } else if (totalScore <= 9) {
        severity = 'Mild Depression';
        recommendation = 'You may be experiencing mild depression. Consider self-care strategies and monitoring your mood.';
        color = '#FFC107';
      } else if (totalScore <= 14) {
        severity = 'Moderate Depression';
        recommendation = 'Your responses suggest moderate depression. We recommend speaking with a mental health professional.';
        color = '#FF9800';
      } else if (totalScore <= 19) {
        severity = 'Moderately Severe Depression';
        recommendation = 'You may be experiencing moderately severe depression. Please consider reaching out to a mental health professional soon.';
        color = '#F44336';
      } else {
        severity = 'Severe Depression';
        recommendation = 'Your responses suggest severe depression. Please seek professional help immediately.';
        color = '#D32F2F';
      }
    } else { // GAD-7
      if (totalScore <= 4) {
        severity = 'Minimal Anxiety';
        recommendation = 'Your responses suggest minimal anxiety symptoms. Continue practicing stress management techniques.';
        color = '#4CAF50';
      } else if (totalScore <= 9) {
        severity = 'Mild Anxiety';
        recommendation = 'You may be experiencing mild anxiety. Consider stress management and relaxation techniques.';
        color = '#FFC107';
      } else if (totalScore <= 14) {
        severity = 'Moderate Anxiety';
        recommendation = 'Your responses suggest moderate anxiety. We recommend speaking with a mental health professional.';
        color = '#FF9800';
      } else {
        severity = 'Severe Anxiety';
        recommendation = 'You may be experiencing severe anxiety. Please consider reaching out to a mental health professional soon.';
        color = '#F44336';
      }
    }

    setTestResults({
      testName: currentTest.name,
      totalScore,
      maxScore,
      percentage,
      severity,
      recommendation,
      color,
      answers: { ...answers }
    });
    setShowResults(true);
  };

  const resetTest = () => {
    setCurrentTest(null);
    setCurrentQuestion(0);
    setAnswers({});
    setTestResults(null);
    setShowResults(false);
  };

  const getRecommendations = (severity) => {
    const recommendations = {
      'Minimal Depression': [
        { icon: Heart, text: 'Continue self-care practices', action: 'View resources' },
        { icon: BarChart3, text: 'Monitor your mood regularly', action: 'Use mood tracker' },
        { icon: Lightbulb, text: 'Maintain healthy habits', action: 'Get tips' }
      ],
      'Mild Depression': [
        { icon: BookOpen, text: 'Explore self-help resources', action: 'Browse resources' },
        { icon: MessageCircle, text: 'Connect with support', action: 'Join forum' },
        { icon: Calendar, text: 'Consider counselling', action: 'Book appointment' }
      ],
      'Moderate Depression': [
        { icon: Calendar, text: 'Schedule counselling session', action: 'Book now' },
        { icon: MessageCircle, text: 'Talk to AI assistant', action: 'Start chat' },
        { icon: BookOpen, text: 'Access crisis resources', action: 'View resources' }
      ],
      'Moderately Severe Depression': [
        { icon: Calendar, text: 'Book urgent appointment', action: 'Book now' },
        { icon: MessageCircle, text: 'Contact crisis helpline', action: 'Get help' },
        { icon: Shield, text: 'Access emergency resources', action: 'View resources' }
      ],
      'Severe Depression': [
        { icon: MessageCircle, text: 'Call crisis helpline immediately', action: 'Call 988' },
        { icon: Calendar, text: 'Book emergency appointment', action: 'Book now' },
        { icon: Shield, text: 'Access emergency resources', action: 'View resources' }
      ],
      'Minimal Anxiety': [
        { icon: Heart, text: 'Practice relaxation techniques', action: 'View resources' },
        { icon: BarChart3, text: 'Track your stress levels', action: 'Use tracker' },
        { icon: Lightbulb, text: 'Learn stress management', action: 'Get tips' }
      ],
      'Mild Anxiety': [
        { icon: BookOpen, text: 'Try breathing exercises', action: 'View resources' },
        { icon: MessageCircle, text: 'Connect with peers', action: 'Join forum' },
        { icon: Calendar, text: 'Consider counselling', action: 'Book appointment' }
      ],
      'Moderate Anxiety': [
        { icon: Calendar, text: 'Schedule counselling session', action: 'Book now' },
        { icon: MessageCircle, text: 'Talk to AI assistant', action: 'Start chat' },
        { icon: BookOpen, text: 'Learn anxiety management', action: 'View resources' }
      ],
      'Severe Anxiety': [
        { icon: Calendar, text: 'Book urgent appointment', action: 'Book now' },
        { icon: MessageCircle, text: 'Contact mental health professional', action: 'Get help' },
        { icon: Shield, text: 'Access crisis resources', action: 'View resources' }
      ]
    };

    return recommendations[severity] || [];
  };

  if (showResults && testResults) {
    return (
      <div className="test-results-container">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="test-results"
        >
          <div className="results-header">
            <h2>Test Results</h2>
            <button onClick={resetTest} className="retake-button">
              Take Another Test
            </button>
          </div>

          <div className="results-content">
            <div className="score-display">
              <div className="score-circle" style={{ borderColor: testResults.color }}>
                <span className="score-number">{testResults.totalScore}</span>
                <span className="score-total">/{testResults.maxScore}</span>
              </div>
              <div className="score-info">
                <h3 style={{ color: testResults.color }}>{testResults.severity}</h3>
                <p>Score: {testResults.totalScore} out of {testResults.maxScore}</p>
              </div>
            </div>

            <div className="recommendation">
              <h4>Recommendation</h4>
              <p>{testResults.recommendation}</p>
            </div>

            <div className="action-recommendations">
              <h4>Recommended Actions</h4>
              <div className="recommendation-cards">
                {getRecommendations(testResults.severity).map((rec, index) => {
                  const Icon = rec.icon;
                  return (
                    <button key={index} className="recommendation-card">
                      <Icon className="w-5 h-5" />
                      <span>{rec.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="results-footer">
              <p className="disclaimer">
                <AlertTriangle className="w-4 h-4" />
                This is a screening tool and not a diagnostic instrument. 
                Please consult with a qualified mental health professional for a proper assessment.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (currentTest) {
    const question = currentTest.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / currentTest.questions.length) * 100;

    return (
      <div className="test-container">
        <div className="test-header">
          <h2>{currentTest.name}</h2>
          <div className="test-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span>Question {currentQuestion + 1} of {currentTest.questions.length}</span>
          </div>
        </div>

        <div className="test-content">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="question-card"
          >
            <h3 className="question-text">{question.text}</h3>
            <div className="options-container">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(question.id, option.value)}
                  className={`option-button ${answers[question.id] === option.value ? 'selected' : ''}`}
                >
                  <span className="option-value">{option.value}</span>
                  <span className="option-label">{option.label}</span>
                </button>
              ))}
            </div>
          </motion.div>

          <div className="test-navigation">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="nav-button prev"
            >
              Previous
            </button>
            <button
              onClick={handleNext}
              disabled={answers[question.id] === undefined}
              className="nav-button next"
            >
              {currentQuestion === currentTest.questions.length - 1 ? 'Finish Test' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="selftest-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="test-selection"
      >
        <div className="selection-header">
          <h2>Mental Health Self-Assessment</h2>
          <p>Choose a screening tool to better understand your mental health status</p>
        </div>

        <div className="tests-grid">
          {tests.map((test) => (
            <motion.div
              key={test.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="test-card"
              onClick={() => setCurrentTest(test)}
            >
              <div className="test-icon">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3>{test.name}</h3>
              <p>{test.description}</p>
              <div className="test-meta">
                <span className="duration">
                  <Clock className="w-4 h-4" />
                  {test.duration}
                </span>
                <span className="questions">
                  {test.questions.length} questions
                </span>
              </div>
              <button className="start-test-button">
                Start Assessment
              </button>
            </motion.div>
          ))}
        </div>

        <div className="test-info">
          <div className="info-card">
            <Shield className="w-6 h-6" />
            <div>
              <h4>Confidential & Secure</h4>
              <p>Your responses are completely confidential and will not be shared without your consent.</p>
            </div>
          </div>
          <div className="info-card">
            <CheckCircle className="w-6 h-6" />
            <div>
              <h4>Evidence-Based</h4>
              <p>These are validated screening tools used by mental health professionals worldwide.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SelfTest;
