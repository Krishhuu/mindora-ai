import { useEffect, useRef, useState } from 'react';

interface BrainNode3D {
  x: number;
  y: number;
  z: number;
  region: 'cortex' | 'cerebellum' | 'stem' | 'synapse';
  phase: number;
  size: number;
  tone: 'amber' | 'ivory' | 'sage';
}

interface NeuralEdge {
  from: number;
  to: number;
  pulseOffset: number;
}

interface NeuralBrain3DProps {
  variant?: 'hero' | 'cta';
  className?: string;
}

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function buildAnatomicalBrainData(): { nodes: BrainNode3D[]; edges: NeuralEdge[] } {
  const nodes: BrainNode3D[] = [];

  // Cerebral hemispheres (left & right) with realistic frontal, parietal, occipital, temporal silhouette + gyri folds
  const hemisphereCount = 150;
  for (let h = 0; h < 2; h++) {
    const side = h === 0 ? -1 : 1;
    for (let i = 0; i < hemisphereCount; i++) {
      const seed = h * 1000 + i + 1;
      const u = deterministicRand(seed) * Math.PI; // front-to-back angle
      const v = deterministicRand(seed + 313) * Math.PI * 1.15 - 0.15; // top-to-temporal angle

      // Anatomical brain proportions: elongated front-to-back (z), rounded crown (y), narrower frontal pole
      const frontalTaper = 0.82 + 0.22 * Math.sin(u);
      const baseRx = 0.64 * frontalTaper;
      const baseRy = 0.72;
      const baseRz = 0.96;

      // Gyri/sulci organic cortical folding
      const fold = 1 + 0.065 * Math.sin(u * 7.5 + v * 3.2) + 0.045 * Math.cos(v * 8.0 - u * 4.5);

      let x = side * (0.07 + Math.abs(Math.sin(u) * Math.cos(v)) * baseRx * fold);
      let y = Math.sin(u) * Math.sin(v) * baseRy * fold + 0.12;
      const z = Math.cos(u) * baseRz * fold;

      // Temporal lobe bulge on lower-mid sides
      if (v < 0.25 && u > 0.7 && u < 2.2) {
        x += side * 0.08;
        y -= 0.12;
      }

      // Flatten base slightly where cerebrum meets cerebellum
      if (y < -0.28 && z < -0.1) {
        y = -0.28 + (y + 0.28) * 0.35;
      }

      const toneRoll = deterministicRand(seed + 719);
      const tone: BrainNode3D['tone'] =
        toneRoll < 0.56 ? 'amber' : toneRoll < 0.82 ? 'ivory' : 'sage';

      nodes.push({
        x,
        y,
        z,
        region: i % 5 === 0 ? 'synapse' : 'cortex',
        phase: deterministicRand(seed + 997) * Math.PI * 2,
        size: i % 5 === 0 ? 2.5 : 1.5 + deterministicRand(seed + 503) * 1.1,
        tone,
      });
    }
  }

  // Cerebellum at posterior-inferior base (striated horizontal folia)
  for (let i = 0; i < 48; i++) {
    const seed = 5000 + i;
    const angle = (i / 48) * Math.PI * 2;
    const ring = 0.35 + (i % 4) * 0.16;
    const x = Math.cos(angle) * 0.48 * ring;
    const y = -0.46 + Math.sin(angle * 3) * 0.08 - (i % 3) * 0.04;
    const z = -0.52 + Math.sin(angle) * 0.26 * ring;

    nodes.push({
      x,
      y,
      z,
      region: 'cerebellum',
      phase: deterministicRand(seed) * Math.PI * 2,
      size: 1.55,
      tone: i % 3 === 0 ? 'amber' : 'sage',
    });
  }

  // Brainstem tapering downward
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const angle = t * Math.PI * 3;
    nodes.push({
      x: Math.cos(angle) * (0.11 - t * 0.04),
      y: -0.46 - t * 0.42,
      z: -0.24 - t * 0.12 + Math.sin(angle) * 0.07,
      region: 'stem',
      phase: t * Math.PI * 2,
      size: 1.45,
      tone: 'sage',
    });
  }

  // Build organic nearest-neighbour synaptic pathways (including corpus callosum cross-hemisphere links)
  const edges: NeuralEdge[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i]!;
    let links = 0;
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j]!;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dz = a.z - b.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      const isCallosumBridge =
        Math.sign(a.x) !== Math.sign(b.x) && Math.abs(a.x) < 0.26 && Math.abs(b.x) < 0.26;
      if (distSq < 0.075 || (isCallosumBridge && distSq < 0.18)) {
        edges.push({
          from: i,
          to: j,
          pulseOffset: deterministicRand(i * 37 + j * 13),
        });
        links++;
        if (links >= 3) break;
      }
    }
  }

  return { nodes, edges };
}

