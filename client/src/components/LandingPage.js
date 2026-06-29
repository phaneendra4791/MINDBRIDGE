import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './LandingPage.css';
import landingPageImage from './landing_page.png';
import logo from './logo.jpg';

const HomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeFaq, setActiveFaq] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);

  // Language translations
  const translations = {
    en: {
      // Navigation
      home: "Home",
      services: "Services",
      resources: "Resources",
      about: "About",
      contact: "Contact",
      login: "Login",
      signup: "Sign Up",
      language: "Language",
      
      // Hero section
      heroTitle: "Digital Psychological Intervention System for College Students",
      heroDescription: "AI-guided support, confidential counselling, and preventive mental health tools tailored for educational institutions",
      aiSupport: "AI First-Aid Support",
      bookCounsellor: "Book Counsellor",
      resourceHub: "Resource Hub",
      selfAssessment: "Self-Assessment",
      
      // Features
      featuresTitle: "Comprehensive Mental Health Support System",
      feature1Title: "AI-guided First-Aid Support",
      feature1Desc: "Interactive chat box offering coping strategies and professional referrals",
      feature2Title: "Expert Counsellors",
      feature2Desc: "Book sessions with licensed therapists specialized in mental health areas",
      feature3Title: "Resource Hub",
      feature3Desc: "Videos, relaxation audio, and mental wellness guides in multiple languages",
      feature4Title: "Self-Assessment",
      feature4Desc: "Confidential self-tests using standard psychological screening tools",
      
      // FAQ
      faqTitle: "Frequently Asked Questions",
      faq1Question: "How does the AI-guided support work?",
      faq1Answer: "Our AI system provides immediate emotional first-aid using evidence-based techniques and can connect you with professional counselors when needed.",
      faq2Question: "Are the counseling sessions confidential?",
      faq2Answer: "Yes, all sessions are completely confidential and adhere to professional privacy standards. Your data is secure and private.",
      faq3Question: "Is this service free for students?",
      faq3Answer: "Yes, MindBridge is completely free for all registered students of partner educational institutions.",
      faq4Question: "How do I book an appointment with a counselor?",
      faq4Answer: "You can book appointments through our platform by selecting your preferred time slot and counselor specialization.",
      
      // Footer
      footerDescription: "Providing compassionate mental health support anytime, anywhere.",
      quickLinks: "Quick Links",
      contactUs: "Contact Us",
      copyright: "© 2023 MindBridge. All rights reserved."
    },
    hi: {
      home: "होम",
      services: "सेवाएं",
      resources: "संसाधन",
      about: "हमारे बारे में",
      contact: "संपर्क करें",
      login: "लॉगिन",
      signup: "साइन अप",
      language: "भाषा",
      heroTitle: "कॉलेज छात्रों के लिए डिजिटल मनोवैज्ञानिक हस्तक्षेप प्रणाली",
      heroDescription: "एआई-नेतृत्व वाला समर्थन, गोपनीय परामर्श, और शैक्षणिक संस्थानों के लिए तैयार निवारक मानसिक स्वास्थ्य उपकरण",
      aiSupport: "एआई प्राथमिक चिकित्सा समर्थन",
      bookCounsellor: "काउंसलर बुक करें",
      resourceHub: "संसाधन केंद्र",
      selfAssessment: "स्व-मूल्यांकन",
      featuresTitle: "व्यापक मानसिक स्वास्थ्य समर्थन प्रणाली",
      feature1Title: "एआई-नेतृत्व वाला प्राथमिक चिकित्सा समर्थन",
      feature1Desc: "सहकारी रणनीतियों और पेशेवर रेफरल की पेशकश करने वाला इंटरएक्टिव चैट बॉक्स",
      feature2Title: "विशेषज्ञ काउंसलर",
      feature2Desc: "मानसिक स्वास्थ्य क्षेत्रों में विशेषज्ञता प्राप्त लाइसेंसधारी चिकित्सकों के साथ सत्र बुक करें",
      feature3Title: "संसाधन केंद्र",
      feature3Desc: "वीडियो, विश्राम ऑडियो, और कई भाषाओं में मानसिक स्वास्थ्य मार्गदर्शिकाएँ",
      feature4Title: "स्व-मूल्यांकन",
      feature4Desc: "मानक मनोवैज्ञानिक स्क्रीनिंग उपकरणों का उपयोग करके गोपनीय स्व-परीक्षण",
      faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
      faq1Question: "एआई-नेतृत्व वाला समर्थन कैसे काम करता है?",
      faq1Answer: "हमारी एआई प्रणाली साक्ष्य-आधारित तकनीकों का उपयोग करके तत्काल भावनात्मक प्राथमिक चिकित्सा प्रदान करती है और आवश्यकता पड़ने पर आपको पेशेवर काउंसलरों से जोड़ सकती है।",
      faq2Question: "क्या परामर्श सत्र गोपनीय हैं?",
      faq2Answer: "हां, सभी सत्र पूरी तरह से गोपनीय हैं और पेशेवर गोपनीयता मानकों का पालन करते हैं। आपका डेटा सुरक्षित और निजी है।",
      faq3Question: "क्या यह सेवा छात्रों के लिए मुफ्त है?",
      faq3Answer: "हां, माइंडब्रिज पार्टनर शैक्षणिक संस्थानों के सभी पंजीकृत छात्रों के लिए पूरी तरह से मुफ्त है।",
      faq4Question: "मैं एक काउंसलर के साथ अपॉइंटमेंट कैसे बुक करूं?",
      faq4Answer: "आप अपनी पसंदीदा समय स्लॉट और काउंसलर विशेषज्ञता का चयन करके हमारे प्लेटफॉर्म के माध्यम से अपॉइंटमेंट बुक कर सकते हैं।",
      footerDescription: "कभी भी, कहीं भी दयालु मानसिक स्वास्थ्य समर्थन प्रदान करना।",
      quickLinks: "त्वरित लिंक",
      contactUs: "हमसे संपर्क करें",
      copyright: "© 2023 माइंडब्रिज। सभी अधिकार सुरक्षित।"
    },
    ta: {
      home: "வீடு",
      services: "சேவைகள்",
      resources: "வளங்கள்",
      about: "எங்களைப் பற்றி",
      contact: "தொடர்பு கொள்ள",
      login: "உள்நுழைய",
      signup: "பதிவு செய்ய",
      language: "மொழி",
      heroTitle: "கல்லூரி மாணவர்களுக்கான டிஜிட்டல் உளவியல் தலையீட்டு அமைப்பு",
      heroDescription: "AI-வழிகாட்டிய ஆதரவு, இரகசிய ஆலோசனை, மற்றும் கல்வி நிறுவனங்களுக்காக தயாரிக்கப்பட்ட தடுப்பு மனோ சுகாதார கருவிகள்",
      aiSupport: "AI முதல் உதவி ஆதரவு",
      bookCounsellor: "ஆலோசகர் புத்தகம்",
      resourceHub: "வள மையம்",
      selfAssessment: "சுய மதிப்பீடு",
      featuresTitle: "விரிவான மனோ சுகாதார ஆதரவு அமைப்பு",
      feature1Title: "AI-வழிகாட்டிய முதல் உதவி ஆதரவு",
      feature1Desc: "சமாளிக்கும் உத்திகள் மற்றும் தொழில்முறை பரிந்துரைகளை வழங்கும் இண்டராக்டிவ் சாட் பாக்ஸ்",
      feature2Title: "நிபுணர் ஆலோசகர்கள்",
      feature2Desc: "மனோ சுகாதார பகுதிகளில் நிபுணத்துவம் பெற்ற உரிமம் பெற்ற சிகிச்சை நிபுணர்களுடன் அமர்வுகளை புத்தகம் செய்யவும்",
      feature3Title: "வள மையம்",
      feature3Desc: "வீடியோக்கள், ஓய்வு ஆடியோ, மற்றும் பல மொழிகளில் மனோ சுகாதார வழிகாட்டிகள்",
      feature4Title: "சுய மதிப்பீடு",
      feature4Desc: "தரமான உளவியல் திரைக்காட்சி கருவிகள் பயன்படுத்தி இரகசிய சுய-சோதனைகள்",
      faqTitle: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
      faq1Question: "AI-வழிகாட்டிய ஆதரவு எவ்வாறு செயல்படுகிறது?",
      faq1Answer: "எங்கள் AI அமைப்பு ஆதார-அடிப்படையிலான நுட்பங்களைப் பயன்படுத்தி உடனடி உணர்ச்சி முதல் உதவியை வழங்குகிறது மற்றும் தேவைப்படும் போது உங்களை தொழில்முறை ஆலோசகர்களுடன் இணைக்கும்.",
      faq2Question: "ஆலோசனை அமர்வுகள் இரகசியமானதா?",
      faq2Answer: "ஆம், அனைத்து அமர்வுகளும் முற்றிலும் இரகசியமானவை மற்றும் தொழில்முறை தனியுரிமை தரங்களைப் பின்பற்றுகின்றன. உங்கள் தரவு பாதுகாப்பானது மற்றும் தனிப்பட்டது.",
      faq3Question: "இந்த சேவ வி஦్யார்஥ுலகு உசிதமா?",
      faq3Answer: "ஆம், மைண்ட்பிரிட்ஜ் கூட்டு கல்வி நிறுவனங்களின் அனைத்து பதிவுசெய்யப்பட்ட மாணவர்களுக்கும் முற்றிலும் உசிதம்.",
      faq4Question: "ஆலோசகருடன் பதவி எவ்வாறு புத்தகம் செய்வது?",
      faq4Answer: "உங்கள் விருப்பப்படியான நேர இடைவெளி மற்றும் ஆலோசகர் நிபுணத்துவத்தைத் தேர்ந்தெடுப்பதன் மூலம் எங்கள் தளத்தின் மூலம் பதவிகளை புத்தகம் செய்யலாம்.",
      footerDescription: "எப்போதும், எங்கேயும் அன்பான மனோ சுகாதார ஆதரவை வழங்குதல்.",
      quickLinks: "விரைவு இணைப்புகள்",
      contactUs: "எங்களை தொடர்பு கொள்ள",
      copyright: "© 2023 மைண்ட்பிரிட்ஜ். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை."
    },
    te: {
      home: "హోమ్",
      services: "సేవలు",
      resources: "వనరులు",
      about: "మా గురించి",
      contact: "సంప్రదించండి",
      login: "లాగిన్",
      signup: "సైన్ అప్",
      language: "భాష",
      heroTitle: "కళాశాల విద్యార్థుల కోసం డిజిటల్ సైకాలజికల్ ఇంటర్వెన్షన్ సిస్టమ్",
      heroDescription: "AI-నేతృత్వంలోని మద్దతు, గోప్యమైన కౌన్సెలింగ్, మరియు విద్యా సంస్థల కోసం అనుకూలంగా రూపొందించిన నివారణ మానసిక ఆరోగ్య సాధనాలు",
      aiSupport: "AI ఫస్ట్-ఎయిడ్ మద్దతు",
      bookCounsellor: "కౌన్సెలర్ బుక్ చేయండి",
      resourceHub: "రిసోర్స్ హబ్",
      selfAssessment: "స్వీయ-మూల్యాంకనం",
      featuresTitle: "సమగ్ర మానసిక ఆరోగ్య మద్దతు వ్యవస్థ",
      feature1Title: "AI-నేతృత్వంలోని ఫస్ట్-ఎయిడ్ మద్దతు",
      feature1Desc: "కోపింగ్ వ్యూహాలు మరియు ప్రొఫెషనల్ రెఫరల్స్ అందించే ఇంటరాక్టివ్ చాట్ బాక్స్",
      feature2Title: "నిపుణ కౌన్సెలర్లు",
      feature2Desc: "మానసిక ఆరోగ్య రంగాలలో నైపుణ్యం కలిగిన లైసెన్స్డ్ థెరపిస్టులతో సెషన్లను బుక్ చేయండి",
      feature3Title: "రిసోర్స్ హబ్",
      feature3Desc: "వీడియోలు, రిలాక్సేషన్ ఆడియో, మరియు బహుళ భాషలలో మానసిక ఆరోగ్య గైడ్లు",
      feature4Title: "స్వీయ-మూల్యాంకనం",
      feature4Desc: "ప్రామాణిక సైకాలజికల్ స్క్రీనింగ్ టూల్స్ ఉపయోగించి గోప్యమైన స్వీయ-టెస్ట్లు",
      faqTitle: "తరచుగా అడిగే ప్రశ్నలు",
      faq1Question: "AI-నేతృత్వంలోని మద్దతు ఎలా పని చేస్తుంది?",
      faq1Answer: "మా AI సిస్టమ్ సాక్ష్య-ఆధారిత పద్ధతులను ఉపయోగించి తక్షణ భావోద్వేగ మొదటి సహాయాన్ని అందిస్తుంది మరియు అవసరమైనప్పుడు మిమ్మల్ని ప్రొఫెషనల్ కౌన్సెలర్లతో కనెక్ట్ చేయగలదు.",
      faq2Question: "కౌన్సెలింగ్ సెషన్లు గోప్యమైనవా?",
      faq2Answer: "అవును, అన్ని సెషన్లు పూర్తిగా గోప్యమైనవి మరియు ప్రొఫెషనల్ గోప్యతా ప్రమాణాలను పాటిస్తాయి. మీ డేటా సురక్షితమైనది మరియు ప్రైవేట్.",
      faq3Question: "ఈ సేవ విద్యార్థులకు ఉచితమా?",
      faq3Answer: "అవును, మైండ్బ్రిడ్జ్ పార్టనర్ ఎడ్యుకేషనల్ ఇన్స్టిట్యూషన్లలో నమోదు చేసుకున్న అన్ని విద్యార్థులకు పూర్తిగా ఉచితం.",
      faq4Question: "కౌన్సెలర్తో అపాయింట్మెంట్ ఎలా బుక్ చేయాలి?",
      faq4Answer: "మీరు మీ ప్రాధాన్యత టైమ్ స్లాట్ మరియు కౌన్సెలర్ స్పెషలైజేషన్ ఎంచుకోవడం ద్వారా మా ప్లాట్ఫార్మ్ ద్వారా అపాయింట్మెంట్లను బుక్ చేయవచ్చు.",
      footerDescription: "ఎప్పుడు, ఎక్కడైనా దయగల మానసిక ఆరోగ్య మద్దతు అందించడం.",
      quickLinks: "త్వరిత లింకులు",
      contactUs: "మమ్మల్ని సంప్రదించండి",
      copyright: "© 2023 మైండ్బ్రిడ్జ్. అన్ని హక్కులు రక్షించబడినవి."
    },
    bn: {
      home: "হোম",
      services: "সেবা",
      resources: "সম্পদ",
      about: "আমাদের সম্পর্কে",
      contact: "যোগাযোগ",
      login: "লগইন",
      signup: "সাইন আপ",
      language: "ভাষা",
      heroTitle: "কলেজ ছাত্রদের জন্য ডিজিটাল সাইকোলজিকাল ইন্টারভেনশন সিস্টেম",
      heroDescription: "AI-নির্দেশিত সহায়তা, গোপন কাউন্সেলিং, এবং শিক্ষাগত প্রতিষ্ঠানের জন্য tailored প্রতিরোধমূলক মানসিক স্বাস্থ্য সরঞ্জাম",
      aiSupport: "AI ফার্স্ট-এইড সহায়তা",
      bookCounsellor: "কাউন্সেলর বুক করুন",
      resourceHub: "রিসোর্স হাব",
      selfAssessment: "স্ব-মূল্যায়ন",
      featuresTitle: "সম্পূর্ণ মানসিক স্বাস্থ্য সহায়তা সিস্টেম",
      feature1Title: "AI-নির্দেশিত ফার্স্ট-এইড সহায়তা",
      feature1Desc: "কোপিং কৌশল এবং পেশাদার রেফারেল অফার করে ইন্টারেক্টিভ চ্যাট বক্স",
      feature2Title: "বিশেষজ্ঞ কাউন্সেলর",
      feature2Desc: "মানসিক স্বাস্থ্য ক্ষেত্রে বিশেষজ্ঞ লাইসেন্সপ্রাপ্ত থেরাপিস্টদের সাথে সেশন বুক করুন",
      feature3Title: "রিসোর্স হাব",
      feature3Desc: "ভিডিও, রিলাক্সেশন অডিও, এবং একাধিক ভাষায় মানসিক স্বাস্থ্য গাইড",
      feature4Title: "স্ব-মূল্যায়ন",
      feature4Desc: "মানক সাইকোলজিকাল স্ক্রীনিং টুলস ব্যবহার করে গোপন স্ব-পরীক্ষা",
      faqTitle: "প্রায়শই জিজ্ঞাসিত প্রশ্ন",
      faq1Question: "AI-নির্দেশিত সহায়তা কিভাবে কাজ করে?",
      faq1Answer: "আমাদের AI সিস্টেম প্রমাণ-ভিত্তিক কৌশল ব্যবহার করে তাৎক্ষণিক মানসিক প্রথম সাহায্য প্রদান করে এবং প্রয়োজন হলে আপনাকে পেশাদার কাউন্সেলরদের সাথে সংযোগ করতে পারে।",
      faq2Question: "কাউন্সেলিং সেশন গোপনীয়?",
      faq2Answer: "হ্যাঁ, সমস্ত সেশন সম্পূর্ণরূপে গোপনীয় এবং পেশাদার গোপনীয়তা মান মেনে চলে। আপনার ডেটা সুরক্ষিত এবং ব্যক্তিগত।",
      faq3Question: "এই সেবা ছাত্রদের জন্য বিনামূল্যে?",
      faq3Answer: "হ্যাঁ, মাইন্ডব্রিজ পার্টনার শিক্ষাগত প্রতিষ্ঠানের সমস্ত নিবন্ধিত ছাত্রদের জন্য সম্পূর্ণ বিনামূল্যে।",
      faq4Question: "কাউন্সেলরের সাথে অ্যাপয়েন্টমেন্ট কিভাবে বুক করব?",
      faq4Answer: "আপনি আপনার পছন্দের সময়স্লট এবং কাউন্সেলর বিশেষীকরণ নির্বাচন করে আমাদের প্ল্যাটফর্মের মাধ্যমে অ্যাপয়েন্টমেন্ট বুক করতে পারেন।",
      footerDescription: "যেকোনো সময়, anywhere সহানুভূতিশীল মানসিক স্বাস্থ্য সহায়তা প্রদান।",
      quickLinks: "দ্রুত লিংক",
      contactUs: "যোগাযোগ করুন",
      copyright: "© 2023 মাইন্ডব্রিজ। সর্বস্বত্ব সংরক্ষিত।"
    }
  };

  const t = translations[currentLanguage];

  // FAQ data
  const faqs = [
    {
      id: 1,
      question: t.faq1Question,
      answer: t.faq1Answer
    },
    {
      id: 2,
      question: t.faq2Question,
      answer: t.faq2Answer
    },
    {
      id: 3,
      question: t.faq3Question,
      answer: t.faq3Answer
    },
    {
      id: 4,
      question: t.faq4Question,
      answer: t.faq4Answer
    }
  ];

  // Features data with all custom images
  const features = [
    {
      id: 1,
      title: t.feature1Title,
      description: t.feature1Desc,
      icon: "https://cdn.vectorstock.com/i/1000v/61/00/chat-bot-icon-with-artificial-intelligence-vector-47786100.jpg",
      isImage: true
    },
    {
      id: 2,
      title: t.feature2Title,
      description: t.feature2Desc,
      icon: "https://innerspacetherapy.in/wp-content/uploads/2023/04/Untitled-design-64.png",
      isImage: true
    },
    {
      id: 3,
      title: t.feature3Title,
      description: t.feature3Desc,
      icon: "https://img.freepik.com/premium-vector/girl-young-woman-sitting-cross-legged-meditating-listening-music-headphones_463755-179.jpg",
      isImage: true
    },
    {
      id: 4,
      title: t.feature4Title,
      description: t.feature4Desc,
      icon: "https://static.vecteezy.com/system/resources/previews/028/273/874/original/psychological-test-flat-style-design-illustration-stock-illustration-vector.jpg",
      isImage: true
    }
  ];

  const toggleFaq = (id) => {
    setActiveFaq(activeFaq === id ? null : id);
  };

  const handleLanguageChange = (lang) => {
    setCurrentLanguage(lang);
    setIsLanguageOpen(false);
  };

  useEffect(() => {
    const handleClick = (e) => {
      // Close dropdown when clicking outside of any button with class 'language-btn' or the dropdown
      const target = e.target;
      if (!(target.closest && (target.closest('.language-btn') || target.closest('.language-dropdown')))) {
        setIsLanguageOpen(false);
      }
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  const location = useLocation();
  const isHomeActive = location.pathname === '/';

  return (
    <div className="homepage">
      {/* Header */}
      <header className="header">
        <div className="header-container">
          <div className="logo">
            <div className="logo-image"><img src={logo} alt="MindBridge logo" /></div>
            <span>MindBridge</span>
          </div>
          <nav className="nav">
            <ul>
              <li><Link to="/" className={isHomeActive ? 'active' : ''}>{t.home}</Link></li>
              <li><a href="#about">{t.about}</a></li>
              <li><Link to="/contact">{t.contact}</Link></li>
            </ul>
          </nav>
          <div className="auth-buttons">
            <div style={{position: 'relative'}}>
              <button className="language-btn" onClick={(e) => { e.stopPropagation(); setIsLanguageOpen(!isLanguageOpen); }}>{t.language} ▼</button>
              {isLanguageOpen && (
                <div className="language-dropdown" onClick={(e) => e.stopPropagation()}>
                  <div className="language-option" onClick={() => handleLanguageChange('en')}>English</div>
                  <div className="language-option" onClick={() => handleLanguageChange('hi')}>हिन्दी (Hindi)</div>
                  <div className="language-option" onClick={() => handleLanguageChange('ta')}>தமிழ் (Tamil)</div>
                  <div className="language-option" onClick={() => handleLanguageChange('te')}>తెలుగు (Telugu)</div>
                  <div className="language-option" onClick={() => handleLanguageChange('bn')}>বাংলা (Bengali)</div>
                </div>
              )}
            </div>
            <Link to="/login" className="login-btn">{t.login}</Link>
            <Link to="/signup" className="signup-btn">{t.signup}</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1>{t.heroTitle}</h1>
            <p>{t.heroDescription}</p>
            <div className="button-container">
              <div className="button-row">
                <button className="cta-button primary">{t.aiSupport}</button>
                <button className="cta-button secondary">{t.bookCounsellor}</button>
              </div>
              <div className="button-row">
                <button className="cta-button tertiary">{t.resourceHub}</button>
                <button className="cta-button quaternary">{t.selfAssessment}</button>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-element">
              <img src={landingPageImage} alt="Mental Health Awareness" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="section-container">
          <h2>{t.featuresTitle}</h2>
          <div className="features-grid">
            {features.map(feature => (
              <div key={feature.id} className="feature-card">
                <div className="feature-icon">
                  <img 
                    src={feature.icon} 
                    alt={feature.title} 
                    style={{
                      width: feature.id === 2 ? "120px" : "80px",
                      height: feature.id === 2 ? "120px" : "80px"
                    }}
                  />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <div className="section-container">
          <h2>{t.faqTitle}</h2>
          <div className="faq-container">
            {faqs.map(faq => (
              <div key={faq.id} className="faq-item">
                <div 
                  className={`faq-question ${activeFaq === faq.id ? 'active' : ''}`}
                  onClick={() => toggleFaq(faq.id)}
                >
                  <span>{faq.question}</span>
                  <span className="faq-icon">▼</span>
                </div>
                <div className={`faq-answer ${activeFaq === faq.id ? 'active' : ''}`}>
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="section-container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>MindBridge</h3>
              <p>{t.footerDescription}</p>
              <div className="social-icons">
                <a href="#" aria-label="Facebook" title="Facebook" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.675 0h-21.35C.595 0 0 .595 0 1.325v21.351C0 23.405.595 24 1.325 24h11.494V14.706H9.691v-3.62h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.716-1.795 1.765v2.315h3.587l-.467 3.62h-3.12V24h6.116C23.405 24 24 23.405 24 22.676V1.325C24 .595 23.405 0 22.675 0z"/>
                  </svg>
                </a>
                <a href="#" aria-label="Twitter" title="Twitter" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.643 4.937a9.655 9.655 0 0 1-2.828.797 4.932 4.932 0 0 0 2.165-2.724 9.864 9.864 0 0 1-3.127 1.195 4.918 4.918 0 0 0-8.384 4.482A13.957 13.957 0 0 1 1.671 3.149a4.917 4.917 0 0 0 1.523 6.56 4.897 4.897 0 0 1-2.229-.616v.062a4.918 4.918 0 0 0 3.946 4.818 4.902 4.902 0 0 1-2.224.084 4.92 4.92 0 0 0 4.59 3.417A9.867 9.867 0 0 1 0 19.54a13.94 13.94 0 0 0 7.548 2.212c9.058 0 14.01-7.507 14.01-14.01 0-.213-.005-.426-.015-.637a10.012 10.012 0 0 0 2.1-2.168z"/>
                  </svg>
                </a>
                <a href="#" aria-label="Instagram" title="Instagram" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.35 3.608 1.325.975.975 1.263 2.242 1.325 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.35 2.633-1.325 3.608-.975.975-2.242 1.263-3.608 1.325-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.35-3.608-1.325-.975-.975-1.263-2.242-1.325-3.608C2.175 15.584 2.163 15.204 2.163 12s.012-3.584.07-4.85c.062-1.366.35-2.633 1.325-3.608.975-.975 2.242-1.263 3.608-1.325C8.416 2.175 8.796 2.163 12 2.163zm0 1.838c-3.16 0-3.532.012-4.777.069-1.027.047-1.584.218-1.953.365-.492.191-.843.418-1.214.789-.371.371-.598.722-.789 1.214-.147.369-.318.926-.365 1.953-.057 1.245-.069 1.617-.069 4.777s.012 3.532.069 4.777c.047 1.027.218 1.584.365 1.953.191.492.418.843.789 1.214.371.371.722.598 1.214.789.369.147.926.318 1.953.365 1.245.057 1.617.069 4.777.069s3.532-.012 4.777-.069c1.027-.047 1.584-.218 1.953-.365.492-.191.843-.418 1.214-.789.371-.371.598-.722.789-1.214.147-.369.318-.926.365-1.953.057-1.245.069-1.617.069-4.777s-.012-3.532-.069-4.777c-.047-1.027-.218-1.584-.365-1.953-.191-.492-.418-.843-.789-1.214-.371-.371-.722-.598-1.214-.789-.369-.147-.926-.318-1.953-.365-1.245-.057-1.617-.069-4.777-.069zm0 3.891a4.108 4.108 0 1 1 0 8.217 4.108 4.108 0 0 1 0-8.217zm0 1.838a2.27 2.27 0 1 0 0 4.54 2.27 2.27 0 0 0 0-4.54zm5.223-3.299a.96.96 0 1 1 0 1.92.96.96 0 0 1 0-1.92z"/>
                  </svg>
                </a>
                <a href="#" aria-label="LinkedIn" title="LinkedIn" target="_blank" rel="noopener noreferrer">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.329-.027-3.039-1.852-3.039-1.853 0-2.136 1.447-2.136 2.943v5.665H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.852 3.369-1.852 3.603 0 4.267 2.371 4.267 5.455v6.288zM5.337 7.433a2.063 2.063 0 1 1 0-4.126 2.063 2.063 0 0 1 0 4.126zM6.995 20.452H3.677V9h3.318v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.226.792 24 1.771 24h20.451C23.2 24 24 23.226 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
                  </svg>
                </a>
              </div>
            </div>
            <div className="footer-section">
              <h4>{t.quickLinks}</h4>
              <ul>
                <li><a href="#">{t.home}</a></li>
                <li><a href="#">{t.about}</a></li>
                <li><a href="#">{t.contact}</a></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>{t.contactUs}</h4>
              <p><i className="fas fa-map-marker-alt"></i> 123 Wellness St, Mind City</p>
              <p><i className="fas fa-phone"></i> +1 (800) 123-HELP</p>
              <p><i className="fas fa-envelope"></i> support@mindbridge.com</p>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>{t.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;