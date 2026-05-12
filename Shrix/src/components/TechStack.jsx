import React from 'react';

const TechStack = () => {
  const techCategories = [
    {
      title: "Frontend Development",
      tools: [
        { name: "HTML", icon: "html5" },
        { name: "CSS", icon: "css3" },
        { name: "Javascript", icon: "javascript" },
        { name: "React JS", icon: "react" },
        { name: "Bulma", icon: "bulma" },
        { name: "Next.js", icon: "nextjs" }
      ]
    },
    {
      title: "Mobile Development",
      tools: [
        { name: "Android Studio", icon: "android" },
        { name: "Swift", icon: "swift" },
        { name: "Kotlin", icon: "kotlin" },
        { name: "React Native", icon: "react" },
        { name: "Flutter", icon: "flutter" }
      ]
    },
    {
      title: "Backend Development",
      tools: [
        { name: "Node.js", icon: "nodejs" },
        { name: "Express.js", icon: "express" },
        { name: "Django", icon: "django" },
        { name: "DRF", icon: "django" },
        { name: "PHP", icon: "php" },
        { name: "Laravel", icon: "laravel" }
      ]
    },
    {
      title: "Databases",
      tools: [
        { name: "MySQL", icon: "mysql" },
        { name: "Mongo DB", icon: "mongodb" },
        { name: "Redis", icon: "redis" },
        { name: "Oracle", icon: "oracle" },
        { name: "PostgreSQL", icon: "postgresql" }
      ]
    },
    {
      title: "Cloud Computing",
      tools: [
        { name: "AWS", icon: "amazonwebservices" },
        { name: "GCP", icon: "googlecloud" },
        { name: "Azure", icon: "azure" },
        { name: "VPC", icon: "amazonwebservices" },
        { name: "EC2", icon: "amazonwebservices" }
      ]
    },
    {
      title: "Data Science & AI",
      tools: [
        { name: "Python", icon: "python" },
        { name: "Numpy", icon: "numpy" },
        { name: "TensorFlow", icon: "tensorflow" },
        { name: "Scikit-Learn", icon: "python" },
        { name: "Keras", icon: "python" },
        { name: "OpenCV", icon: "opencv" }
      ]
    }
  ];

  return (
    <section className="tech-stack-section">
      <div className="tech-stack-header">
        <h2 className="section-title">Tech And Tools We Use</h2>
        <p className="section-subtitle">Robust Technologies Behind Every Product We Design and Deliver</p>
        <p className="highlight-text">We Use Top Technologies to Build Your Dream Products</p>
      </div>

      <div className="tech-categories-grid">
        {techCategories.map((category, index) => (
          <div key={index} className="tech-category-card">
            <h3>{category.title}</h3>
            <div className="tech-tools-grid">
              {category.tools.map((tool, tIndex) => (
                <div key={tIndex} className="tech-tool-item">
                  <div className="tech-icon-wrapper">
                    <img 
                      src={`https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${tool.icon}/${tool.icon}-original.svg`} 
                      alt={tool.name} 
                      className="tech-icon"
                      onError={(e) => {
                        // Fallback to second common naming convention if first fails
                        if (!e.target.src.includes('-plain.svg')) {
                          e.target.src = e.target.src.replace('-original.svg', '-plain.svg');
                        } else {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }
                      }}
                    />
                    <div className="tech-icon-placeholder" style={{ display: 'none' }}>
                      {tool.name[0]}
                    </div>
                  </div>
                  <span>{tool.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TechStack;
