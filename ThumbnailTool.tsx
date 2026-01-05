import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Download, RefreshCw, Upload, X, Loader2, Smartphone, Monitor, Maximize2, Wand2 } from 'lucide-react';
import { generateThumbnail } from '../services/geminiService';

interface ThumbnailToolProps {
  onCreditUse: () => void;
  credits: number;
  onEditImage?: (imageUrl: string) => void;
}

const STYLES = [
  { id: 'realistic', label: 'Hyper Realistic', emoji: '📸' },
  { id: 'cartoon', label: '3D Cartoon', emoji: '🎨' },
  { id: 'anime', label: 'Anime Style', emoji: '🗾' },
  { id: 'minimalist', label: 'Minimalist', emoji: '✨' },
  { id: 'horror', label: 'Dark/Horror', emoji: '👻' },
  { id: 'gaming', label: 'Gaming/Neon', emoji: '🎮' },
];

export const ThumbnailTool: React.FC<ThumbnailToolProps> = ({ onCreditUse, credits, onEditImage }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('realistic');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Limit to 2MB to prevent XHR errors with large payloads
      if (file.size > 2 * 1024 * 1024) {
        setError("Image size too large. Max 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    if (credits <= 0) {
      setError("Insufficient credits. Please upgrade.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateThumbnail(prompt, selectedStyle, aspectRatio, uploadedImage || undefined);
      setGeneratedImage(result);
      onCreditUse();
    } catch (err: any) {
      console.error(err);
      let errorMessage = "Failed to generate thumbnail. Please try again.";
      if (err.message) {
         errorMessage = err.message;
      }
      setError(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
        {/* Controls Sidebar */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-6 flex flex-col h-full overflow-y-auto">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center">
            <ImageIcon className="w-5 h-5 mr-2 text-indigo-400" />
            Config
          </h3>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Topic / Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Surprised man looking at a flying car in a cyberpunk city..."
                className="w-full h-32 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Aspect Ratio
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setAspectRatio('16:9')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                    aspectRatio === '16:9'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                      : 'bg-slate-800 border-slate-700 text-gray-400 hover:bg-slate-700'
                  }`}
                >
                  <Monitor className="w-6 h-6 mb-2" />
                  <span className="text-xs font-medium">YouTube (16:9)</span>
                </button>
                <button
                  onClick={() => setAspectRatio('9:16')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                    aspectRatio === '9:16'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                      : 'bg-slate-800 border-slate-700 text-gray-400 hover:bg-slate-700'
                  }`}
                >
                  <Smartphone className="w-6 h-6 mb-2" />
                  <span className="text-xs font-medium">Shorts (9:16)</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Art Style
              </label>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      selectedStyle === style.id
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-gray-400 hover:bg-slate-700'
                    }`}
                  >
                    <span className="mr-2">{style.emoji}</span>
                    <span className="text-sm font-medium">{style.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Reference Face (Optional)
              </label>
              {uploadedImage ? (
                <div className="relative group rounded-xl overflow-hidden border border-slate-700">
                  <img src={uploadedImage} alt="Ref" className="w-full h-32 object-cover" />
                  <button 
                    onClick={() => setUploadedImage(null)}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group"
                >
                  <Upload className="w-8 h-8 text-gray-500 group-hover:text-indigo-400 mb-2" />
                  <span className="text-xs text-gray-500 group-hover:text-gray-300">Upload Selfie</span>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                </div>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt}
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 w-5 h-5" />
                  Generate ({credits} left)
                </>
              )}
            </button>
            
            {error && (
               <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                 {error}
               </div>
            )}
          </div>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 flex flex-col relative overflow-hidden bg-slate-900/50">
          {!generatedImage ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40">
              <div className="w-24 h-24 rounded-3xl bg-slate-800 mb-6 flex items-center justify-center">
                <ImageIcon className="w-10 h-10 text-slate-500" />
              </div>
              <h3 className="text-xl font-medium text-white mb-2">Ready to Create</h3>
              <p className="text-gray-400 max-w-sm">
                Enter a prompt on the left to generate your first viral thumbnail.
              </p>
              
              <div className="grid grid-cols-2 gap-4 mt-12 w-full max-w-md opacity-50">
                <div className="aspect-video bg-slate-800 rounded-lg"></div>
                <div className="aspect-video bg-slate-800 rounded-lg"></div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full animate-fade-in">
              <div className="flex-1 flex items-center justify-center relative bg-slate-950/50 rounded-xl overflow-hidden border border-slate-800 group">
                <img 
                  src={generatedImage} 
                  alt="Generated Thumbnail"
                  className="w-full h-full object-contain shadow-2xl"
                />
                
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <a 
                    href={generatedImage} 
                    download={`clickmagnet-${Date.now()}.png`}
                    className="p-4 bg-white text-slate-900 rounded-full hover:scale-110 transition-transform font-bold flex items-center shadow-xl"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download
                  </a>
                  <button 
                    onClick={() => setIsZoomed(true)}
                    className="p-4 bg-white/20 backdrop-blur text-white rounded-full hover:bg-white/30 transition-colors"
                  >
                    <Maximize2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                   <p className="text-sm text-gray-400">Generated with {selectedStyle} style</p>
                </div>
                {/* Edit Button Removed */}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox for Zoom */}
      {isZoomed && generatedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
          <button 
            onClick={() => setIsZoomed(false)}
            className="absolute top-6 right-6 p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img 
            src={generatedImage} 
            alt="Full view" 
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}
    </>
  );
};