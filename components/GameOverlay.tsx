import React from 'react';
import { GameStatus } from '../types';

interface Props {
  status: GameStatus;
  score: number;
  highScore: number;
  onStart: () => void;
}

const GameOverlay: React.FC<Props> = ({ status, score, highScore, onStart }) => {
  if (status === GameStatus.PLAYING) return null;

  return (
    <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] flex items-center justify-center z-50">
      {/* "Sticky Note" container */}
      <div className="bg-[#fef3c7] w-64 md:w-80 p-6 shadow-lg transform rotate-1 border-b-4 border-r-4 border-black/10 relative">
        {/* Tape effect */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-white/40 rotate-1"></div>
        
        <div className="text-center font-display text-slate-800">
          {status === GameStatus.MENU ? (
            <>
              <h2 className="text-3xl font-bold mb-4">Ready to Fly?</h2>
              <p className="font-handwriting text-slate-600 mb-6 text-lg leading-6">
                Tap space or click to glide. Dodge the red scribbles!
              </p>
              <button 
                onClick={onStart}
                className="group relative inline-block focus:outline-none"
              >
                <span className="absolute inset-0 translate-x-1 translate-y-1 bg-slate-800 transition-transform group-hover:translate-x-1.5 group-hover:translate-y-1.5 rounded-sm"></span>
                <span className="relative inline-block px-8 py-3 bg-white border-2 border-slate-800 font-bold uppercase tracking-wider text-sm rounded-sm group-active:translate-y-0.5">
                  Start Drawing
                </span>
              </button>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold mb-2 text-red-500">Ouch!</h2>
              <p className="font-handwriting text-slate-600 mb-4">You hit a scribble.</p>
              
              <div className="flex justify-between border-t border-slate-400/30 pt-4 mb-6">
                <div className="text-left">
                  <div className="text-xs text-slate-500 uppercase">Score</div>
                  <div className="text-2xl font-bold">{score}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 uppercase">Best</div>
                  <div className="text-2xl font-bold">{highScore}</div>
                </div>
              </div>

              <button 
                onClick={onStart}
                className="group relative inline-block focus:outline-none w-full"
              >
                <span className="absolute inset-0 translate-x-1 translate-y-1 bg-slate-800 transition-transform group-hover:translate-x-1.5 group-hover:translate-y-1.5 rounded-sm"></span>
                <span className="relative block px-8 py-3 bg-white border-2 border-slate-800 font-bold uppercase tracking-wider text-sm rounded-sm group-active:translate-y-0.5">
                  Try Again
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameOverlay;