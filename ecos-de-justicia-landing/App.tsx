import React, { useEffect, useState } from 'react';
import EcosHero from './components/EcosHero';
import CustomCursor from './components/CustomCursor';

const App: React.FC = () => {
  // Simple loading state for smooth entrance
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Simulate loading assets
    const timer = setTimeout(() => {
      setLoaded(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`relative w-full min-h-screen bg-ecos-bg text-ecos-text overflow-hidden transition-opacity duration-1000 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
      <CustomCursor />
      <EcosHero />
    </div>
  );
};

export default App;