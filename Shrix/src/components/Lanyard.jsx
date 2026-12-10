import { useRef, useEffect, useCallback } from 'react'
import shrixLogo from '../assets/logo.png'

/* ─── Pendulum physics constants ─────────────────────────────────────────── */
const GRAVITY  = 0.0009
const DAMPING  = 0.986
const ROPE_PX  = 180     // rope visual height in pixels

/* ─── Main Lanyard component ─────────────────────────────────────────────── */
export default function Lanyard({ name, role }) {
  const pivotRef = useRef(null)

  /* physics state — stored in a ref to avoid re-renders */
  const phy = useRef({
    angle   : 0.18,   // initial tilt (radians) for a nice entry swing
    velocity: 0,
    dragging: false,
    lastX   : 0,
    raf     : null,
  })

  /* animation loop */
  const tick = useCallback(() => {
    const p = phy.current
    if (!p.dragging) {
      const accel = -GRAVITY * Math.sin(p.angle)
      p.velocity += accel
      p.velocity *= DAMPING
      p.angle    += p.velocity
    }
    if (pivotRef.current) {
      pivotRef.current.style.transform = `rotate(${p.angle * (180 / Math.PI)}deg)`
    }
    p.raf = requestAnimationFrame(tick)
  }, [])

  useEffect(() => {
    phy.current.raf = requestAnimationFrame(tick)
    return () => {
      if (phy.current.raf) cancelAnimationFrame(phy.current.raf)
    }
  }, [tick])

  /* drag handlers */
  const onDown = useCallback((e) => {
    e.preventDefault()
    phy.current.dragging = true
    phy.current.lastX    = e.clientX ?? e.touches?.[0]?.clientX ?? 0
  }, [])

  const onMove = useCallback((e) => {
    if (!phy.current.dragging) return
    const x  = e.clientX ?? e.touches?.[0]?.clientX ?? phy.current.lastX
    const dx = x - phy.current.lastX
    phy.current.angle    += dx * 0.0045
    phy.current.velocity  = dx * 0.0045
    phy.current.lastX     = x
  }, [])

  const onUp = useCallback(() => {
    phy.current.dragging = false
  }, [])

  /* visual tokens — green & white theme */
  const isManager  = role?.toLowerCase() === 'manager'
  const accent      = isManager ? '#f59e0b' : '#16a34a'       // gold for manager, green for staff
  const accentDark  = isManager ? '#b45309' : '#15803d'       // darker shade
  const accentLight = isManager ? '#fef3c7' : '#dcfce7'       // lighter shade
  const initial     = name?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
               userSelect: 'none', cursor: 'grab', paddingTop: 0 }}
      onMouseMove={onMove}
      onMouseUp={onUp}
      onMouseLeave={onUp}
      onTouchMove={onMove}
      onTouchEnd={onUp}
    >
      {/* ── Pendulum group: rope + card rotate together around the top ── */}
      <div
        ref={pivotRef}
        onMouseDown={onDown}
        onTouchStart={onDown}
        style={{
          display        : 'flex',
          flexDirection  : 'column',
          alignItems     : 'center',
          transformOrigin: 'top center',
          transform      : 'rotate(10.3deg)',
        }}
      >
        {/* ── Slim rope (dark strap) ── */}
        <div style={{
          width     : '3px',
          height    : `${ROPE_PX}px`,
          background: 'linear-gradient(180deg, #1a1a1a 0%, #333 50%, #444 100%)',
          flexShrink: 0,
          position  : 'relative',
        }}>
          {/* Decorative dots on the rope */}
          {[35, 80, 125].map(top => (
            <div key={top} style={{
              position    : 'absolute',
              left        : '-2.5px',
              top,
              width       : '8px',
              height      : '8px',
              borderRadius: '50%',
              background  : '#777',
              border      : '1px solid #555',
            }} />
          ))}
        </div>

        {/* ── Metal clip ── */}
        <div style={{
          width     : '16px',
          height    : '24px',
          background: 'linear-gradient(135deg, #b0b0b0, #707070)',
          borderRadius: '3px',
          flexShrink: 0,
          border    : '1px solid #555',
          boxShadow : '0 2px 6px rgba(0,0,0,0.35)',
        }} />

        {/* ── ID Card ── */}
        <div style={{
          width       : '280px',
          background  : '#ffffff',
          borderRadius: '16px',
          boxShadow   : '0 24px 64px rgba(0,0,0,0.35), 0 8px 24px rgba(0,0,0,0.15)',
          overflow    : 'hidden',
          flexShrink  : 0,
          border      : `2px solid ${accent}44`,
        }}>

          {/* ── Green header with logo ── */}
          <div style={{
            background : `linear-gradient(135deg, ${accent}, ${accentDark})`,
            padding    : '20px 20px 18px',
            display    : 'flex',
            alignItems : 'center',
            gap        : '12px',
          }}>
            <img
              src={shrixLogo}
              alt="ShRiX Technologies"
              style={{
                width       : '52px',
                height      : '52px',
                objectFit   : 'contain',
                borderRadius: '10px',
                background  : 'rgba(255,255,255,0.95)',
                padding     : '5px',
                flexShrink  : 0,
              }}
            />
            <div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: '18px',
                            letterSpacing: '0.4px', lineHeight: 1.2,
                            textShadow: '0 1px 3px rgba(0,0,0,0.25)' }}>
                ShRiX Technologies
              </div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px',
                            letterSpacing: '1px', marginTop: '2px', fontWeight: 600 }}>
                EMPLOYEE IDENTIFICATION
              </div>
            </div>
          </div>

          {/* ── Thin accent line ── */}
          <div style={{
            height    : '3px',
            background: `linear-gradient(90deg, ${accent}, ${accentDark}, ${accent})`,
          }} />

          {/* ── Hole punch area ── */}
          <div style={{
            display        : 'flex',
            justifyContent : 'center',
            padding        : '6px 0',
            background     : '#fafafa',
          }}>
            <div style={{
              width       : '12px',
              height      : '12px',
              borderRadius: '50%',
              background  : '#e5e5e5',
              border      : '2px solid #ccc',
            }} />
          </div>

          {/* ── Avatar + name + role ── */}
          <div style={{
            display       : 'flex',
            flexDirection : 'column',
            alignItems    : 'center',
            padding       : '20px 20px 24px',
            gap           : '12px',
            background    : '#fff',
          }}>
            {/* Avatar circle */}
            <div style={{
              width          : '96px',
              height         : '96px',
              borderRadius   : '50%',
              background     : accentLight,
              border         : `4px solid ${accent}`,
              display        : 'flex',
              alignItems     : 'center',
              justifyContent : 'center',
              fontSize       : '38px',
              fontWeight     : 800,
              color          : accent,
              boxShadow      : `0 6px 20px ${accent}33`,
              flexShrink     : 0,
              fontFamily     : "'Segoe UI', system-ui, sans-serif",
            }}>
              {initial}
            </div>

            {/* Name */}
            <div style={{
              fontSize  : '22px',
              fontWeight: 700,
              color     : '#1a1a1a',
              textAlign : 'center',
              lineHeight: 1.25,
              fontFamily: "'Segoe UI', system-ui, sans-serif",
              marginTop : '4px',
            }}>
              {name || 'Staff Member'}
            </div>

            {/* Role pill */}
            <div style={{
              background   : `linear-gradient(135deg, ${accent}, ${accentDark})`,
              color        : '#fff',
              fontSize     : '12px',
              fontWeight   : 700,
              padding      : '6px 26px',
              borderRadius : '24px',
              letterSpacing: '1.5px',
              boxShadow    : `0 3px 10px ${accent}44`,
            }}>
              {role?.toUpperCase() ?? 'STAFF'}
            </div>
          </div>

          {/* ── Barcode strip ── */}
          <div style={{
            background : '#f5f5f5',
            borderTop  : '1px solid #e8e8e8',
            padding    : '14px 20px',
            textAlign  : 'center',
          }}>
            <div style={{
              fontFamily   : 'monospace',
              fontSize     : '28px',
              letterSpacing: '2.5px',
              color        : '#333',
              lineHeight   : 1,
            }}>
              ||||| ||| || ||||
            </div>
            <div style={{
              fontSize     : '10px',
              color        : '#aaa',
              marginTop    : '4px',
              letterSpacing: '1.2px',
            }}>
              SHRIX-EMP-2026
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
