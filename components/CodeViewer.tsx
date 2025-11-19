
import React, { useState, useEffect, useRef } from 'react';
import { GeneratedSystem } from '../types';
import { Copy, Check, FileCode, Database, Layout, Info, Save, Download } from 'lucide-react';
import Prism from 'prismjs';

interface CodeViewerProps {
  system: GeneratedSystem;
  onSave: () => void;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ system, onSave }) => {
  const [activeTab, setActiveTab] = useState<'backend' | 'frontend' | 'db' | 'guide'>('guide');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (codeRef.current && (activeTab === 'backend' || activeTab === 'frontend')) {
      Prism.highlightElement(codeRef.current);
    }
  }, [activeTab, system]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveClick = () => {
    onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDownload = () => {
    const jsonString = JSON.stringify(system, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `${system.systemName.replace(/\s+/g, '_')}_System.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  };

  const tabs = [
    { 
      id: 'guide' as const, 
      icon: Info, 
      label: 'Guide', 
      color: 'blue',
      tooltip: 'Step-by-step installation guide' 
    },
    { 
      id: 'db' as const, 
      icon: Database, 
      label: 'Database', 
      color: 'green',
      tooltip: 'Google Sheets database structure' 
    },
    { 
      id: 'backend' as const, 
      icon: FileCode, 
      label: 'Backend', 
      color: 'blue',
      tooltip: 'Server-side logic (Code.gs)' 
    },
    { 
      id: 'frontend' as const, 
      icon: Layout, 
      label: 'Frontend', 
      color: 'orange',
      tooltip: 'Client-side interface (HTML)' 
    },
  ];

  const renderContent = () => {
    const containerClass = "p-4 md:p-6 bg-slate-800/50 md:bg-slate-800 rounded-b-lg border border-slate-700 h-[60vh] sm:h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-600";
    const codeContainerClass = "font-mono text-xs md:text-sm p-4 !bg-slate-950 overflow-x-auto whitespace-pre-wrap rounded-b-lg border border-slate-700 h-[60vh] sm:h-[500px] language-javascript leading-relaxed scrollbar-thin scrollbar-thumb-slate-700";

    switch (activeTab) {
      case 'backend':
        return (
          <pre 
            className={codeContainerClass}
            style={{ tabSize: 2 }}
          >
            <code ref={codeRef} className="language-javascript">
              {system.backendCode.trim()}
            </code>
          </pre>
        );
      case 'frontend':
        return (
          <pre 
            className={codeContainerClass.replace('language-javascript', 'language-html')}
            style={{ tabSize: 2 }}
          >
            <code ref={codeRef} className="language-html">
              {system.frontendCode.trim()}
            </code>
          </pre>
        );
      case 'db':
        return (
          <div className={containerClass}>
            <h3 className="text-lg font-semibold text-white mb-4 sticky top-0 bg-slate-800/95 backdrop-blur-sm py-2 z-10">Google Sheets Structure</h3>
            <div className="space-y-4 md:space-y-6 pb-4">
              {system.sheetStructure.map((sheet, idx) => (
                <div key={idx} className="bg-slate-900 rounded-lg p-4 border border-slate-600 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
                    <h4 className="font-medium text-slate-200">{sheet.sheetName}</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sheet.columns.map((col, cIdx) => (
                      <span key={cIdx} className="px-2.5 py-1 bg-slate-700/50 text-slate-300 text-xs font-mono rounded border border-slate-600/50">
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'guide':
        return (
          <div className={containerClass}>
            <h3 className="text-lg font-semibold text-white mb-4 sticky top-0 bg-slate-800/95 backdrop-blur-sm py-2 z-10">Installation Instructions</h3>
            <ol className="list-decimal list-outside ml-4 space-y-4 text-slate-300 text-sm md:text-base">
              {system.setupInstructions.map((step, idx) => (
                <li key={idx} className="leading-relaxed pl-2 marker:text-slate-500">
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-8 p-4 bg-blue-900/20 border border-blue-800/50 rounded-lg">
              <p className="text-sm text-blue-200 leading-relaxed">
                <strong className="text-blue-100 block mb-1">Pro Tip:</strong> 
                Copy the <span className="font-mono bg-blue-900/40 px-1 rounded">Backend</span> code into <code>Code.gs</code> and the <span className="font-mono bg-blue-900/40 px-1 rounded">Frontend</span> code into a file named <code>index.html</code> in your Apps Script project.
              </p>
            </div>
          </div>
        );
    }
  };

  const getCurrentContent = () => {
    if (activeTab === 'backend') return system.backendCode;
    if (activeTab === 'frontend') return system.frontendCode;
    return JSON.stringify(system.sheetStructure, null, 2); 
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-6 animate-fade-in">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 gap-4">
        <div className="flex-1">
          <h2 className="text-xl md:text-2xl font-bold text-white">{system.systemName}</h2>
          <p className="text-slate-400 text-sm line-clamp-1">{system.description}</p>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap sm:flex-nowrap">
          <button
             onClick={handleSaveClick}
             className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-300 text-sm font-medium transform active:scale-95 ${
               saved
                 ? 'bg-green-500/20 text-green-400 border border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]'
                 : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg hover:shadow-blue-500/20'
             }`}
           >
             <div className={`transition-transform duration-300 ${saved ? 'scale-110' : 'scale-100'}`}>
               {saved ? <Check size={16} /> : <Save size={16} />}
             </div>
             <span>{saved ? 'Saved!' : 'Save Project'}</span>
           </button>

           <button
             onClick={handleDownload}
             className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-300 text-sm font-medium bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 hover:shadow-lg active:scale-95"
             title="Download System JSON"
           >
             <Download size={16} />
             <span>Download</span>
           </button>

          {activeTab !== 'guide' && activeTab !== 'db' && (
            <button
              onClick={() => handleCopy(getCurrentContent())}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-300 text-sm font-medium transform active:scale-95 ${
                copied
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)] scale-105'
                  : 'bg-slate-700 hover:bg-slate-600 text-white hover:shadow-lg border border-slate-600'
              }`}
            >
              <div className={`transition-transform duration-300 ${copied ? 'scale-110' : 'scale-100'}`}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </div>
              <span className={`transition-opacity duration-200 ${copied ? 'font-bold' : ''}`}>
                {copied ? 'Copied!' : 'Copy Code'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Main Card - Removed overflow-hidden to allow tooltips to show on desktop */}
      <div className="flex flex-col shadow-2xl rounded-lg bg-slate-900">
        {/* Tabs - Scrollable on mobile, Visible overflow on desktop for tooltips */}
        <div className="flex bg-slate-900 border-b border-slate-700 overflow-x-auto md:overflow-visible scrollbar-hide rounded-t-lg relative z-20">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`group relative flex-shrink-0 flex items-center gap-2 px-4 md:px-6 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap outline-none focus-visible:bg-slate-800 ${
                activeTab === tab.id 
                  ? `border-${tab.color}-500 text-${tab.color}-400 bg-slate-800` 
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <tab.icon size={16} /> 
              {tab.label}
              
              {/* Tooltip - Hidden on mobile, shown on hover for desktop */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-slate-900 text-slate-200 text-xs rounded border border-slate-700 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 hidden md:block">
                 {tab.tooltip}
                 {/* Tooltip Arrow */}
                 <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-slate-700"></div>
                 <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[2px] border-4 border-transparent border-t-slate-900"></div>
              </div>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="relative z-10">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default CodeViewer;
