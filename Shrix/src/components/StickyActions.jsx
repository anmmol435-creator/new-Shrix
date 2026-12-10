import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import './StickyActions.css';

const StickyActions = () => {
  const fabRef = useRef(null);
  const exploreRef = useRef(null);
  const bannerRef = useRef(null);

  useEffect(() => {
    // 1. Banner slide up entrance animation
    gsap.fromTo(
      bannerRef.current,
      { y: 100, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        delay: 0.5,
        ease: 'power3.out'
      }
    );

    // 2. FAB elastic pop up entrance animation
    gsap.fromTo(
      [exploreRef.current, fabRef.current],
      { scale: 0, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1,
        stagger: 0.15,
        delay: 1.2, // Pops up shortly after the banner settled
        ease: 'back.out(1.8)'
      }
    );

    // 3. Periodic attention-grabber loop (nudges user's eyes to the FAB every 6 seconds)
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 6 });
    tl.to([exploreRef.current, fabRef.current], { scale: 1.15, duration: 0.25, stagger: 0.1, ease: 'power2.out' })
      .to([exploreRef.current, fabRef.current], { rotation: 6, duration: 0.1, yoyo: true, repeat: 3, stagger: 0.1 })
      .to([exploreRef.current, fabRef.current], { rotation: 0, scale: 1, duration: 0.25, stagger: 0.1, ease: 'power2.in' });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <>
      {/* Floating Action Buttons */}
      <div className="floating-actions">
        <Link 
          ref={exploreRef}
          to="/training" 
          className="fab-btn fab-explore" 
          title="Explore Courses"
          style={{ opacity: 0, transform: 'scale(0)', backgroundColor: '#28a745' }} // Start hidden, green color
        >
          <span className="fab-icon">🎓</span>
          <span className="fab-text">Explore Courses</span>
        </Link>
        <Link 
          ref={fabRef}
          to="/enroll-now" 
          className="fab-btn fab-apply" 
          title="Apply Now"
          style={{ opacity: 0, transform: 'scale(0)' }} // Start hidden so GSAP takes over cleanly
        >
          <span className="fab-icon">📝</span>
          <span className="fab-text">Apply Now</span>
        </Link>
      </div>

      {/* Bottom Sticky Banner */}
      <div 
        ref={bannerRef}
        className="bottom-sticky-banner"
        style={{ opacity: 0, transform: 'translateY(100px)' }} // Start hidden so GSAP takes over cleanly
      >
        <Link to="/enroll-now" className="banner-link">
          APPLY NOW FOR ShRiX TRAINING - 2026
        </Link>
      </div>
    </>
  );
};

export default StickyActions;
