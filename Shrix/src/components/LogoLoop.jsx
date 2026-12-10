
const LogoLoop = () => {
  const logos = [
    { name: "React", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg", website: "https://react.dev/" },
    { name: "Node.js", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg", website: "https://nodejs.org/" },
    { name: "MongoDB", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg", website: "https://www.mongodb.com/" },
    { name: "Python", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg", website: "https://www.python.org/" },
    { name: "JavaScript", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg", website: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
    { name: "HTML5", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg", website: "https://html.spec.whatwg.org/" },
    { name: "CSS3", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg", website: "https://www.w3.org/Style/CSS/" },
    { name: "Next.js", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg", website: "https://nextjs.org/" },
    { name: "Django", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg", website: "https://www.djangoproject.com/" },
    { name: "MySQL", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg", website: "https://www.mysql.com/" },
    { name: "AWS", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg", website: "https://aws.amazon.com/" },
    { name: "Salesforce", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/salesforce/salesforce-original.svg", website: "https://www.salesforce.com/" },
    { name: "Android", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/android/android-original.svg", website: "https://www.android.com/" },
    { name: "Swift", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swift/swift-original.svg", website: "https://www.swift.org/" },
    { name: "Kotlin", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kotlin/kotlin-original.svg", website: "https://kotlinlang.org/" },
    { name: "Flutter", url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg", website: "https://flutter.dev/" }
  ];

  const renderLogoButton = (logo, key) => (
    <a
      key={key}
      className="logo-item"
      href={logo.website}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${logo.name} official website`}
      title={`${logo.name} official website`}
    >
      <img src={logo.url} alt={logo.name} className="loop-img" />
    </a>
  );

  return (
    <div className="logo-loop-container">
      <div className="logo-loop-track">
        {/* First set of logos */}
        {logos.map((logo, index) => renderLogoButton(logo, `logo-1-${index}`))}
        {/* Duplicate set for seamless loop */}
        {logos.map((logo, index) => renderLogoButton(logo, `logo-2-${index}`))}
      </div>
    </div>
  );
};

export default LogoLoop;
