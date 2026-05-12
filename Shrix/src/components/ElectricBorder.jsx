import React, { useRef, useState, useEffect } from 'react';
import './ElectricBorder.css';

const ElectricBorder = ({ 
  children, 
  className = "", 
  backgroundColor = "#000", 
  active = true,
  speed = 2,
  colors = ["#39ff14", "#00f2ff", "#7000ff", "#39ff14"] 
}) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div 
      ref={containerRef}
      className={`electric-border-container ${className}`}
      onMouseMove={handleMouseMove}
      style={{
        "--bg-color": backgroundColor,
        "--speed": `${speed}s`,
        "--color1": colors[0],
        "--color2": colors[1],
        "--color3": colors[2],
        "--color4": colors[3] || colors[0],
      }}
    >
      <div className="electric-border-glow" style={{
        left: mousePosition.x,
        top: mousePosition.y,
      }}></div>
      <div className="electric-border-line"></div>
      <div className="electric-border-inner">
        {children}
      </div>
    </div>
  );
};

export default ElectricBorder;
