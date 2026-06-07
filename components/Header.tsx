
import React from 'react';

interface HeaderProps {
  onBack?: () => void;
  onClear?: () => void;
  onExport?: () => void;
  showActions?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onBack, onClear, onExport, showActions }) => {
  return (
    <header className="bg-white/10 backdrop-blur-sm border-b border-red-500/30 p-4 shadow-lg relative">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showActions && onBack && (
            <button 
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-300 hover:text-red-500"
              title="Voltar ao início"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}
          <div className="flex flex-col items-start">
            <h1 className="text-xl sm:text-2xl font-bold text-red-500 tracking-wider flex items-center gap-2">
              <span className="w-7 h-7 bg-white rounded-full flex items-center justify-center border-2 border-gray-300">
                <span className="w-5 h-0.5 bg-gray-800 relative">
                  <span className="absolute -left-0.5 -top-0.5 w-1.5 h-1.5 bg-gray-800 rounded-full"></span>
                  <span className="absolute -right-0.5 -top-0.5 w-1.5 h-1.5 bg-gray-800 rounded-full"></span>
                </span>
              </span>
              BAYMAX
            </h1>
            <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest font-medium">
              QA Assistant
            </p>
          </div>
        </div>

        {showActions && (
          <div className="flex items-center gap-2">
            <button 
              onClick={onExport}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800/50 hover:bg-gray-700 text-gray-300 text-xs font-bold rounded-lg border border-gray-700 transition-all"
              title="Exportar conversa"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span className="hidden sm:inline">Exportar</span>
            </button>
            <button 
              onClick={onClear}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-900/20 hover:bg-red-900/40 text-red-400 text-xs font-bold rounded-lg border border-red-900/30 transition-all"
              title="Limpar conversa"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span className="hidden sm:inline">Limpar</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
