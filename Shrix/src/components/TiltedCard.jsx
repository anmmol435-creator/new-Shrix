import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import './TiltedCard.css';

const TiltedCard = ({ 
  children, 
  rotateDegree = 15, 
  glareOpacity = 0.4, 
  glareColor = "#ffffff",
  shadow = true
}) => {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  // Mouse position values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for rotation
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [rotateDegree, -rotateDegree]), {
    stiffness: 150,
    damping: 20
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-rotateDegree, rotateDegree]), {
    stiffness: 150,
    damping: 20
  });

  // Glare effect transforms
  const glareX = useTransform(mouseX, [-0.5, 0.5], [0, 100]);
  const glareY = useTransform(mouseY, [-0.5, 0.5], [0, 100]);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const mouseXRelative = (e.clientX - rect.left) / width - 0.5;
    const mouseYRelative = (e.clientY - rect.top) / height - 0.5;

    mouseX.set(mouseXRelative);
    mouseY.set(mouseYRelative);
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="tilted-card-wrapper">
      <motion.div
        ref={cardRef}
        className={`tilted-card ${shadow ? 'with-shadow' : ''}`}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d"
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="tilted-card-content" style={{ transform: "translateZ(50px)" }}>
          {children}
        </div>

        {/* Glare Effect */}
        <motion.div
          className="tilted-card-glare"
          style={{
            background: `radial-gradient(circle at ${glareX}% ${glareY}%, ${glareColor}, transparent)`,
            opacity: isHovered ? glareOpacity : 0
          }}
        />
      </motion.div>
    </div>
  );
};

export default TiltedCard;
