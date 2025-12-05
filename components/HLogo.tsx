
import React from 'react';

export const HLogo: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FCD34D" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <path 
      d="M20 10 L40 10 L40 40 L60 30 L60 10 L80 10 L80 90 L60 90 L60 55 L40 65 L40 90 L20 90 Z" 
      fill="url(#goldGradient)" 
    />
  </svg>
);
