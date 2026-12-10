import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './FloatingWindmill.css';

gsap.registerPlugin(ScrollTrigger);

const FloatingWindmill = () => {
  const windmillRef = useRef(null);

  useEffect(() => {
    // Spin the windmill blades continuously relative to the absolute max height of the page
    const anim = gsap.to(windmillRef.current, {
      rotation: 360 * 8, // Rotates 8 full turns over the maximum scroll depth of the page
      ease: 'none',
      scrollTrigger: {
        start: 0,
        end: 'max', // Automatically calculates the absolute maximum scroll limit of the viewport
        scrub: 1.2, // Smooth organic lag/inertia effect
      }
    });

    // Refresh ScrollTrigger after a slight delay to ensure all images and dynamic DOM heights are settled
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 800);

    return () => {
      clearTimeout(refreshTimer);
      anim.scrollTrigger?.kill();
      anim.kill();
    };
  }, []);

  return (
    <div className="floating-windmill-badge" title="Scroll to spin!">
      <div className="glass-backing">
        <div ref={windmillRef} className="floating-windmill-blades">
          <svg viewBox="0 0 400 400" className="floating-windmill-svg">
            <defs>
              <linearGradient id="floating-blade-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0a0a0a" />
                <stop offset="100%" stopColor="#28a745" />
              </linearGradient>
              <linearGradient id="floating-blade-grad-2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#121212" />
                <stop offset="100%" stopColor="#00ff87" />
              </linearGradient>
              <linearGradient id="floating-blade-grad-3" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1a1a1a" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
              <linearGradient id="floating-blade-grad-4" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#050505" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            </defs>
            <g style={{ transformOrigin: '200px 200px' }}>
              {/* Top Right Blade */}
              <path d="M200,200 Q200,80 320,80 Q320,200 200,200" fill="url(#floating-blade-grad-1)" />
              {/* Bottom Right Blade */}
              <path d="M200,200 Q320,200 320,320 Q200,320 200,200" fill="url(#floating-blade-grad-2)" />
              {/* Bottom Left Blade */}
              <path d="M200,200 Q200,320 80,320 Q80,200 200,200" fill="url(#floating-blade-grad-3)" />
              {/* Top Left Blade */}
              <path d="M200,200 Q80,200 80,80 Q200,80 200,200" fill="url(#floating-blade-grad-4)" />
              
              {/* Central Pivot */}
              <circle cx="200" cy="200" r="16" fill="#121212" stroke="#28a745" strokeWidth="4" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))" />
            </g>
          </svg>
        </div>
        <div className="floating-windmill-pillar"></div>
      </div>
    </div>
  );
};

export default FloatingWindmill;
