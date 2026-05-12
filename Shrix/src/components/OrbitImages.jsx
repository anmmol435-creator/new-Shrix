import React from 'react';
import './OrbitImages.css';

// Import local assets
import cp67 from '../assets/amayra/cp67.png';
import mohaliWalk from '../assets/amayra/mohali_walk.png';
import jubileeWalk from '../assets/amayra/jubilee_walk.png';
import stadium from '../assets/amayra/stadium.png';
import elante from '../assets/amayra/elante.png';

const OrbitImages = ({ 
  images = [
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070", // Amayra 1
    "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2070", // Amayra 2
    "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2070", // Amayra 3
    "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=2072", // Amayra 4
    "https://thumbs.dreamstime.com/b/waterfall-nek-chand-rock-garden-chandigarh-india-waterfall-nek-chand-rock-garden-chandigarh-india-44785624.jpg", // Rock Garden (User specific)
    stadium,
    elante,
    cp67,
    mohaliWalk,
    jubileeWalk
  ],
  title = "Amayra Emporio",
  subtitle = "The Heart of Chandigarh & Mohali"
}) => {
  return (
    <div className="orbit-section">
      <div className="orbit-container">
        <div className="orbit-center">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        
        {/* Orbit 1: Inner (2 images) */}
        <div className="orbit orbit-1">
          <div className="orbit-item item-1-1">
            <img src={images[0]} alt="Amayra 1" />
          </div>
          <div className="orbit-item item-1-2">
            <img src={images[4]} alt="Rock Garden" />
          </div>
        </div>
        
        {/* Orbit 2: Middle (3 images) */}
        <div className="orbit orbit-2">
          <div className="orbit-item item-2-1">
            <img src={images[1]} alt="Amayra 2" />
          </div>
          <div className="orbit-item item-2-2">
            <img src={images[5]} alt="Mohali Stadium" />
          </div>
          <div className="orbit-item item-2-3">
            <img src={images[6]} alt="Elante Mall" />
          </div>
        </div>
        
        {/* Orbit 3: Outer (5 images) */}
        <div className="orbit orbit-3">
          <div className="orbit-item item-3-1">
            <img src={images[2]} alt="Amayra 3" />
          </div>
          <div className="orbit-item item-3-2">
            <img src={images[3]} alt="Amayra 4" />
          </div>
          <div className="orbit-item item-3-3">
            <img src={images[7]} alt="CP67" />
          </div>
          <div className="orbit-item item-3-4">
            <img src={images[8]} alt="Mohali Walk" />
          </div>
          <div className="orbit-item item-3-5">
            <img src={images[9]} alt="Jubilee Walk" />
          </div>
        </div>


        {/* Decorative Circles */}
        <div className="orbit-ring ring-1"></div>
        <div className="orbit-ring ring-2"></div>
        <div className="orbit-ring ring-3"></div>
      </div>
    </div>
  );
};

export default OrbitImages;
