import React, { useEffect, useRef } from 'react';

const CustomCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Smooth lerp for the outer circle
    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;

    const moveCursor = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Instant update for the dot
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      }
    };

    const animate = () => {
      // Lerp logic for smooth trailing effect
      const dx = mouseX - cursorX;
      const dy = mouseY - cursorY;
      
      cursorX += dx * 0.15;
      cursorY += dy * 0.15;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
      }
      
      requestAnimationFrame(animate);
    };
    
    const animId = requestAnimationFrame(animate);

    const handleMouseDown = () => {
      if (cursorRef.current) {
        cursorRef.current.classList.add('scale-75');
      }
    };

    const handleMouseUp = () => {
      if (cursorRef.current) {
        cursorRef.current.classList.remove('scale-75');
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <>
      <div 
        ref={cursorRef} 
        className="fixed top-0 left-0 w-[24px] h-[24px] border border-[#3d5a45] rounded-full pointer-events-none z-[9999] transition-transform duration-100 ease-out -ml-[12px] -mt-[12px] mix-blend-difference hidden md:block" 
      />
      <div 
        ref={dotRef} 
        className="fixed top-0 left-0 w-[4px] h-[4px] bg-[#C5A059] rounded-full pointer-events-none z-[9999] -ml-[2px] -mt-[2px] hidden md:block" 
      />
    </>
  );
};

export default CustomCursor;