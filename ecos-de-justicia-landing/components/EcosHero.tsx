import React, { useState } from 'react';
import { Image as ImageIcon, MousePointer2 } from 'lucide-react';
import EcosHeroScene from './EcosHeroScene';

export default function EcosHero() {
  // Hardcoded URLs as configuration inputs are removed
  const [logoUrl] = useState<string>('https://hjgftplggwggvtxkywaz.supabase.co/storage/v1/object/sign/ECOS%20DE%20JUSTICIA%20WEB/logos_ecos_de_justicia.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wZWEzY2Q3NC1mZjJjLTQxODgtYmY1Yy0wZDFjMDM2ZDZiMDAiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJFQ09TIERFIEpVU1RJQ0lBIFdFQi9sb2dvc19lY29zX2RlX2p1c3RpY2lhLnBuZyIsImlhdCI6MTc2ODUxODQ2NiwiZXhwIjoxNzczNzAyNDY2fQ.ZP9sczVn9ANhOyukCHjm43GPJI0fI15_-_AaxqqDD3Y');
  const [micUrl] = useState<string>('https://hjgftplggwggvtxkywaz.supabase.co/storage/v1/object/sign/ECOS%20DE%20JUSTICIA%20WEB/microfrono_ecos.webp?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wZWEzY2Q3NC1mZjJjLTQxODgtYmY1Yy0wZDFjMDM2ZDZiMDAiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJFQ09TIERFIEpVU1RJQ0lBIFdFQi9taWNyb2Zyb25vX2Vjb3Mud2VicCIsImlhdCI6MTc2ODUxODkyMCwiZXhwIjoxNzczNzAyOTIwfQ.-0w4Iuv7jMGjwHAmTOui1cf4F3pg9qcL4HWJuSndjTk');

  return (
    <div className="relative w-full h-screen bg-[#0a0f0c] overflow-hidden selection:bg-ecos-green-accent selection:text-white">
      {/* Three.js Canvas */}
      <EcosHeroScene />
      
      {/* Content Overlay */}
      {/* Increased bottom padding to lift CTA higher (pb-24 md:pb-32) */}
      <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between items-center pt-2 pb-24 md:pt-4 md:pb-32">
        
        {/* 1. LOGO (Top) - Larger, perfectly centered relative to width */}
        <div className="relative z-20 animate-fade-in opacity-0 w-full flex justify-center items-center px-4" style={{ animationDelay: '0.5s' }}>
          {logoUrl ? (
             <img 
               src={logoUrl} 
               alt="ECOS DE JUSTICIA" 
               // Increased height significantly: h-40 md:h-60
               className="h-40 md:h-60 w-auto max-w-full object-contain drop-shadow-[0_0_35px_rgba(197,160,89,0.3)] transition-all duration-700" 
             />
          ) : (
            <h1 className="text-4xl md:text-6xl font-display font-medium tracking-[0.1em] text-[#e8e6e0] text-center drop-shadow-2xl">
              ECOS DE JUSTICIA
            </h1>
          )}
        </div>

        {/* 2. MICROPHONE (Center) - Main Visual */}
        {/* Adjusted vertical spacing/flex to ensure logo above is centered relative to this if viewed as a column, 
            but strictly speaking they are flex items. `items-center` on parent handles horizontal centering. */}
        <div className="relative z-10 flex-grow flex items-center justify-center w-full max-h-[45vh] animate-fade-in opacity-0" style={{ animationDelay: '0.8s' }}>
           {/* Atmospheric Glows behind Mic */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vh] h-[60vh] bg-ecos-green-light/10 blur-[100px] rounded-full mix-blend-screen pointer-events-none"></div>
           
           {micUrl ? (
             <img 
               src={micUrl} 
               alt="Microphone Scales"
               className="h-full w-auto object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
             />
           ) : (
             <div className="w-64 h-64 border border-white/10 rounded-full flex items-center justify-center bg-white/5 backdrop-blur-sm">
               <ImageIcon className="text-white/20" size={48} />
             </div>
           )}
        </div>

        {/* 3. TEXT CONTENT & BUTTON (Bottom) */}
        <div className="relative z-20 flex flex-col items-center gap-8 w-full px-4">
          
          <div className="text-center space-y-5 animate-fade-in opacity-0" style={{ animationDelay: '1.8s' }}>
            {/* Minimalist Header */}
            <h2 className="text-[10px] md:text-xs font-sans font-light tracking-[0.5em] text-ecos-gold/80 uppercase">
              Próximamente
            </h2>
            
            {/* Minimalist Divider */}
            <div className="h-[1px] w-8 bg-ecos-gold/30 mx-auto"></div>
            
            {/* Minimalist Body */}
            <p className="text-sm md:text-lg font-serif italic font-light tracking-wider text-ecos-gold/80 max-w-lg mx-auto leading-relaxed antialiased">
              El ruido grita, la claridad con argumentos explica
            </p>
          </div>

          <div className="relative animate-fade-in opacity-0 mt-2" style={{ animationDelay: '2.2s' }}>
            {/* CTA Button - Larger and more prominent */}
            <button className="pointer-events-auto group relative px-10 py-4 rounded-full 
              border border-white/10
              bg-[#0a0f0c]/70 backdrop-blur-md
              text-xs md:text-sm tracking-[0.25em] uppercase text-ecos-text
              hover:bg-white/5 hover:border-ecos-gold/40 hover:text-white
              transition-all duration-700 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
            >
              <span className="relative z-10 font-medium">
                Mueve el Cursor
              </span>
              {/* Subtle Glow on Hover */}
              <span className="absolute inset-0 rounded-full bg-ecos-gold/10 blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-700"></span>
            </button>

            {/* Arrow Icon - Positioned to point AT the CTA (Right side, pointing Left/Up-Left) */}
            <div className="absolute -right-12 top-1/2 -translate-y-1/2 animate-wander opacity-80 pointer-events-none hidden md:block">
              {/* Default cursor points top-left. We place it on the right so it points towards the button. */}
              <MousePointer2 className="w-6 h-6 text-ecos-gold drop-shadow-[0_0_10px_rgba(197,160,89,0.5)]" fill="currentColor" />
            </div>
          </div>
        
        </div>

      </div>
    </div>
  );
}