const BRAIN_DATA = buildAnatomicalBrainData();

export function NeuralBrain3D({ variant = 'hero', className = '' }: NeuralBrain3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ targetX: 0, targetY: 0, currentX: 0, currentY: 0 });
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    let rafId = 0;
    const isCompact = typeof window !== 'undefined' && window.innerWidth < 768;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2);
      const width = Math.max(280, Math.round(rect.width || 460));
      const height = Math.max(280, Math.round(rect.height || 440));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (timeMs: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(280, rect.width || 460);
      const height = Math.max(280, rect.height || 440);
      const cx = width / 2;
      const cy = height / 2 + 6;
      const scale = Math.min(width, height) * (variant === 'hero' ? 0.36 : 0.34);

      ctx!.clearRect(0, 0, width, height);

      // Read active theme so brain illumination stays crisp on Dark, Light, and Warm surfaces
      const activeTheme =
        typeof document !== 'undefined'
          ? document.documentElement.getAttribute('data-theme')
          : 'dark';
      const isDarkTheme = activeTheme !== 'light' && activeTheme !== 'warm';

      // Restrained atmospheric aura behind the brain (avoiding muddy yellow/brown fog)
      const aura = ctx!.createRadialGradient(cx, cy - 8, scale * 0.1, cx, cy, scale * 1.15);
      aura.addColorStop(0, isDarkTheme ? 'rgba(214, 161, 93, 0.11)' : 'rgba(158, 103, 34, 0.08)');
      aura.addColorStop(0.55, isDarkTheme ? 'rgba(158, 173, 159, 0.04)' : 'rgba(81, 99, 84, 0.03)');
      aura.addColorStop(1, 'rgba(17, 19, 21, 0)');
      ctx!.fillStyle = aura;
      ctx!.fillRect(0, 0, width, height);

      // Smooth pointer parallax
      pointerRef.current.currentX +=
        (pointerRef.current.targetX - pointerRef.current.currentX) * 0.06;
      pointerRef.current.currentY +=
        (pointerRef.current.targetY - pointerRef.current.currentY) * 0.06;

      const t = reducedMotion ? 0 : timeMs * 0.001;
      const rotY =
        (variant === 'hero' ? 0.55 : -0.45) + t * 0.22 + pointerRef.current.currentX * 0.38;
      const rotX = 0.18 + Math.sin(t * 0.45) * 0.06 - pointerRef.current.currentY * 0.26;
      const breathe = 1 + Math.sin(t * 1.1) * 0.022;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = BRAIN_DATA.nodes.map((node) => {
        const sx = node.x * breathe;
        const sy = -node.y * breathe;
        const sz = node.z * breathe;

        // Rotate Y then X
        const x1 = sx * cosY - sz * sinY;
        const z1 = sx * sinY + sz * cosY;
        const y2 = sy * cosX - z1 * sinX;
        const z2 = sy * sinX + z1 * cosX;

        const perspective = 3.2 / (3.2 - z2);
        return {
          px: cx + x1 * scale * perspective,
          py: cy + y2 * scale * perspective,
          depth: z2,
          perspective,
          node,
        };
      });

      // Draw neural pathways
      for (let i = 0; i < BRAIN_DATA.edges.length; i++) {
        const edge = BRAIN_DATA.edges[i]!;
        const a = projected[edge.from]!;
        const b = projected[edge.to]!;
        const avgDepth = (a.depth + b.depth) * 0.5;
        const depthAlpha = Math.max(0.14, Math.min(0.75, (avgDepth + 1.15) * 0.34));

        const pulse = reducedMotion
          ? 0.35
          : Math.max(0, Math.sin(t * 2.2 + edge.pulseOffset * Math.PI * 2));

        ctx!.beginPath();
        ctx!.moveTo(a.px, a.py);
        ctx!.lineTo(b.px, b.py);
        ctx!.strokeStyle =
          pulse > 0.65
            ? isDarkTheme
              ? `rgba(214, 161, 93, ${(depthAlpha + 0.24).toFixed(2)})`
              : `rgba(158, 103, 34, ${(depthAlpha + 0.22).toFixed(2)})`
            : isDarkTheme
              ? `rgba(158, 173, 159, ${(depthAlpha * 0.62).toFixed(2)})`
              : `rgba(81, 99, 84, ${(depthAlpha * 0.58).toFixed(2)})`;
        ctx!.lineWidth = pulse > 0.65 ? 1.3 : 0.8;
        ctx!.stroke();

        // Travelling signal particle along selected pathways
        if (!reducedMotion && !isCompact && i % 5 === 0) {
          const travel = (t * 0.45 + edge.pulseOffset) % 1;
          const tx = a.px + (b.px - a.px) * travel;
          const ty = a.py + (b.py - a.py) * travel;
          ctx!.beginPath();
          ctx!.arc(tx, ty, 1.65 * ((a.perspective + b.perspective) * 0.5), 0, Math.PI * 2);
          ctx!.fillStyle = isDarkTheme ? 'rgba(243, 237, 226, 0.92)' : 'rgba(158, 103, 34, 0.9)';
          ctx!.fill();
        }
      }

      // Depth-sort nodes back-to-front for realistic 3D occlusion
      const sorted = [...projected].sort((a, b) => a.depth - b.depth);
      for (const item of sorted) {
        const { px, py, depth, perspective, node } = item;
        const alpha = Math.max(0.32, Math.min(0.98, (depth + 1.2) * 0.48));
        const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.1 + node.phase);
        const radius = node.size * perspective * (node.region === 'synapse' ? 1 + pulse * 0.3 : 1);

        if (node.region === 'synapse' && pulse > 0.6) {
          ctx!.beginPath();
          ctx!.arc(px, py, radius * 2.1, 0, Math.PI * 2);
          ctx!.fillStyle = isDarkTheme
            ? `rgba(214, 161, 93, ${(alpha * 0.16).toFixed(2)})`
            : `rgba(158, 103, 34, ${(alpha * 0.14).toFixed(2)})`;
          ctx!.fill();
        }

        ctx!.beginPath();
        ctx!.arc(px, py, radius, 0, Math.PI * 2);
        if (node.tone === 'amber') {
          ctx!.fillStyle = isDarkTheme
            ? `rgba(214, 161, 93, ${alpha.toFixed(2)})`
            : `rgba(158, 103, 34, ${alpha.toFixed(2)})`;
        } else if (node.tone === 'ivory') {
          ctx!.fillStyle = isDarkTheme
            ? `rgba(243, 237, 226, ${alpha.toFixed(2)})`
            : `rgba(28, 32, 36, ${alpha.toFixed(2)})`;
        } else {
          ctx!.fillStyle = isDarkTheme
            ? `rgba(158, 173, 159, ${(alpha * 0.85).toFixed(2)})`
            : `rgba(81, 99, 84, ${(alpha * 0.82).toFixed(2)})`;
        }
        ctx!.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion, variant]);

  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      onPointerMove={(event) => {
        if (reducedMotion) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerRef.current.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      }}
      onPointerLeave={() => {
        pointerRef.current.targetX = 0;
        pointerRef.current.targetY = 0;
      }}
    >
      {/* Restrained ambient halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-8 rounded-full bg-[radial-gradient(circle,rgba(214,161,93,0.1)_0%,transparent_65%)] blur-xl"
      />

      {/* Interactive 3D Canvas Brain */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive 3D anatomical neural brain representing Mindora AI"
        className="relative z-10 h-[300px] w-full max-w-[460px] sm:h-[380px] lg:h-[440px]"
      />
    </div>
  );
}
