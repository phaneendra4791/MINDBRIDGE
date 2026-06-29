import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Bot, 
  User, 
  Heart, 
  Calendar,
  Lightbulb,
  Shield
} from 'lucide-react';
import toast from 'react-hot-toast';

const AIChatbot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: 'Hey there! 👋 I\'m here to chat and support you whenever you need someone to talk to. Whether you\'re having a great day or going through a tough time, I\'m here to listen. How are you doing today?',
      suggestions: [
        { text: 'I\'m feeling anxious', icon: Heart },
        { text: 'I\'m stressed about exams', icon: Lightbulb },
        { text: 'I need someone to talk to', icon: Heart },
        { text: 'Book appointment', icon: Calendar }
      ],
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCopingTips, setShowCopingTips] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Call backend Gemini proxy
  const fetchAIResponse = async (userMessage) => {
    try {
      console.log('Sending message to Gemini API:', userMessage);
      
      const history = messages.map((m) => ({
        role: m.type === 'bot' ? 'assistant' : 'user',
        content: m.content
      }));

      const requestBody = { 
        message: userMessage, 
        history: history.slice(-10) // Keep only last 10 messages for context
      };

      console.log('Request body:', requestBody);

      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      console.log('Response status:', resp.status);
      console.log('Response headers:', resp.headers);

      if (resp.ok) {
        const data = await resp.json();
        console.log('AI Response data:', data);
        
        if (data?.content) {
          return {
            type: 'gemini',
            content: data.content,
            suggestions: [
              { text: 'Book appointment', icon: Calendar },
              { text: 'Coping strategies', icon: Lightbulb },
              { text: 'Self-assessment test', icon: Heart }
            ]
          };
        } else {
          throw new Error('No content in AI response');
        }
      } else {
        const errorText = await resp.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API Error: ${resp.status} - ${errorText}`);
      }
    } catch (e) {
      console.error('Error in fetchAIResponse:', e);
      toast.error(e?.message || 'Unable to reach AI service.');
      throw e;
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // Add a small delay to show typing indicator
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const aiResponse = await fetchAIResponse(userMessage.content);
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: aiResponse.content,
        responseType: aiResponse.type,
        suggestions: aiResponse.suggestions,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      
      // Show coping tips for mental health related responses
      if (aiResponse.content.toLowerCase().includes('anxiety') || 
          aiResponse.content.toLowerCase().includes('depression') || 
          aiResponse.content.toLowerCase().includes('stress')) {
        setShowCopingTips(true);
      }
      
    } catch (error) {
      console.error('Error in handleSendMessage:', error);
      
      // Add error message to chat
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment, or consider reaching out to a mental health professional if you need immediate support.",
        timestamp: new Date(),
        isError: true
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion.text);
    // Don't show toast for suggestion clicks, just send the message
    handleSendMessage();
  };

  const copingTips = [
    {
      title: "Deep Breathing",
      description: "Try the 4-7-8 technique: Inhale for 4 counts, hold for 7, exhale for 8.",
      icon: Heart
    },
    {
      title: "Grounding Technique",
      description: "Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.",
      icon: Shield
    },
    {
      title: "Progressive Muscle Relaxation",
      description: "Tense and relax each muscle group from your toes to your head.",
      icon: Lightbulb
    },
    {
      title: "Mindful Walking",
      description: "Take a slow walk, focusing on each step and your surroundings.",
      icon: Heart
    }
  ];

  return (
    <div className="chatbot-container">
      {/* Header */}
      <div className="chatbot-header">
        <div className="bot-avatar">
          <Bot className="w-8 h-8" />
        </div>
        <div className="bot-info">
          <h3>Your Mental Health Buddy</h3>
          <p>Always here to chat and support you 💙</p>
        </div>
        <div className="status-indicator">
          <div className="status-dot"></div>
          <span>Online</span>
        </div>
      </div>

      {/* Messages */}
      <div className="chatbot-messages">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`message ${message.type}`}
            >
              <div className="message-avatar">
                {message.type === 'bot' ? (
                  <Bot className="w-6 h-6" />
                ) : (
                  <User className="w-6 h-6" />
                )}
              </div>
              <div className="message-content">
                <div className={`message-bubble ${message.isError ? 'error-message' : ''}`}>
                  <p>{message.content}</p>
                  {message.suggestions && (
                    <div className="message-suggestions">
                      {message.suggestions.map((suggestion, index) => {
                        const Icon = suggestion.icon;
                        return (
                          <button
                            key={index}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="suggestion-button"
                          >
                            <Icon className="w-4 h-4" />
                            {suggestion.text}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="message-time">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="typing-indicator"
          >
            <div className="message-avatar">
              <Bot className="w-6 h-6" />
            </div>
            <div className="typing-bubble">
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chatbot-input">
        <div className="input-container">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What's on your mind? I'm here to listen..."
            className="message-input"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim()}
            className="send-button"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Coping Tips Modal */}
      <AnimatePresence>
        {showCopingTips && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="coping-tips-modal"
            onClick={() => setShowCopingTips(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="coping-tips-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Coping Strategies</h3>
                <button
                  onClick={() => setShowCopingTips(false)}
                  className="close-button"
                >
                  ×
                </button>
              </div>
              <div className="coping-tips-grid">
                {copingTips.map((tip, index) => {
                  const Icon = tip.icon;
                  return (
                    <div key={index} className="coping-tip-card">
                      <div className="tip-icon">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h4>{tip.title}</h4>
                      <p>{tip.description}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIChatbot;
