import React, { useState, useRef, useEffect } from 'react';
import { Wand2, Upload, Download, Undo2, Image as ImageIcon, Type, Palette, Move, Plus, Trash2, Layers, Loader2 } from 'lucide-react';
import { editImage } from '../services/geminiService';
import { TextLayer } from '../types';

interface EditorToolProps {
  initialImage: string | null;
  onCreditUse: () => void;
  credits: number;
}

const FONTS = [
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Impact', value: 'Impact, sans-serif' },
  { name: 'Arial', value: 'Arial, sans-serif' },
  { name: 'Helvetica', value: 'Helvetica, sans-serif' },
  { name: 'Verdana', value: 'Verdana, sans-serif' },
  { name: 'Trebuchet MS', value: '"Trebuchet MS", sans-serif' },
  { name: 'Times New Roman', value: '"Times New Roman", serif' },
  { name: 'Georgia', value: 'Georgia, serif' },
  { name: 'Garamond', value: 'Garamond, serif' },
  { name: 'Courier New', value: '"Courier New", monospace' },
  { name: 'Brush Script', value: '"Brush Script MT", cursive' },
  { name: 'Comic Sans', value: '"Comic Sans MS", cursive' },
];

const COLORS = [
  '#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', 
  '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080'
];

export const EditorTool: React.FC<EditorToolProps> = ({ initialImage, onCreditUse, credits }) => {
  const [sourceImage, setSourceImage] = useState<string | null>(initialImage);
  const [layers, setLayers] = useState<TextLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  
  // AI Edit State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'TEXT' | 'AI'>('TEXT');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialImage) {
      setSourceImage(initialImage);
      setLayers([]);
      setSelectedLayerId(null);
    }
  }, [initialImage]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("Image size too large. Max 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setLayers([]);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const addTextLayer = () => {
    const newLayer: TextLayer = {
      id: Date.now().toString(),
      text: 'New Text',
      x: 50,
      y: 50,
      fontSize: 48,
      fontFamily: 'Impact, sans-serif',
      color: '#FFFFFF',
      fontWeight: 'bold',
      shadow: true,
      shadowColor: '#000000',
      outline: false,
      outlineColor: '#000000',
      outlineWidth: 2
    };
    setLayers([...layers, newLayer]);
    setSelectedLayerId(newLayer.id);
    setActiveMode('TEXT');
  };

  const updateLayer = (id: string, updates: Partial<TextLayer>) => {
    setLayers(layers.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const deleteLayer = (id: string) => {
    setLayers(layers.filter(l => l.id !== id));
    if (selectedLayerId === id) setSelectedLayerId(null);
  };

  const handleAiEdit = async () => {
    if (!sourceImage || !aiPrompt) return;
    if (credits <= 0) {
      setError("Insufficient credits.");
      return;
    }
    setIsProcessingAI(true);
    setError(null);
    try {
      const newImage = await editImage(sourceImage, aiPrompt);
      setSourceImage(newImage);
      setAiPrompt('');
      onCreditUse();
    } catch (err: any) {
      setError(err.message || "AI Edit failed.");
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleDownload = () => {
    if (!sourceImage || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw background
      ctx?.drawImage(img, 0, 0);
      
      // Draw text layers
      layers.forEach(layer => {
        if (!ctx) return;
        const x = (layer.x / 100) * canvas.width;
        const y = (layer.y / 100) * canvas.height;
        
        const scaleFactor = canvas.width / 800; 
        const fontSize = layer.fontSize * scaleFactor;

        ctx.font = `${layer.fontWeight} ${fontSize}px ${layer.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 1. Draw Shadow
        // If shadow is enabled, we apply it. 
        // Note: Canvas shadow applies to whatever is drawn next. 
        // If we have an outline, we might want shadow on the outline.
        if (layer.shadow) {
            ctx.shadowColor = layer.shadowColor;
            ctx.shadowBlur = 4;
            ctx.shadowOffsetX = 4;
            ctx.shadowOffsetY = 4;
        } else {
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
        }

        // 2. Draw Outline (Stroke)
        if (layer.outline) {
            ctx.lineWidth = layer.outlineWidth * scaleFactor;
            ctx.strokeStyle = layer.outlineColor;
            ctx.lineJoin = 'round';
            ctx.miterLimit = 2;
            ctx.strokeText(layer.text, x, y);
            
            // Turn off shadow for the fill if it was applied to the stroke, 
            // otherwise the fill will also cast a shadow on top of the stroke.
            // However, usually for text we want the whole shape to cast a shadow.
            // If we keep shadow on, the fill will cast a shadow over the stroke's inside.
            // It's cleaner to reset shadow for fill if outline took the shadow.
            // But if we want the fill to have depth inside the stroke... 
            // Let's keep it simple: Shadow applies to the "block" of text.
            // Since stroke is drawn first (behind), it takes the shadow.
        }

        // 3. Draw Fill
        // We reset shadow if we don't want the fill to double-cast shadow or cast shadow on the stroke.
        // For standard "Drop Shadow" look, having the stroke cast it is enough.
        if (layer.outline && layer.shadow) {
            ctx.shadowColor = 'transparent'; 
        }

        ctx.fillStyle = layer.color;
        ctx.fillText(layer.text, x, y);
        
        // Reset Context
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      });
      
      const link = document.createElement('a');
      link.download = `clickmagnet-studio-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    
    img.src = sourceImage;
  };

  const selectedLayer = layers.find(l => l.id === selectedLayerId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Sidebar Controls */}
      <div className="lg:col-span-1 glass-panel rounded-2xl p-6 flex flex-col h-full overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white flex items-center">
            <Layers className="w-5 h-5 mr-2 text-indigo-400" />
            Studio Tools
            </h3>
        </div>

        {!sourceImage ? (
           <div 
             onClick={() => fileInputRef.current?.click()}
             className="flex-1 border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-500/5 transition-all text-gray-400 group min-h-[300px]"
           >
             <Upload className="w-10 h-10 text-indigo-400 mb-4 group-hover:scale-110 transition-transform" />
             <p className="font-medium text-white">Upload Image</p>
             <p className="text-xs mt-2">to start editing</p>
             <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
           </div>
        ) : (
          <div className="flex-1 flex flex-col">
            {/* Mode Switcher */}
            <div className="flex p-1 bg-slate-800 rounded-lg mb-6">
                <button 
                    onClick={() => setActiveMode('TEXT')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeMode === 'TEXT' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                >
                    Text & Overlay
                </button>
                <button 
                    onClick={() => setActiveMode('AI')}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeMode === 'AI' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                >
                    AI Magic
                </button>
            </div>

            {/* TEXT MODE */}
            {activeMode === 'TEXT' && (
                <div className="space-y-6 animate-fade-in">
                    <button 
                        onClick={addTextLayer}
                        className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium flex items-center justify-center transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Text Layer
                    </button>

                    {selectedLayer ? (
                        <div className="space-y-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-indigo-400 uppercase">Editing Layer</span>
                                <button onClick={() => deleteLayer(selectedLayer.id)} className="text-red-400 hover:text-red-300">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Content</label>
                                <input 
                                    type="text" 
                                    value={selectedLayer.text}
                                    onChange={(e) => updateLayer(selectedLayer.id, { text: e.target.value })}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-gray-400 block mb-1">Font</label>
                                    <select 
                                        value={selectedLayer.fontFamily}
                                        onChange={(e) => updateLayer(selectedLayer.id, { fontFamily: e.target.value })}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-2 text-white text-xs"
                                    >
                                        {FONTS.map(f => <option key={f.name} value={f.value}>{f.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 block mb-1">Size ({selectedLayer.fontSize}px)</label>
                                    <input 
                                        type="range" 
                                        min="12" 
                                        max="200" 
                                        value={selectedLayer.fontSize}
                                        onChange={(e) => updateLayer(selectedLayer.id, { fontSize: parseInt(e.target.value) })}
                                        className="w-full h-8"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-400 block mb-2">Color</label>
                                <div className="flex flex-wrap gap-2">
                                    {COLORS.map(c => (
                                        <button
                                            key={c}
                                            onClick={() => updateLayer(selectedLayer.id, { color: c })}
                                            className={`w-6 h-6 rounded-full border border-white/20 ${selectedLayer.color === c ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-900' : ''}`}
                                            style={{ backgroundColor: c }}
                                        />
                                    ))}
                                    <input 
                                        type="color" 
                                        value={selectedLayer.color}
                                        onChange={(e) => updateLayer(selectedLayer.id, { color: e.target.value })}
                                        className="w-6 h-6 rounded-full overflow-hidden bg-transparent cursor-pointer p-0 border-0"
                                    />
                                </div>
                            </div>

                            {/* Shadow Control */}
                            <div className="pt-2 border-t border-slate-700/50">
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-xs text-gray-400">Drop Shadow</label>
                                    <input 
                                        type="checkbox"
                                        checked={selectedLayer.shadow}
                                        onChange={(e) => updateLayer(selectedLayer.id, { shadow: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-600 text-indigo-600 focus:ring-indigo-500 bg-slate-700"
                                    />
                                </div>
                                
                                {selectedLayer.shadow && (
                                    <div className="mb-2">
                                        <label className="text-xs text-gray-500 block mb-2">Shadow Color</label>
                                        <div className="flex flex-wrap gap-2">
                                            {COLORS.map(c => (
                                                <button
                                                    key={c}
                                                    onClick={() => updateLayer(selectedLayer.id, { shadowColor: c })}
                                                    className={`w-5 h-5 rounded-full border border-white/20 ${selectedLayer.shadowColor === c ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-900' : ''}`}
                                                    style={{ backgroundColor: c }}
                                                />
                                            ))}
                                            <input 
                                                type="color" 
                                                value={selectedLayer.shadowColor}
                                                onChange={(e) => updateLayer(selectedLayer.id, { shadowColor: e.target.value })}
                                                className="w-5 h-5 rounded-full overflow-hidden bg-transparent cursor-pointer p-0 border-0"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Outline Control */}
                            <div className="pt-2 border-t border-slate-700/50">
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-xs text-gray-400">Text Outline</label>
                                    <input 
                                        type="checkbox"
                                        checked={selectedLayer.outline}
                                        onChange={(e) => updateLayer(selectedLayer.id, { outline: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-600 text-indigo-600 focus:ring-indigo-500 bg-slate-700"
                                    />
                                </div>
                                
                                {selectedLayer.outline && (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-xs text-gray-500 block mb-2">Outline Color</label>
                                            <div className="flex flex-wrap gap-2">
                                                {COLORS.map(c => (
                                                    <button
                                                        key={c}
                                                        onClick={() => updateLayer(selectedLayer.id, { outlineColor: c })}
                                                        className={`w-5 h-5 rounded-full border border-white/20 ${selectedLayer.outlineColor === c ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-900' : ''}`}
                                                        style={{ backgroundColor: c }}
                                                    />
                                                ))}
                                                <input 
                                                    type="color" 
                                                    value={selectedLayer.outlineColor}
                                                    onChange={(e) => updateLayer(selectedLayer.id, { outlineColor: e.target.value })}
                                                    className="w-5 h-5 rounded-full overflow-hidden bg-transparent cursor-pointer p-0 border-0"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500 block mb-1">Thickness ({selectedLayer.outlineWidth}px)</label>
                                            <input 
                                                type="range" 
                                                min="1" 
                                                max="10" 
                                                value={selectedLayer.outlineWidth}
                                                onChange={(e) => updateLayer(selectedLayer.id, { outlineWidth: parseInt(e.target.value) })}
                                                className="w-full h-6"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2 border-t border-slate-700/50">
                                <label className="text-xs text-gray-400 block mb-1">Position X / Y</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <input 
                                        type="range" min="0" max="100" 
                                        value={selectedLayer.x}
                                        onChange={(e) => updateLayer(selectedLayer.id, { x: parseInt(e.target.value) })}
                                    />
                                    <input 
                                        type="range" min="0" max="100" 
                                        value={selectedLayer.y}
                                        onChange={(e) => updateLayer(selectedLayer.id, { y: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 text-sm py-4">
                            Select a text layer on the canvas to edit styles.
                        </div>
                    )}
                </div>
            )}

            {/* AI MODE */}
            {activeMode === 'AI' && (
                <div className="space-y-4 animate-fade-in">
                    <div className="p-3 bg-indigo-900/20 border border-indigo-500/30 rounded-lg text-xs text-indigo-300">
                        <Wand2 className="w-3 h-3 inline mr-1" />
                        AI edits will flatten current text layers into the image.
                    </div>
                    <div>
                        <label className="text-sm text-gray-300 block mb-2">AI Instruction</label>
                        <textarea
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="e.g. Add rain, Make it cinematic, Remove background..."
                            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm resize-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <button
                        onClick={handleAiEdit}
                        disabled={isProcessingAI || !aiPrompt}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold transition-all"
                    >
                        {isProcessingAI ? <Loader2 className="animate-spin mx-auto" /> : 'Apply AI Edit'}
                    </button>
                    {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
                </div>
            )}
            
            <div className="mt-auto pt-6 border-t border-slate-700">
                <button
                    onClick={handleDownload}
                    className="w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold shadow-lg shadow-green-900/20 flex items-center justify-center transition-all"
                >
                    <Download className="w-5 h-5 mr-2" />
                    Download Final Image
                </button>
                <div className="mt-3 text-center">
                    <button onClick={() => { setSourceImage(null); setLayers([]); }} className="text-xs text-gray-500 hover:text-white">
                        Start Over
                    </button>
                </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Canvas Area */}
      <div className="lg:col-span-2 glass-panel rounded-2xl p-6 flex flex-col bg-slate-900/50 relative">
        <div className="flex-1 flex items-center justify-center overflow-hidden bg-slate-950/30 rounded-xl border border-slate-800 relative select-none">
            {!sourceImage ? (
                <div className="text-center opacity-30">
                    <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                    <p>No Image Loaded</p>
                </div>
            ) : (
                <div ref={containerRef} className="relative inline-block max-w-full max-h-full shadow-2xl">
                    <img 
                        src={sourceImage} 
                        alt="Workspace" 
                        className="max-w-full max-h-[70vh] object-contain pointer-events-none" 
                    />
                    
                    {/* Render Text Layers */}
                    {layers.map((layer) => (
                        <div
                            key={layer.id}
                            onClick={(e) => { e.stopPropagation(); setSelectedLayerId(layer.id); setActiveMode('TEXT'); }}
                            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-move hover:scale-[1.02] transition-transform ${selectedLayerId === layer.id ? 'border-2 border-dashed border-indigo-500 bg-indigo-500/10' : ''}`}
                            style={{
                                left: `${layer.x}%`,
                                top: `${layer.y}%`,
                                fontFamily: layer.fontFamily,
                                fontSize: `${layer.fontSize}px`, 
                                color: layer.color,
                                fontWeight: layer.fontWeight,
                                // Use WebkitTextStroke for previewing the outline
                                WebkitTextStroke: layer.outline ? `${layer.outlineWidth}px ${layer.outlineColor}` : '0',
                                // Use a standard drop shadow for preview
                                textShadow: layer.shadow ? `3px 3px 0px ${layer.shadowColor}` : 'none',
                                whiteSpace: 'nowrap',
                                padding: '4px 8px',
                                borderRadius: '4px'
                            }}
                        >
                            {layer.text}
                        </div>
                    ))}

                    {isProcessingAI && (
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                            <div className="text-center">
                                <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mx-auto mb-2" />
                                <p className="text-white font-bold">Processing...</p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
        
        {/* Hidden Canvas for Export */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};