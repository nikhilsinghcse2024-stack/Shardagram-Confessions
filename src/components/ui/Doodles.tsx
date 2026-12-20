import React from 'react';

interface WavyUnderlineProps {
  className?: string;
}

export const WavyUnderline: React.FC<WavyUnderlineProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 260 18"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`w-full h-3.5 block ${className}`}
  >
    <path
      d="M4 11C22 3 40 16 62 9C84 2 104 15 128 8C152 1 174 15 198 8C222 1 240 13 256 7"
      stroke="var(--accent)"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface StarDoodleProps {
  fill?: string;
  size?: number;
  className?: string;
}

export const StarDoodle: React.FC<StarDoodleProps> = ({
  fill = '#FFD9C7',
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M24 4C25.6 15.6 32.4 22.4 44 24C32.4 25.6 25.6 32.4 24 44C22.4 32.4 15.6 25.6 4 24C15.6 22.4 22.4 15.6 24 4Z"
      fill={fill}
      stroke="var(--ink)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

interface CircleDoodleProps {
  fill?: string;
  size?: number;
  className?: string;
}

export const CircleDoodle: React.FC<CircleDoodleProps> = ({
  fill = '#E3D9FF',
  size = 36,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle
      cx="20"
      cy="20"
      r="16"
      fill={fill}
      stroke="var(--ink)"
      strokeWidth="2.5"
    />
    <circle cx="14" cy="14" r="2.2" fill="var(--ink)" opacity="0.22" />
  </svg>
);
