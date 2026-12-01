import React from 'react';

interface Flake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  isGold: boolean;
}

const FLAKES: Flake[] = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(i * 3.4 + (i % 5) * 1.9) % 98}%`,
  size: 4.5 + (i % 4) * 2.2,
  duration: `${10 + (i % 7) * 2.2}s`,
  delay: `${-(i * 1.15)}s`,
  opacity: 0.35 + (i % 4) * 0.14,
  isGold: i % 4 === 0,
}));

export const SnowfallOverlay: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-[1]"
      aria-hidden="true"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="animate-snowfall absolute top-0 rounded-full"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            backgroundColor: flake.isGold
              ? `rgba(217, 119, 6, ${flake.opacity * 0.7})`
              : `rgba(255, 255, 255, ${Math.min(0.95, flake.opacity + 0.35)})`,
            boxShadow: flake.isGold
              ? '0 0 8px rgba(217, 119, 6, 0.32)'
              : '0 0 6px rgba(212, 198, 173, 0.75)',
          }}
        />
      ))}
    </div>
  );
};
