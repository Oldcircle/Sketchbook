import React from 'react';

export const PaperPlaneIcon = ({ width, height }: { width: number; height: number }) => (
  <svg width={width} height={height} viewBox="0 0 100 60" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600 drop-shadow-sm">
    {/* Outline resembling a rough ink sketch */}
    <path d="M2 30 L95 5 L60 55 L45 35 L2 30 Z" fill="rgba(37, 99, 235, 0.1)" />
    <path d="M95 5 L45 35" />
    <path d="M45 35 L55 45" strokeDasharray="4 2" className="opacity-50"/>
  </svg>
);

export const ScribbleIcon = ({ width, height, color, type }: { width: number; height: number; color: string; type: string }) => {
  // Generate a random-looking scribble path
  const isTop = type === 'scribble_top';
  
  return (
    <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth="2" className="drop-shadow-sm">
       {isTop ? (
         // Hanging vines/scribbles
         <path d="M10,0 Q30,50 50,20 T90,80" vectorEffect="non-scaling-stroke" />
       ) : (
         // Spiky ground scribbles
         <path d="M0,100 L20,10 L40,90 L60,20 L80,80 L100,0" vectorEffect="non-scaling-stroke" />
       )}
       {/* Fill with a chaotic pattern */}
       <path d="M5,5 L95,95 M95,5 L5,95" strokeWidth="1" strokeOpacity="0.5" />
    </svg>
  );
};

export const StarIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500 fill-yellow-100">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

export const CloudDoodle = ({ width, height }: { width: number; height: number }) => (
  <svg width={width} height={height} viewBox="0 0 100 60" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 45 Q5 30 20 20 Q30 5 50 10 Q70 0 85 20 Q100 30 90 45 Q80 55 60 50 Q40 60 10 45" strokeDasharray="3 3"/>
  </svg>
);