import React, { useState } from 'react';
import { HLogo } from './HLogo';
import { ArrowRight } from './Icons';

interface LandingPageProps {
  onEnter: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const [exiting, setExiting] = useState(false);

  const handleYes = () => {
    setExiting(true);
    setTimeout(onEnter, 800);
  };

  const handleNo = () => {
    window.location.href = 'https://google.com';
  };

  return (
    <div className={`relative h-screen w-full overflow-hidden bg-heaven-bg flex flex-col items-center justify-center transition-opacity duration-1000 ${exiting ? 'opacity-0' : 'opacity-100'}`}>
      
      {/* Background Image & Overlay Layer */}
      <div className="absolute inset-0 z-0 bg-heaven-bg">
         {/* Heavenly Golden Clouds Background */}
         <img 
            src="landingui.png" 
            alt="Heavenly Clouds" 
            className="w-full h-full object-cover animate-breathe"
         />
         {/* Gradient Overlay for Text Readability - Lighter at top, darker at bottom */}
         <div className="absolute inset-0 bg-gradient-to-b from-heaven-bg/20 via-heaven-bg/60 to-heaven-bg z-10" />
         {/* Noise texture for film grain effect */}
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay z-10"></div>
      </div>

      <div className="z-20 flex flex-col items-center max-w-2xl px-6 text-center space-y-12">
        
        {/* Header */}
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-3 justify-center mb-6">
                <HLogo className="w-10 h-10 drop-shadow-[0_0_25px_rgba(251,191,36,0.4)]" />
                <span className="text-sm font-mono tracking-widest uppercase text-heaven-text/90 drop-shadow-md">Agentic Construction</span>
            </div>
        </div>

        {/* Main Question */}
        <div className="space-y-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <h1 className="text-5xl md:text-7xl font-serif text-white tracking-tight leading-tight drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"> 
              Do you believe?
            </h1>
            <p className="text-heaven-text/80 text-lg font-light max-w-md mx-auto leading-relaxed drop-shadow-md">
              There's a place where every dev wants to be, a world where code writes itself and infrastructure is conjured from thought. Ask and ye shall receive.
            </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-6 animate-slide-up" style={{ animationDelay: '0.6s' }}>
             <button 
                onClick={handleYes}
                className="group relative px-8 py-3 bg-white text-black rounded-full font-medium hover:bg-heaven-accent transition-all hover:scale-105 active:scale-95 flex items-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
             >
                <span>Yes, I believe</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
             </button>
             
             <button 
                onClick={handleNo}
                className="px-8 py-3 text-heaven-text/60 hover:text-white transition-colors font-medium text-sm drop-shadow-sm"
             >
                No
             </button>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 text-heaven-muted/40 text-xs font-mono uppercase tracking-widest animate-fade-in z-20 mix-blend-plus-lighter">
        NullShot Architecture • v0.9.2-beta
      </div>
    </div>
  );
};