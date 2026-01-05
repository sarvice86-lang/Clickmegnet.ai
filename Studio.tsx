import React, { useState } from 'react';
import { ThumbnailTool } from './ThumbnailTool';
import { TitleTool } from './TitleTool';
import { EditorTool } from './EditorTool';
import { Image as ImageIcon, Type, User as UserIcon, Settings, Wand2, Edit3 } from 'lucide-react';
import { MOCK_USER, GeneratorMode } from '../types';

export const Studio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GeneratorMode>(GeneratorMode.THUMBNAIL);
  const [user, setUser] = useState(MOCK_USER);
  const [imageToEdit, setImageToEdit] = useState<string | null>(null);

  const handleCreditUse = () => {
    setUser(prev => ({ ...prev, credits: Math.max(0, prev.credits - 1) }));
  };

  const handleEditImage = (imageUrl: string) => {
    setImageToEdit(imageUrl);
    setActiveTab(GeneratorMode.EDITOR);
  };

  return (
    <div className="min-h-screen pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col h-screen">
      
      {/* Studio Header / Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex bg-slate-800/80 p-1 rounded-xl backdrop-blur-sm border border-slate-700 overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab(GeneratorMode.THUMBNAIL)}
            className={`flex items-center px-4 md:px-6 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === GeneratorMode.THUMBNAIL
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ImageIcon className="w-4 h-4 mr-2" />
            Generator
          </button>
          <button
            onClick={() => setActiveTab(GeneratorMode.TITLE)}
            className={`flex items-center px-4 md:px-6 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === GeneratorMode.TITLE
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Type className="w-4 h-4 mr-2" />
            Titles
          </button>
        </div>

        {/* User Stats */}
        <div className="flex items-center space-x-6 bg-slate-900/50 px-6 py-3 rounded-full border border-slate-800 hidden md:flex">
            <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center text-xs font-bold text-black mr-3">
                    {user.name.charAt(0)}
                </div>
                <div className="text-sm">
                    <div className="text-white font-medium">{user.name}</div>
                    <div className="text-xs text-indigo-400 font-semibold">{user.credits} Credits Left</div>
                </div>
            </div>
            <div className="h-8 w-px bg-slate-700 mx-2"></div>
            <button className="text-gray-400 hover:text-white">
                <Settings className="w-5 h-5" />
            </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0">
        {activeTab === GeneratorMode.THUMBNAIL && (
          <ThumbnailTool 
            credits={user.credits} 
            onCreditUse={handleCreditUse} 
            onEditImage={handleEditImage}
          />
        )}
        {activeTab === GeneratorMode.TITLE && (
          <TitleTool credits={user.credits} onCreditUse={handleCreditUse} />
        )}
        {activeTab === GeneratorMode.EDITOR && (
          <EditorTool 
            key={imageToEdit} // Force re-mount if image changes
            initialImage={imageToEdit} 
            credits={user.credits} 
            onCreditUse={handleCreditUse} 
          />
        )}
      </div>
    </div>
  );
};