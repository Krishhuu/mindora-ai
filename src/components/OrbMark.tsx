interface OrbMarkProps {
  size?: 'sm' | 'lg';
}

export function OrbMark({ size = 'lg' }: OrbMarkProps) {
  const dimensions = size === 'sm' ? 'h-7 w-7' : 'h-20 w-20';
  return (
    <div
      className={`mindora-orb shrink-0 rounded-full border border-border ${dimensions}`}
      aria-hidden="true"
    />
  );
}
