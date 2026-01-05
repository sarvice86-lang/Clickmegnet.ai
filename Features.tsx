import React from 'react';
import { Wand2, Layout, Users, BarChart3, Clock, Lock } from 'lucide-react';

export const Features: React.FC = () => {
  const features = [
    {
      icon: Wand2,
      title: "AI Thumbnail Generator",
      description: "Describe what you want, and our advanced AI creates 4 variations in seconds. No design skills needed."
    },
    {
      icon: Layout,
      title: "Viral Templates",
      description: "Access a library of proven, high-CTR layouts used by top creators like MrBeast and Ali Abdaal."
    },
    {
      icon: Users,
      title: "Face Integration",
      description: "Upload your selfie and instantly place yourself into any scenario or reaction shot seamlessly."
    },
    {
      icon: BarChart3,
      title: "Title & SEO Helper",
      description: "Don't just get images. Get matching titles and tags that are optimized for the YouTube algorithm."
    },
    {
      icon: Clock,
      title: "Batch Creation",
      description: "Generate thumbnails for your entire backlog of videos at once. Save hours of work."
    },
    {
      icon: Lock,
      title: "Commercial Rights",
      description: "You own 100% of the images you generate. Use them freely on YouTube, social media, or ads."
    }
  ];

  return (
    <section id="features" className="py-24 bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-base font-semibold text-indigo-400 tracking-wide uppercase">Features</h2>
          <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
            Everything you need to go viral
          </p>
          <p className="mt-4 max-w-2xl text-xl text-gray-400 mx-auto">
            A complete toolkit designed specifically for content creators who want to grow faster.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="relative p-8 bg-slate-800/50 border border-slate-700/50 rounded-2xl hover:bg-slate-800 transition-colors duration-300">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="w-12 h-12 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};