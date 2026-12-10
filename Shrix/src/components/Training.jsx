import { Link } from 'react-router-dom';

const Training = () => {
  const courses = [
    {
      id: 'javascript',
      name: 'JavaScript Fullstack',
      emoji: '⚡',
      color: '#f7df1e',
      desc: 'Build modern, dynamic web applications with React, Node.js, Express & MongoDB.',
      path: '/javascript-fullstack',
      sixWeeks: [
        'HTML5, CSS3 & ES6+ Fundamentals',
        'React.js Core Concepts & Hooks',
        'Node.js & REST API Basics',
        'MongoDB & Database Essentials',
        'Git & Deployment Basics',
        'Mini Full-Stack Project',
      ],
      sixMonths: [
        'Advanced React (Redux, Context API)',
        'Next.js & SSR Applications',
        'Node.js Microservices Architecture',
        'MongoDB Atlas & Aggregation',
        'Authentication (JWT, OAuth)',
        'WebSockets & Real-time Apps',
        'Docker & CI/CD Pipeline',
        'Industry-Level Capstone Project',
        'Job Placement Support',
      ],
    },
    {
      id: 'python',
      name: 'Python Development',
      emoji: '🐍',
      color: '#306998',
      desc: 'Master Python from fundamentals to AI, ML, and data science applications.',
      path: '/python-course',
      sixWeeks: [
        'Python Syntax & Data Structures',
        'OOP in Python',
        'File Handling & APIs',
        'Flask/Django Basics',
        'Data Analysis with Pandas & NumPy',
        'Mini Python Project',
      ],
      sixMonths: [
        'Advanced Django & REST Framework',
        'Machine Learning with Scikit-learn',
        'Deep Learning (TensorFlow/Keras)',
        'Data Visualization (Matplotlib, Seaborn)',
        'Web Scraping & Automation',
        'AI Chatbots & NLP',
        'Cloud Deployment (AWS/GCP)',
        'Capstone AI/ML Project',
        'Resume & Interview Prep',
      ],
    },
    {
      id: 'salesforce-admin',
      name: 'Salesforce Admin',
      emoji: '☁️',
      color: '#009EDB',
      desc: 'Become a certified Salesforce Administrator — manage, configure & automate the platform.',
      path: '/salesforce-training',
      sixWeeks: [
        'Salesforce Platform Basics',
        'Data Modeling & Object Relationships',
        'User Management & Security',
        'Reports & Dashboards',
        'Process Automation (Flows)',
        'Certification Prep (Admin 201)',
      ],
      sixMonths: [
        'Advanced Flow Builder & Automation',
        'AppExchange & Managed Packages',
        'Change Management & Deployment',
        'Service Cloud & Experience Cloud',
        'Salesforce CPQ Fundamentals',
        'Integration with External Systems',
        'Trailhead Superbadges',
        'Mock Certification Exams',
        'Job Placement Assistance',
      ],
    },
    {
      id: 'salesforce-developer',
      name: 'Salesforce Developer',
      emoji: '🛠️',
      color: '#00A1E0',
      desc: 'Build custom Salesforce apps with Apex, Lightning Web Components & integrations.',
      path: '/salesforce-training',
      sixWeeks: [
        'Apex Programming Language',
        'Triggers & Governor Limits',
        'SOQL & SOSL Queries',
        'Visualforce Pages Basics',
        'Lightning Web Components (LWC)',
        'Salesforce Testing (Unit Tests)',
      ],
      sixMonths: [
        'Advanced LWC & Aura Components',
        'REST/SOAP API Integrations',
        'Platform Events & Streaming',
        'Heroku & Salesforce Connect',
        'Marketing Cloud Developer',
        'DevOps Center & Source Control',
        'Complex Apex Design Patterns',
        'Real-world CRM Project',
        'Platform Developer I Cert Prep',
      ],
    },
    {
      id: 'cpp',
      name: 'C++ Programming',
      emoji: '⚙️',
      color: '#00599C',
      desc: 'Master C++ for systems programming, competitive coding & high-performance computing.',
      path: '/cpp-training',
      sixWeeks: [
        'C++ Syntax & OOP Concepts',
        'Pointers & Memory Management',
        'STL (Vectors, Maps, Sets)',
        'Data Structures in C++',
        'Competitive Programming Basics',
        'Mini Systems Project',
      ],
      sixMonths: [
        'Advanced OOP & Design Patterns',
        'Multithreading & Concurrency',
        'Graph Algorithms & Dynamic Programming',
        'Socket Programming & Networking',
        'Game Development with SFML',
        'Embedded Systems Basics',
        'Competitive Programming (Codeforces)',
        'Open Source Contribution',
        'Placement Preparation (FAANG)',
      ],
    },
    {
      id: 'digital-marketing',
      name: 'Digital Marketing',
      emoji: '📈',
      color: '#FF6B35',
      desc: 'Drive growth with data-driven digital marketing strategies, SEO, and paid ads.',
      path: '/marketing',
      sixWeeks: [
        'SEO Fundamentals & Keyword Research',
        'Google Ads & PPC Basics',
        'Social Media Marketing',
        'Email Marketing Campaigns',
        'Content Marketing Strategy',
        'Analytics with Google Analytics 4',
      ],
      sixMonths: [
        'Advanced SEO & Technical Audit',
        'Facebook & Instagram Ads Mastery',
        'YouTube SEO & Video Marketing',
        'Marketing Automation (HubSpot)',
        'E-Commerce Marketing (Shopify)',
        'Influencer & Affiliate Marketing',
        'LinkedIn B2B Marketing',
        'Conversion Rate Optimization',
        'Agency-Level Campaign Projects',
      ],
    },
    {
      id: 'uiux',
      name: 'UI/UX Design',
      emoji: '🎨',
      color: '#A855F7',
      desc: 'Design beautiful, user-centric interfaces with industry-standard tools and techniques.',
      path: '/uiux-design',
      sixWeeks: [
        'Design Principles & Typography',
        'Figma Fundamentals',
        'Wireframing & Prototyping',
        'Color Theory & Accessibility',
        'User Research Basics',
        'Mobile-First Design Project',
      ],
      sixMonths: [
        'Advanced Figma & Auto Layout',
        'Design Systems & Component Libraries',
        'User Testing & Usability Studies',
        'Motion & Micro-interactions',
        'Interaction Design (ProtoPie)',
        'Product Thinking & Strategy',
        'Portfolio of 5 Case Studies',
        'Freelancing & Client Communication',
        'Career Coaching & Placement',
      ],
    },
    {
      id: 'data-science',
      name: 'Data Science & AI',
      emoji: '🤖',
      color: '#10B981',
      desc: 'Transform data into insights with statistics, ML models, and AI-powered solutions.',
      path: '/python-course',
      sixWeeks: [
        'Statistics & Probability Basics',
        'Python for Data Science',
        'Exploratory Data Analysis & Cleaning',
        'Machine Learning Algorithms',
        'Data Visualization (Plotly)',
        'Kaggle Competition Project',
      ],
      sixMonths: [
        'Deep Learning & Neural Networks',
        'Computer Vision (OpenCV)',
        'NLP & Transformer Models',
        'Big Data with Spark & Hadoop',
        'MLOps & Model Deployment',
        'Power BI & Tableau Dashboards',
        'Time Series Forecasting',
        'End-to-End AI Product Build',
        'Industry Internship Integration',
      ],
    },
  ];

  return (
    <div className="training-page">
      {/* Hero */}
      <div className="training-hero">
        <div className="training-hero-content">
          <span className="training-hero-badge">🎓 Industry-Ready Training</span>
          <h1>
            Master In-Demand <span className="highlight">Tech Skills</span>
          </h1>
          <p>
            Choose from 6-Week intensive bootcamps or 6-Month professional programs
            designed by industry experts at ShRiX Technologies.
          </p>
          <div className="training-hero-stats">
            <div className="stat-pill">📚 8+ Courses</div>
            <div className="stat-pill">⏱️ 6 Weeks &amp; 6 Months</div>
            <div className="stat-pill">🏆 Industry Certificates</div>
            <div className="stat-pill">💼 Placement Support</div>
          </div>
          <Link to="/register" className="btn btn-primary" style={{ marginTop: '2rem' }}>
            Enroll Now 🚀
          </Link>
        </div>
      </div>

      {/* All Courses */}
      {courses.map((course, idx) => (
        <section
          key={course.id}
          className={`course-section ${idx % 2 === 1 ? 'course-section-alt' : ''}`}
        >
          <div className="course-section-header">
            <div className="course-section-icon" style={{ background: course.color }}>
              <span>{course.emoji}</span>
            </div>
            <div>
              <h2 className="course-section-title">{course.name}</h2>
              <p className="course-section-desc">{course.desc}</p>
            </div>
          </div>

          <div className="course-plans-grid">
            {/* 6 Weeks */}
            <div className="course-plan-card weeks6-card">
              <div className="plan-badge weeks6-badge">⚡ 6 Weeks</div>
              <h3 className="plan-title">Intensive Bootcamp</h3>
              <p className="plan-subtitle">Perfect for quick skill-up and summer training</p>
              <ul className="plan-features">
                {course.sixWeeks.map((item, i) => (
                  <li key={i}>
                    <span className="check-icon">✅</span> {item}
                  </li>
                ))}
              </ul>
              <Link to="/register" className="btn plan-btn weeks6-btn">
                Enroll in 6 Weeks →
              </Link>
            </div>

            {/* 6 Months */}
            <div className="course-plan-card months6-card">
              <div className="plan-badge months6-badge">⭐ 6 Months</div>
              <h3 className="plan-title">Professional Program</h3>
              <p className="plan-subtitle">Comprehensive training with real-world projects &amp; placement support</p>
              <ul className="plan-features">
                {course.sixMonths.map((item, i) => (
                  <li key={i}>
                    <span className="check-icon">💎</span> {item}
                  </li>
                ))}
              </ul>
              <Link to="/register" className="btn plan-btn months6-btn">
                Enroll in 6 Months 🚀
              </Link>
            </div>
          </div>
        </section>
      ))}

      {/* CTA Section */}
      <section className="training-cta-section">
        <div className="training-cta-inner">
          <h2>Ready to Transform Your Career?</h2>
          <p>
            Join thousands of students who have launched their tech careers with ShRiX
            Technologies. Limited seats available — enroll today!
          </p>
          <div className="cta-buttons">
            <Link to="/register" className="btn btn-primary">
              Apply Now 🚀
            </Link>
            <Link to="/contact" className="btn btn-secondary">
              Talk to an Advisor
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Training;
