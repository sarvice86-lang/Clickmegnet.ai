import React from 'react';
import { Check } from 'lucide-react';

export const Pricing: React.FC = () => {
  return (
    <section id="pricing" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-indigo-900/10 -skew-y-3 transform origin-top-left pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-xl text-gray-400">
            Start for free, upgrade as you grow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="p-8 bg-slate-800/50 border border-slate-700 rounded-2xl flex flex-col">
            <h3 className="text-xl font-semibold text-white mb-2">Starter</h3>
            <div className="flex items-baseline mb-6">
              <span className="text-4xl font-bold text-white">$0</span>
              <span className="ml-2 text-gray-400">/month</span>
            </div>
            <p className="text-gray-400 mb-6">Perfect for trying out the power of AI.</p>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-center text-gray-300">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                5 Thumbnails / month
              </li>
              <li className="flex items-center text-gray-300">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                Standard Resolution
              </li>
              <li className="flex items-center text-gray-300">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                Basic Styles
              </li>
            </ul>
            <button className="w-full py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">
              Get Started
            </button>
          </div>

          {/* Pro Plan */}
          <div className="p-8 bg-slate-800 border-2 border-indigo-500 rounded-2xl flex flex-col relative transform md:-translate-y-4 shadow-2xl shadow-indigo-500/20">
            <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">POPULAR</div>
            <h3 className="text-xl font-semibold text-white mb-2">Creator Pro</h3>
            <div className="flex items-baseline mb-6">
              <span className="text-4xl font-bold text-white">$19</span>
              <span className="ml-2 text-gray-400">/month</span>
            </div>
            <p className="text-gray-400 mb-6">For serious YouTubers posting weekly.</p>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-center text-white">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                50 Thumbnails / month
              </li>
              <li className="flex items-center text-white">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                HD Resolution (1080p)
              </li>
              <li className="flex items-center text-white">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                Face Upload / Persona
              </li>
              <li className="flex items-center text-white">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                Title Generator
              </li>
            </ul>
            <button className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold transition-colors shadow-lg shadow-indigo-500/25">
              Upgrade to Pro
            </button>
          </div>

          {/* Agency Plan */}
          <div className="p-8 bg-slate-800/50 border border-slate-700 rounded-2xl flex flex-col">
            <h3 className="text-xl font-semibold text-white mb-2">Agency</h3>
            <div className="flex items-baseline mb-6">
              <span className="text-4xl font-bold text-white">$49</span>
              <span className="ml-2 text-gray-400">/month</span>
            </div>
            <p className="text-gray-400 mb-6">For teams and high-volume creators.</p>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-center text-gray-300">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                Unlimited Thumbnails
              </li>
              <li className="flex items-center text-gray-300">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                4K Ultra HD
              </li>
              <li className="flex items-center text-gray-300">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                Priority Support
              </li>
              <li className="flex items-center text-gray-300">
                <Check className="w-5 h-5 text-indigo-400 mr-3" />
                Commercial License
              </li>
            </ul>
            <button className="w-full py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">
              Contact Sales
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};