import React, { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { Pricing } from './components/Pricing';
import { Studio } from './components/Studio';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('home');

  const renderContent = () => {
    switch (currentPage) {
      case 'studio':
        return <Studio />;
      default:
        return (
          <main>
            <Hero onStart={() => setCurrentPage('studio')} />
            <Features />
            <Pricing />
            <footer className="bg-slate-950 border-t border-slate-900 py-12">
              <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} ClickMagnet AI. All rights reserved.</p>
              </div>
            </footer>
          </main>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {currentPage !== 'studio' && (
        <Header currentPage={currentPage} onNavigate={setCurrentPage} />
      )}
      
      {/* In Studio mode, the header is simpler or handled within Studio, but for consistency we can show a minimal header or just the studio layout. 
          The provided design implies a full screen app for studio. 
          Let's include the header always but conditionally style or behave if needed. 
          Actually, Studio has its own layout in the component, so we conditionally render header only for landing pages 
          OR we keep header and just change content below. 
          Let's keep Header for Landing, and let Studio handle its own top bar to maximize space.
      */}
      
      {currentPage === 'studio' && (
        // Minimal header for studio to go back home
        <div className="fixed top-0 left-0 right-0 z-50 h-16 px-4 bg-slate-950/80 backdrop-blur border-b border-slate-800 flex items-center justify-between">
           <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => setCurrentPage('home')}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="font-bold text-white">C</span>
            </div>
            <span className="text-xl font-bold text-white hidden sm:block">ClickMagnet</span>
          </div>
          <button 
            onClick={() => setCurrentPage('home')}
            className="text-sm text-gray-400 hover:text-white"
          >
            Exit Studio
          </button>
        </div>
      )}

      {renderContent()}
    </div>
  );
};

export default App;