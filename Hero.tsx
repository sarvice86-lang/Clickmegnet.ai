import React from 'react';
import { ArrowRight, Play, Zap, Image as ImageIcon, Sparkles } from 'lucide-react';

interface HeroProps {
  onStart: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStart }) => {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/20 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-30 text-center">
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
          Create <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Click-Magnetic</span> <br className="hidden md:block"/>
          Thumbnails with AI
        </h1>

        <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-400 mb-10">
          Stop struggling with Photoshop. Generate high-CTR YouTube thumbnails and viral titles in seconds. 
          Just describe it, and our AI does the rest.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-30">
          <button 
            onClick={onStart}
            className="group relative inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white transition-all duration-200 bg-indigo-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 shadow-lg shadow-indigo-500/30"
          >
            <div className="absolute -inset-3 transition-all duration-1000 opacity-30 bg-gradient-to-r from-[#44BCFF] via-[#FF44EC] to-[#FF675E] rounded-xl blur-lg group-hover:opacity-100 group-hover:-inset-1 group-hover:duration-200 animate-tilt"></div>
            <span className="relative flex items-center">
              Generate Thumbnail Free
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
          
          <button className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-gray-300 transition-all duration-200 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-600">
            <Play className="mr-2 w-5 h-5" />
            Watch Demo
          </button>
        </div>

        {/* Feature Grid Mini */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left max-w-4xl mx-auto relative z-30">
          {[
            { icon: Zap, title: "30-Second Generation", desc: "From prompt to pixel-perfect image instantly." },
            { icon: ImageIcon, title: "Style Consistency", desc: "Maintain your channel's branding effortlessly." },
            { icon: Sparkles, title: "Title Optimizer", desc: "Get AI-generated titles that boost clicks." }
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-2xl bg-slate-900/60 border border-white/10 backdrop-blur-md hover:bg-slate-800/80 transition-all duration-300 hover:-translate-y-1 shadow-lg">
              <item.icon className="w-8 h-8 text-indigo-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};