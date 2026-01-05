import React, { useState } from 'react';
import { Type, Copy, Check, Loader2, Sparkles } from 'lucide-react';
import { generateTitles } from '../services/geminiService';

interface TitleToolProps {
  onCreditUse: () => void;
  credits: number;
}

const TONES = [
  'Clickbait / Hype',
  'Professional / Educational',
  'Funny / Humorous',
  'Shocking / Controversial',
  'Question / Mystery'
];

export const TitleTool: React.FC<TitleToolProps> = ({ onCreditUse, credits }) => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState(TONES[0]);
  const [titles, setTitles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const results = await generateTitles(topic, tone);
      setTitles(results);
      onCreditUse();
    } catch (e) {
      console.error(e);
      alert('Failed to generate titles');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto h-full">
      <div className="glass-panel p-8 rounded-2xl mb-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
          <Type className="w-6 h-6 mr-3 text-indigo-400" />
          Viral Title Generator
        </h2>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="What is your video about? (e.g. Minecraft Speedrun)"
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none min-w-[200px]"
          >
            {TONES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <button
            onClick={handleGenerate}
            disabled={loading || !topic}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center min-w-[140px]"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Generate'}
          </button>
        </div>

        {titles.length > 0 && (
          <div className="space-y-3 animate-fade-in mt-8">
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-4">Generated Results</h3>
            {titles.map((title, idx) => (
              <div 
                key={idx}
                className="group flex items-center justify-between p-4 bg-slate-800/50 border border-slate-700 hover:border-indigo-500/50 rounded-xl transition-all hover:bg-slate-800"
              >
                <span className="text-lg text-white font-medium">{title}</span>
                <button
                  onClick={() => handleCopy(title, idx)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-4"
                  title="Copy to clipboard"
                >
                  {copiedIndex === idx ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            ))}
          </div>
        )}

        {titles.length === 0 && !loading && (
           <div className="text-center py-12 border-2 border-dashed border-slate-700/50 rounded-xl mt-6">
              <Sparkles className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-gray-500">Enter a topic above to generate click-worthy titles.</p>
           </div>
        )}
      </div>
    </div>
  );
};