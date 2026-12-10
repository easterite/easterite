import { useEffect, useRef } from 'react';

const BG_TRIANGLES = [
  { pts: [[0, 0], [520, 0], [340, 340]], fill: '#070709' },
  { pts: [[520, 0], [1120, 0], [820, 310]], fill: '#070709' },
  { pts: [[520, 0], [820, 310], [340, 340]], fill: '#070709' },
  { pts: [[1120, 0], [1600, 0], [1320, 360]], fill: '#070709' },
  { pts: [[1120, 0], [1320, 360], [820, 310]], fill: '#070709' },
  { pts: [[0, 0], [340, 340], [0, 680]], fill: '#070709' },
  { pts: [[340, 340], [820, 310], [610, 690]], fill: '#070709' },
  { pts: [[340, 340], [610, 690], [0, 680]], fill: '#070709' },
  { pts: [[820, 310], [1320, 360], [1040, 720]], fill: '#070709' },
  { pts: [[820, 310], [1040, 720], [610, 690]], fill: '#070709' },
  { pts: [[1320, 360], [1600, 0], [1600, 660]], fill: '#070709' },
  { pts: [[1320, 360], [1600, 660], [1040, 720]], fill: '#070709' },
  { pts: [[0, 680], [610, 690], [290, 1000]], fill: '#070709' },
  { pts: [[0, 680], [290, 1000], [0, 1000]], fill: '#070709' },
  { pts: [[610, 690], [1040, 720], [840, 1000]], fill: '#070709' },
  { pts: [[610, 690], [840, 1000], [290, 1000]], fill: '#070709' },
  { pts: [[1040, 720], [1600, 660], [1360, 1000]], fill: '#070709' },
  { pts: [[1040, 720], [1360, 1000], [840, 1000]], fill: '#070709' },
  { pts: [[1600, 660], [1600, 1000], [1360, 1000]], fill: '#070709' },
];

export default function LowPolyBackdrop() {
  const svgRef = useRef(null);
  const gradRef = useRef(null);

  useEffect(() => {
    const randPoint = () => ({
      x: 220 + Math.random() * 1160,
      y: 160 + Math.random() * 680,
    });
    const start = randPoint();
    const target = randPoint();
    const pos = { x: start.x, y: start.y };
    const vel = { x: 80, y: 40 };
    const isMobile = (window.innerWidth || 0) < 768;
    if (isMobile) {
      if (gradRef.current) {
        gradRef.current.setAttribute('cx', '800');
        gradRef.current.setAttribute('cy', '480');
      }
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let mode = 'idle';
    let lastMoveAt = 0;
    let lastNow = performance.now();
    let raf = 0;
    let visible = true;

    const pickTarget = () => {
      const p = randPoint();
      target.x = p.x;
      target.y = p.y;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (!reduced) {
        if (mode === 'mouse' && now - lastMoveAt > 1200) {
          mode = 'idle';
          pickTarget();
        }
        if (mode === 'mouse') {
          pos.x += (target.x - pos.x) * 0.18;
          pos.y += (target.y - pos.y) * 0.18;
        } else {
          const dx = target.x - pos.x;
          const dy = target.y - pos.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 160) pickTarget();
          const speed = 210;
          const steer = Math.min(1, dt * 2.2);
          vel.x += ((dx / dist) * speed - vel.x) * steer;
          vel.y += ((dy / dist) * speed - vel.y) * steer;
          pos.x += vel.x * dt;
          pos.y += vel.y * dt;
        }
      }
      if (gradRef.current) {
        gradRef.current.setAttribute('cx', pos.x.toFixed(1));
        gradRef.current.setAttribute('cy', pos.y.toFixed(1));
      }
      if (visible) raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const svg = svgRef.current;
      const ctm = svg?.getScreenCTM?.();
      if (ctm) {
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const local = pt.matrixTransform(ctm.inverse());
        target.x = local.x;
        target.y = local.y;
      }
      mode = 'mouse';
      lastMoveAt = performance.now();
    };

    const onLeave = () => {
      mode = 'idle';
      pickTarget();
    };

    const io = typeof IntersectionObserver !== 'undefined' && svgRef.current
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !raf) {
            lastNow = performance.now();
            raf = requestAnimationFrame(tick);
          } else if (!visible && raf) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        })
      : null;
    if (io && svgRef.current) io.observe(svgRef.current);

    raf = requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      io?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    >
      <defs>
                <filter id="crack-reflect" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="8" result="glow" />
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="7" result="noise" />
          <feColorMatrix type="matrix" in="noise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.75 0.35" result="grainMask" />
          <feComposite in="glow" in2="grainMask" operator="in" />
        </filter>
        <filter id="crack-reflect-mobile" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="crack-bloom" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="crack-reflect-mobile" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <radialGradient ref={gradRef} id="crack-edge-glow" gradientUnits="userSpaceOnUse" cx="800" cy="500" r="460">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="1" />
          <stop offset="30%" stopColor="#fbbf24" stopOpacity="0.85" />
          <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>
      {BG_TRIANGLES.map((tri, idx) => (
        <polygon
          key={idx}
          points={tri.pts.map((p) => p.join(',')).join(' ')}
          fill={tri.fill}
          stroke="url(#crack-edge-glow)"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      ))}
      <g filter="url(#crack-reflect)" opacity={0.9}>
        {BG_TRIANGLES.map((tri, idx) => (
          <polygon
            key={`reflect-${idx}`}
            points={tri.pts.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke="url(#crack-edge-glow)"
            strokeWidth={14}
            strokeLinejoin="round"
          />
        ))}
      </g>
      <g filter="url(#crack-bloom)">
        {BG_TRIANGLES.map((tri, idx) => (
          <polygon
            key={`crack-${idx}`}
            points={tri.pts.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke="url(#crack-edge-glow)"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        ))}
      </g>
    </svg>
  );
}
