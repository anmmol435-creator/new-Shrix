import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const DEFAULT_METADATA = {
  '/': {
    title: 'ShRiX Technologies | Software Development & Industrial Training in Kharar, Chandigarh',
    description: 'Premier IT solutions & certified industrial training institute in Kharar, Chandigarh. 6-week & 6-month industrial training in Python, Fullstack MERN, Salesforce CRM, and C++.'
  },
  '/about': {
    title: 'About Us | ShRiX Technologies - Mission, Vision & Team',
    description: 'Learn about ShRiX Technologies, our vision to bridge technology and business, and our experienced engineering team based in Kharar, Chandigarh.'
  },
  '/contact': {
    title: 'Contact Us | ShRiX Technologies - Kharar, Chandigarh Office',
    description: 'Get in touch with ShRiX Technologies at Amayra Emporio, Kharar, Chandigarh. Call +91 9041997720 or send an inquiry for services and training.'
  },
  '/training': {
    title: 'Industrial Training & Internships in Kharar, Chandigarh | ShRiX Technologies',
    description: 'Enroll in 6-week & 6-month certified industrial training programs in Python, React, Node.js, C++, and Salesforce with 100% practical project work.'
  },
  '/internship': {
    title: 'Internship Programs in Kharar, Mohali & Chandigarh | ShRiX Technologies',
    description: 'Join real-world industrial internship programs at ShRiX Technologies. Gain hands-on software development experience with industry mentors.'
  },
  '/python-course': {
    title: 'Python Training & Internship in Kharar, Chandigarh | ShRiX Technologies',
    description: 'Master Python programming from basics to advanced, including Django, Flask, Data Science, and Machine Learning with live capstone projects.'
  },
  '/javascript-fullstack': {
    title: 'Fullstack Web Development Course (MERN) | ShRiX Technologies',
    description: 'Become a fullstack developer with MongoDB, Express.js, React.js, and Node.js. Comprehensive 6-month job-oriented training in Kharar.'
  },
  '/cpp-training': {
    title: 'C++ Programming & Data Structures Course | ShRiX Technologies',
    description: 'Master modern C++, Object-Oriented Programming, and Data Structures & Algorithms for competitive programming and tech interviews.'
  },
  '/salesforce-training': {
    title: 'Salesforce CRM Training & Certification | ShRiX Technologies',
    description: 'Industry-standard Salesforce Administrator and Developer training with real CRM implementations, Apex, and Lightning Web Components.'
  },
  '/services': {
    title: 'Custom Software Development Services | ShRiX Technologies',
    description: 'End-to-end custom software, mobile app, and enterprise web application development tailored to accelerate business growth.'
  },
  '/crm': {
    title: 'CRM Solutions & Implementation | ShRiX Technologies',
    description: 'Custom CRM software implementation, workflow automation, and customer management solutions built for modern businesses.'
  },
  '/marketing': {
    title: 'Digital Marketing & SEO Services | ShRiX Technologies',
    description: 'Dominate organic search and digital channels with data-driven SEO, Google Ads, social media marketing, and brand growth strategies.'
  },
  '/consulting': {
    title: 'IT Consulting & Technology Advisory | ShRiX Technologies',
    description: 'Expert technology consulting, system architecture design, and digital transformation advisory for growing businesses.'
  },
  '/uiux-design': {
    title: 'UI/UX Design & Prototyping Services | ShRiX Technologies',
    description: 'User-centric wireframing, modern interface design, interactive prototypes, and design systems that convert visitors into customers.'
  },
  '/register': {
    title: 'Enroll Now - Training & Internship Registration | ShRiX Technologies',
    description: 'Register online for 6-week & 6-month industrial training and software internship programs at ShRiX Technologies, Kharar.'
  },
  '/enroll-now': {
    title: 'Enroll Now - Training & Internship Registration | ShRiX Technologies',
    description: 'Register online for 6-week & 6-month industrial training and software internship programs at ShRiX Technologies, Kharar.'
  }
};

const RouteSEO = () => {
  const location = useLocation();

  useEffect(() => {
    const meta = DEFAULT_METADATA[location.pathname] || {
      title: 'ShRiX Technologies | Software Development & Training',
      description: 'ShRiX Technologies - Delivering cutting-edge IT services and hands-on industrial training in Kharar, Chandigarh.'
    };

    // Update document title
    document.title = meta.title;

    // Update meta description
    let descTag = document.querySelector('meta[name="description"]');
    if (!descTag) {
      descTag = document.createElement('meta');
      descTag.setAttribute('name', 'description');
      document.head.appendChild(descTag);
    }
    descTag.setAttribute('content', meta.description);

    // Update OpenGraph title & description
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);

    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', `https://shrixtechnologies.com${location.pathname}`);

    // Update canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `https://shrixtechnologies.com${location.pathname}`);
    }
  }, [location.pathname]);

  return null;
};

export default RouteSEO;
