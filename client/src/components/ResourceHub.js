import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  BookOpen, 
  Headphones, 
  Video, 
  FileText,
  Search,
  Filter,
  Globe,
  Users,
  Clock,
  Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import './ResourceHub.css';

const ResourceHub = () => {
  const [resources, setResources] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResource, setSelectedResource] = useState(null);

  const languages = [
    { code: 'all', name: 'All Languages', flag: '🌍' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
    { code: 'ta', name: 'Tamil', flag: '🇮🇳' },
    { code: 'te', name: 'Telugu', flag: '🇮🇳' },
    { code: 'bn', name: 'Bengali', flag: '🇮🇳' },
    { code: 'gu', name: 'Gujarati', flag: '🇮🇳' }
  ];

  const categories = [
    { id: 'all', name: 'All Resources', icon: BookOpen },
    { id: 'videos', name: 'Videos', icon: Video },
    { id: 'articles', name: 'Articles', icon: FileText },
    { id: 'audio', name: 'Audio Guides', icon: Headphones }
  ];

  // Fetch resources from backend
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const res = await axios.get('/api/resources');
        setResources(res.data.resources || []); // ✅ API returns { resources }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load resources');
      }
    };
    fetchResources();
  }, []);

  const filteredResources = resources.filter(resource => {
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    const matchesLanguage = selectedLanguage === 'all' || resource.language === selectedLanguage;
    const matchesSearch = searchQuery === '' || 
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (resource.tags && resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesLanguage && matchesSearch;
  });

  const handleResourceClick = (resource) => {
    setSelectedResource(resource);
    toast.success(`Opening ${resource.title}`);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video': return Video;
      case 'audio': return Headphones;
      case 'article': return FileText;
      default: return BookOpen;
    }
  };

  const getLanguageName = (code) => {
    const language = languages.find(lang => lang.code === code);
    return language ? language.name : 'Unknown';
  };

  const getLanguageFlag = (code) => {
    const language = languages.find(lang => lang.code === code);
    return language ? language.flag : '🌍';
  };

  return (
    <div className="resource-hub-container">
      <div className="resource-header">
        <h2>Resource Hub</h2>
        <p>Access mental health resources, videos, articles, and audio content in multiple languages</p>
      </div>

      {/* Search and Filters */}
      <div className="resource-filters">
        <div className="search-container">
          <Search className="search-icon" />
          <input
            type="text"
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <Filter className="filter-icon" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <Globe className="filter-icon" />
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="filter-select"
          >
            {languages.map(language => (
              <option key={language.code} value={language.code}>
                {language.flag} {language.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="resources-grid">
        <AnimatePresence>
          {filteredResources.map((resource) => {
            const TypeIcon = getTypeIcon(resource.type);
            return (
              <motion.div
                key={resource._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                whileHover={{ scale: 1.02 }}
                className="resource-card"
              >
                <div className="resource-thumbnail">
                  <span className="thumbnail-icon">{resource.thumbnail || '📄'}</span>
                  <div className="resource-type">
                    <TypeIcon className="w-4 h-4" />
                  </div>
                </div>

                <div className="resource-content">
                  <div className="resource-header">
                    <h3 className="resource-title">{resource.title}</h3>
                    <div className="resource-language">
                      {getLanguageFlag(resource.language)} {getLanguageName(resource.language)}
                    </div>
                  </div>

                  <p className="resource-description">
                    Related to: {resource.tags && resource.tags.map((tag, i) => <span key={i}>#{tag} </span>)}
                  </p>

                  <div className="resource-meta">
                    <div className="meta-item">
                      <Clock className="w-4 h-4" />
                      <span>{resource.duration}</span>
                    </div>
                    <div className="meta-item">
                      <Star className="w-4 h-4" />
                      <span>{resource.rating}</span>
                    </div>
                    <div className="meta-item">
                      <Users className="w-4 h-4" />
                      <span>{resource.views?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="resource-actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (resource.watch) {
                        window.open(resource.watch, "_blank"); // ✅ Redirect to YouTube
                      } else {
                        handleResourceClick(resource);
                      }
                    }}
                    className="action-button play"
                  >
                    <Play className="w-4 h-4" />
                    {resource.type === 'video' ? 'Watch' : resource.type === 'audio' ? 'Listen' : 'Read'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredResources.length === 0 && (
        <div className="no-resources">
          <BookOpen className="w-16 h-16" />
          <h3>No resources found</h3>
          <p>Try adjusting your search criteria or filters</p>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {selectedResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="resource-modal"
            onClick={() => setSelectedResource(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="resource-modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>{selectedResource.title}</h3>
                <button
                  onClick={() => setSelectedResource(null)}
                  className="close-button"
                >
                  ×
                </button>
              </div>
              <div className="modal-content">
                <p>{selectedResource.description}</p>
                <div className="modal-tags">
                  {selectedResource.tags && selectedResource.tags.map((tag, i) => (
                    <span key={i} className="modal-tag">#{tag}</span>
                  ))}
                </div>
              </div>
              <div className="modal-actions">
                <button
                  className="modal-button primary"
                  onClick={() => {
                    if (selectedResource.watch) {
                      window.open(selectedResource.watch, "_blank"); // ✅ Redirects to YouTube
                    }
                  }}
                >
                  <Play className="w-4 h-4" />
                  {selectedResource.type === 'video' ? 'Watch Now' : selectedResource.type === 'audio' ? 'Listen Now' : 'Read Now'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResourceHub;
