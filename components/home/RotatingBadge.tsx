'use client';

import React from 'react';

type Props = {
  label?: string;
  className?: string;
};

// Circular rotating badge — SVG text on a circular path, spins slowly.
export function RotatingBadge({ label = 'Scroll to discover', className = '' }: Props) {
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <div className="relative h-28 w-28 animate-[spin-slow_14s_linear_infinite]">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <defs>
            <path id="badge-circle" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
          </defs>
          <circle cx="50" cy="50" r="49" className="fill-saffron" />
          <text className="fill-paper font-body text-[10.5px] uppercase" style={{ letterSpacing: '0.22em' }}>
            <textPath href="#badge-circle">{label}</textPath>
          </text>
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="absolute inset-0 m-auto h-5 w-5 fill-none stroke-paper"
          strokeWidth="1.5"
        >
          <path d="M12 4v14m0 0l-5-5m5 5l5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
