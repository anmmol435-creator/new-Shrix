import { useState, useEffect } from 'react';
import { motion, useMotionValue, useAnimationFrame } from 'framer-motion';
import defaultLogo from '../assets/logo.png';
import './CircularText.css';

const CircularText = ({ 
  text = "ShRiX TECHNOLOGIES • ShRiX TECHNOLOGIES • ", 
  radius: initialRadius = 200, 
  fontSize: initialFontSize = "1rem", 
  logoSize: initialLogoSize = 220,
  spinDuration = 20,
  className = "",
  centerImage = null
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [responsiveRadius, setResponsiveRadius] = useState(initialRadius);
  const [responsiveFontSize, setResponsiveFontSize] = useState(initialFontSize);
  const [responsiveLogoSize, setResponsiveLogoSize] = useState(initialLogoSize);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 480) {
        setResponsiveRadius(initialRadius * 0.45);
        setResponsiveFontSize((parseFloat(initialFontSize) * 0.5) + (initialFontSize.includes('rem') ? 'rem' : 'px'));
        setResponsiveLogoSize(initialLogoSize * 0.45);
      } else if (window.innerWidth < 768) {
        setResponsiveRadius(initialRadius * 0.65);
        setResponsiveFontSize((parseFloat(initialFontSize) * 0.7) + (initialFontSize.includes('rem') ? 'rem' : 'px'));
        setResponsiveLogoSize(initialLogoSize * 0.65);
      } else {
        setResponsiveRadius(initialRadius);
        setResponsiveFontSize(initialFontSize);
        setResponsiveLogoSize(initialLogoSize);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [initialRadius, initialFontSize, initialLogoSize]);

  const characters = text.split("");
  const degreeStep = 360 / characters.length;
  
  const rotation = useMotionValue(0);

  useAnimationFrame((time, delta) => {
    // Base speed: 360 degrees in spinDuration seconds
    // Degrees per ms = 360 / (spinDuration * 1000)
    const baseSpeed = 360 / (spinDuration * 1000);
    const speedMultiplier = isHovered ? 5 : 1;
    const increment = delta * baseSpeed * speedMultiplier;
    rotation.set(rotation.get() + increment);
  });

  return (
    <div 
      className={`circular-text-wrapper ${className}`} 
      style={{ width: responsiveRadius * 2.5, height: responsiveRadius * 2.5, cursor: 'pointer' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className="circular-text-ring"
        style={{ rotate: rotation }}
      >
        {characters.map((char, i) => (
          <span
            key={i}
            className={`circular-char ${i % 2 === 0 ? 'color-green' : 'color-black'}`}
            style={{
              fontSize: responsiveFontSize,
              transform: `rotate(${i * degreeStep}deg) translateY(-${responsiveRadius}px)`,
            }}
          >
            {char}
          </span>
        ))}
      </motion.div>
      <div className="circular-center" style={{ width: responsiveLogoSize, height: responsiveLogoSize }}>
        <img 
          src={centerImage || defaultLogo} 
          alt="Center Logo" 
          className="center-logo" 
          style={centerImage ? { borderRadius: '50%', objectFit: 'cover', width: '100%', height: '100%' } : {}}
        />
      </div>
    </div>
  );
};

export default CircularText;
