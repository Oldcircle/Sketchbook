import React from 'react';
import SketchGame from './components/SketchGame';

const App: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-stone-100 relative overflow-hidden">
      {/* Background decoration: A desk surface */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]"></div>
      
      <div className="max-w-4xl w-full z-10 flex flex-col items-center gap-6">
        <header className="text-center space-y-2">
          <h1 className="text-5xl md:text-6xl font-display font-bold text-slate-800 tracking-tight transform -rotate-2">
            Sketchbook Soar
            <span className="text-blue-600 text-6xl">.</span>
          </h1>
          <p className="text-slate-500 text-xl font-handwriting">Don't hit the scribbles!</p>
        </header>

        <div className="w-full relative shadow-2xl rounded-sm overflow-hidden border-8 border-white bg-white transform rotate-1 transition-transform duration-700 hover:rotate-0">
          <SketchGame />
        </div>

        <footer className="text-slate-400 text-sm font-handwriting">
          Use <span className="font-bold text-slate-600 px-1 border border-slate-300 rounded mx-1">SPACE</span> or <span className="font-bold text-slate-600 px-1 border border-slate-300 rounded mx-1">CLICK</span> to fly up
        </footer>
      </div>
    </div>
  );
};

export default App;