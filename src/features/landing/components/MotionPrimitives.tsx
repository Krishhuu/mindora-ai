import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function RevealOnScroll({ children, className = '', delayMs = 0 }: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (visible || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface WordRevealProps {
  text: string;
  className?: string;
}

export function WordReveal({ text, className = '' }: WordRevealProps) {
  const lines = text.split('\n');
  let wordIndex = 0;

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => {
        const words = line.split(' ');
        return (
          <span key={`${line}-${lineIdx}`} className="block">
            {words.map((word, idx) => {
              const currentDelay = wordIndex * 65;
              wordIndex++;
              return (
                <span
                  key={`${word}-${idx}`}
                  style={{ animationDelay: `${currentDelay}ms` }}
                  className="mindora-word-reveal inline-block"
                >
                  {word}
                  {idx < words.length - 1 ? '\u00A0' : ''}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

export function TiltCard({ children, className = '' }: TiltCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  return (
    <div
      onPointerMove={(event) => {
        if (event.pointerType === 'touch') return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -y * 7, ry: x * 7 });
      }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className={`transition-transform duration-300 ease-out motion-reduce:transform-none ${className}`}
    >
      {children}
    </div>
  );
}
