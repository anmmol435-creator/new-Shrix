
const TechStack = () => {
  const cloudIcons = {
    aws: (
      <svg viewBox="0 0 72 72" role="img" aria-label="AWS logo">
        <path
          d="M18.4 45.3c8.8 5.1 20.4 6.6 31.4 1.9 1.7-.7 3.3 1.7 1.7 2.8-9.8 7.2-24.7 7.8-35.7.6-1.6-1.1.8-6.2 2.6-5.3Z"
          fill="#232f3e"
        />
        <path
          d="M53.8 43.4c-1.2-1.5-7.8-.7-10.8-.4-.9.1-1-1.1-.2-1.7 5.3-3.7 14-2.6 15-1.4 1.1 1.3-.3 10-5.2 14.1-.7.6-1.6.3-1.2-.5 1.4-2.8 3.6-8.7 2.4-10.1Z"
          fill="#ff9900"
        />
        <text x="11" y="39" fill="#004aad" fontFamily="Arial, sans-serif" fontSize="22" fontWeight="800">
          AWS
        </text>
      </svg>
    ),
    vpc: (
      <svg viewBox="0 0 72 72" role="img" aria-label="VPC logo">
        <rect x="15" y="14" width="42" height="44" rx="8" fill="#ff9900" opacity="0.16" />
        <path d="M21 24h30v25H21z" fill="none" stroke="#ff9900" strokeWidth="4" />
        <circle cx="26" cy="29" r="4" fill="#004aad" />
        <circle cx="46" cy="29" r="4" fill="#004aad" />
        <circle cx="36" cy="44" r="4" fill="#004aad" />
        <path d="M29.7 31.1 34 40m8.3-8.9L38 40" stroke="#004aad" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 18h36" stroke="#232f3e" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
    ec2: (
      <svg viewBox="0 0 72 72" role="img" aria-label="EC2 logo">
        <path d="M36 10 56 21.6v22.8L36 56 16 44.4V21.6L36 10Z" fill="#ff9900" opacity="0.18" />
        <path d="M36 14 52 23.2 36 32.5 20 23.2 36 14Z" fill="#ff9900" />
        <path d="M20 27.6 34 35.7v16.5L20 44.1V27.6Z" fill="#004aad" />
        <path d="M52 27.6 38 35.7v16.5l14-8.1V27.6Z" fill="#007bff" />
        <path d="M27 42h8m-8-6h8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
    drf: (
      <svg viewBox="0 0 72 72" role="img" aria-label="Django REST framework logo">
        <rect x="10" y="14" width="52" height="44" rx="10" fill="#a30000" />
        <path d="M18 45h36" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.32" />
        <text x="15" y="39" fill="#ffffff" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="800">
          DRF
        </text>
      </svg>
    )
  };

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
        { name: "DRF", customIcon: "drf" },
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
        { name: "AWS", customIcon: "aws" },
        { name: "GCP", icon: "googlecloud" },
        { name: "Azure", icon: "azure" },
        { name: "VPC", customIcon: "vpc" },
        { name: "EC2", customIcon: "ec2" }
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
                    {tool.customIcon ? (
                      <div className="tech-icon tech-svg-icon">
                        {cloudIcons[tool.customIcon]}
                      </div>
                    ) : (
                      <>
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
                      </>
                    )}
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
