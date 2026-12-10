import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ScrollWindmill.css';

gsap.registerPlugin(ScrollTrigger);

const ScrollWindmill = () => {
  const containerRef = useRef(null);
  const windmillRef = useRef(null);
  const textRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    // ScrollTrigger timeline for pinning and rotation
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          pin: containerRef.current,
          pinSpacing: true,
        }
      });

      // Rotate the windmill blades 720 degrees based on scroll scrub
      tl.to(windmillRef.current, {
        rotation: 720,
        ease: 'none',
      }, 0);

      // Smooth subtle text slide up and reveal based on scroll scrub
      tl.fromTo(textRef.current, 
        { opacity: 0.4, y: 35 },
        { opacity: 1, y: 0, ease: 'power2.out' },
        0
      );
    }, triggerRef);

    return () => ctx.revert(); // clean up GSAP animations
  }, []);

  return (
    <div ref={triggerRef} className="windmill-scroll-wrap" id="pin-windmill-wrap">
      <div ref={containerRef} className="windmill-scroll-container" id="pin-windmill">
        <div className="windmill-content">
          <div ref={textRef} className="windmill-text-block">
            <span className="windmill-tag">Scroll Interaction</span>
            <h2 className="windmill-headline">
              Engineered for <span className="highlight-gradient">Speed</span>, Crafted for <span className="highlight-gradient">Scale</span>
            </h2>
            <p className="windmill-subtext">
              Just like a turbine harvesting wind, ShRiX Technologies channels advanced development practices to fuel your business growth. Scroll to watch the mechanics of innovation spin into action.
            </p>
            <div className="windmill-metrics">
              <div className="metric-item">
                <span className="metric-value">99.9%</span>
                <span className="metric-label">Uptime Delivered</span>
              </div>
              <div className="metric-item">
                <span className="metric-value">10x</span>
                <span className="metric-label">Deployment Speed</span>
              </div>
            </div>
          </div>
          
          <div className="windmill-visual-block">
            <div className="windmill-graphic-wrapper">
              <div ref={windmillRef} className="windmill-blades-container">
                <svg viewBox="0 0 400 400" className="windmill-svg">
                  <defs>
                    <linearGradient id="blade-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4facfe" />
                      <stop offset="100%" stopColor="#00f2fe" />
                    </linearGradient>
                    <linearGradient id="blade-grad-2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f093fb" />
                      <stop offset="100%" stopColor="#f5576c" />
                    </linearGradient>
                    <linearGradient id="blade-grad-3" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#e0c3fc" />
                      <stop offset="100%" stopColor="#8ec5fc" />
                    </linearGradient>
                    <linearGradient id="blade-grad-4" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#43e97b" />
                      <stop offset="100%" stopColor="#38f9d7" />
                    </linearGradient>
                  </defs>
                  <g className="windmill-blades-group" style={{ transformOrigin: '200px 200px' }}>
                    {/* Top Right Blade */}
                    <path d="M200,200 Q200,80 320,80 Q320,200 200,200" fill="url(#blade-grad-1)" />
                    {/* Bottom Right Blade */}
                    <path d="M200,200 Q320,200 320,320 Q200,320 200,200" fill="url(#blade-grad-2)" />
                    {/* Bottom Left Blade */}
                    <path d="M200,200 Q200,320 80,320 Q80,200 200,200" fill="url(#blade-grad-3)" />
                    {/* Top Left Blade */}
                    <path d="M200,200 Q80,200 80,80 Q200,80 200,200" fill="url(#blade-grad-4)" />
                    
                    {/* Central Cap */}
                    <circle cx="200" cy="200" r="16" fill="#ffffff" filter="drop-shadow(0 4px 10px rgba(0,0,0,0.15))" />
                  </g>
                </svg>
              </div>
              <div className="windmill-pillar"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScrollWindmill;
