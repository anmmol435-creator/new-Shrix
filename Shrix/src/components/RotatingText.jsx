import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './RotatingText.css';

const RotatingText = ({ 
  texts = ["Innovative", "Powerful", "High Tech", "creative"],
  interval = 3000,
  mainClassName = "",
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length);
    }, interval);
    return () => clearInterval(timer);
  }, [texts, interval]);

  return (
    <div className={`rotating-text-wrapper ${mainClassName}`}>
      <span className="rotating-text-static">We Build </span>
      <div className="rotating-text-content">
        <AnimatePresence mode="wait">
          <motion.span
            key={index}
            className="rotating-text-dynamic"
            initial={{ y: "100%", opacity: 0, rotateX: -90 }}
            animate={{ y: "0%", opacity: 1, rotateX: 0 }}
            exit={{ y: "-100%", opacity: 0, rotateX: 90 }}
            transition={{ 
              duration: 0.6, 
              ease: [0.23, 1, 0.32, 1] 
            }}
          >
            {texts[index]}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="rotating-text-static"> Solutions</span>
    </div>
  );
};

export default RotatingText;
