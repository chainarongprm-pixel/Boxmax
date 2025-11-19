
import React, { useState, useEffect } from 'react';
import { generateAppScriptSystem } from './services/geminiService';
import { GeneratedSystem, SystemType, SavedProject } from './types';
import { saveProject, getProjects, deleteProject } from './services/storageService';
import CodeViewer from './components/CodeViewer';
import ProjectList from './components/ProjectList';
import Hero from './components/Hero';
import { Send, Loader2, Sparkles, Github, Menu, X, Users, Package, LayoutDashboard, PenTool, AlertTriangle, ClipboardList, LayoutTemplate, MessageCircle, QrCode, Briefcase, Zap, FolderOpen } from 'lucide-react';

function App() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GeneratedSystem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [systemType, setSystemType] = useState<SystemType>(SystemType.CUSTOM);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<number | null>(null);
  
  // Project Management State
  const [showProjectList, setShowProjectList] = useState(false);
  const [projects, setProjects] = useState<SavedProject[]>([]);

  useEffect(() => {
    // Load projects on mount
    setProjects(getProjects());
  }, []);

  const refreshProjects = () => {
    setProjects(getProjects());
  };

  const handleSaveResult = () => {
    if (result) {
      saveProject(result, systemType);
      refreshProjects();
    }
  };

  const handleLoadProject = (project: SavedProject) => {
    setResult(project.system);
    setSystemType(project.type);
    setPrompt(project.system.description); // Pre-fill prompt with description
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = (id: string) => {
    const updated = deleteProject(id);
    setProjects(updated);
  };

  const systemTypeConfig = [
    { 
      type: SystemType.CUSTOM, 
      label: 'Custom', 
      icon: PenTool, 
      activeClass: 'bg-blue-500/20 text-blue-200 border-blue-500/50 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500/30',
      iconColor: 'text-blue-400'
    },
    { 
      type: SystemType.CRM, 
      label: 'CRM', 
      icon: Users, 
      activeClass: 'bg-purple-500/20 text-purple-200 border-purple-500/50 shadow-lg shadow-purple-500/10 ring-1 ring-purple-500/30',
      iconColor: 'text-purple-400'
    },
    { 
      type: SystemType.INVENTORY, 
      label: 'Inventory', 
      icon: Package, 
      activeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30',
      iconColor: 'text-emerald-400'
    },
    { 
      type: SystemType.DASHBOARD, 
      label: 'Dashboard', 
      icon: LayoutDashboard, 
      activeClass: 'bg-orange-500/20 text-orange-200 border-orange-500/50 shadow-lg shadow-orange-500/10 ring-1 ring-orange-500/30',
      iconColor: 'text-orange-400'
    },
  ];

  const TEMPLATES = [
    {
      title: 'AI Content Planner',
      description: 'วางแผนคอนเทนต์พร้อม AI ช่วยเขียน (GenAI)',
      type: SystemType.DASHBOARD,
      prompt: 'สร้างระบบวางแผน Content Marketing รูปแบบปฏิทิน (Calendar) ที่มีปุ่มกดเรียก AI (Simulated) เพื่อช่วยคิด Caption และ Hashtag อัตโนมัติ บันทึกสถานะงาน (Draft, Review, Published) ลง Google Sheets',
      icon: Sparkles,
      isNew: true
    },
    {
      title: 'Line OA CRM Bridge',
      description: 'ระบบสมาชิกเชื่อมต่อ Line OA และเก็บข้อมูล',
      type: SystemType.CRM,
      prompt: 'สร้างระบบ Mini CRM สำหรับร้านค้าที่เชื่อมต่อกับ Line OA (LIFF) ให้ลูกค้าลงทะเบียนสมาชิก สะสมแต้ม และดูประวัติการสั่งซื้อได้ ข้อมูลทั้งหมดเก็บใน Google Sheets แบบ Real-time',
      icon: MessageCircle,
      isNew: true
    },
    {
      title: 'Smart QR Inventory',
      description: 'สแกน QR Code เบิกจ่ายผ่านมือถือ',
      type: SystemType.INVENTORY,
      prompt: 'สร้าง Web App จัดการสต็อกสินค้าแบบ Mobile-First รองรับการสแกน QR Code (ผ่านกล้องมือถือ) เพื่อตัดสต็อกสินค้า มี Dashboard สรุปยอดคงเหลือและแจ้งเตือนเมื่อของใกล้หมด',
      icon: QrCode,
      isNew: true
    },
    {
      title: 'NextGen HR Portal',
      description: 'ระบบลางาน/เบิกเงิน อนุมัติออนไลน์',
      type: SystemType.CUSTOM,
      prompt: 'สร้างพอร์ทัล HR ทันสมัย ให้พนักงานยื่นใบลาและเบิกค่าใช้จ่าย (แนบลิ้งค์รูปสลิป) หัวหน้างานสามารถดูรายการรออนุมัติและกด Approve/Reject ได้ ระบบส่ง Email แจ้งผลอัตโนมัติ',
      icon: Briefcase,
      isNew: true
    }
  ];

  const handleTemplateSelect = (template: typeof TEMPLATES[0], index: number) => {
    setSystemType(template.type);
    setPrompt(template.prompt);
    setSelectedTemplateIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setIsMobileMenuOpen(false);

    try {
      const system = await generateAppScriptSystem(prompt, systemType);
      setResult(system);
    } catch (err: any) {
      setError(err.message || "Could not generate the system. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans selection:bg-blue-500/30">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setResult(null)}>
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-xl shadow-lg shadow-blue-900/20 group-hover:shadow-blue-600/20 transition-all duration-300">
                <Sparkles className="text-white h-5 w-5" />
              </div>
              <span className="text-white font-bold text-lg tracking-tight group-hover:text-blue-200 transition-colors">AppScript Architect</span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-6">
                 <span className="text-slate-400 text-xs px-3 py-1.5 bg-slate-800/50 border border-slate-700 rounded-full font-mono">v1.3.0</span>
                 <div className="h-4 w-px bg-slate-800"></div>
                 
                 <button 
                    onClick={() => setShowProjectList(true)}
                    className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-800"
                 >
                    <FolderOpen size={16} className="text-blue-400" />
                    My Projects
                    {projects.length > 0 && (
                      <span className="bg-blue-500 text-white text-[10px] font-bold px-1.5 rounded-full">{projects.length}</span>
                    )}
                 </button>

                 <div className="h-4 w-px bg-slate-800"></div>
                 <a href="#" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Docs</a>
                 <a href="#" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Examples</a>
            </div>
            
            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors active:scale-95 transform"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-slate-900/95 backdrop-blur-xl absolute w-full shadow-2xl animate-in slide-in-from-top-2 duration-200 z-50">
            <div className="px-4 py-4 space-y-2">
               <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/50 mb-2">
                  <span className="text-slate-500 text-xs font-medium">Version</span>
                  <span className="text-blue-400 text-xs font-mono bg-blue-400/10 px-2 py-0.5 rounded">v1.3.0</span>
               </div>
               <button 
                  onClick={() => { setShowProjectList(true); setIsMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all active:bg-slate-700"
               >
                  <FolderOpen size={18} className="text-blue-400" />
                  My Projects
                  {projects.length > 0 && (
                    <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full ml-auto">{projects.length}</span>
                  )}
               </button>
               <a href="#" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all active:bg-slate-700">Documentation</a>
               <a href="#" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all active:bg-slate-700">Examples</a>
               <a href="#" className="block px-4 py-3 rounded-xl text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all active:bg-slate-700">GitHub</a>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center px-4 sm:px-6 relative w-full max-w-7xl mx-auto overflow-hidden">
        
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200%] md:w-full h-[500px] bg-blue-900/20 blur-[100px] md:blur-[120px] rounded-full pointer-events-none -z-10" />

        {!result && !isLoading && <Hero />}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center mt-12 md:mt-20 animate-in fade-in duration-500">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 rounded-full"></div>
              <Loader2 className="w-12 h-12 md:w-16 md:h-16 text-blue-500 animate-spin relative z-10" />
            </div>
            <h3 className="mt-8 text-xl md:text-2xl font-bold text-white text-center">Designing Architecture...</h3>
            <p className="text-slate-400 mt-2 text-center px-4 text-sm md:text-base">Translating requirements & Constructing database schema...</p>
            <div className="mt-6 flex gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mt-10 p-6 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 max-w-lg text-center mx-4 backdrop-blur-sm animate-in fade-in zoom-in duration-300">
            <div className="flex justify-center mb-3">
               <div className="p-3 bg-red-500/20 rounded-full">
                 <AlertTriangle className="w-8 h-8 text-red-400" />
               </div>
            </div>
            <h3 className="text-lg font-semibold text-red-300 mb-2">Generation Failed</h3>
            <p className="text-slate-400 mb-4">{error}</p>
            <button 
              onClick={() => setError(null)}
              className="px-6 py-2 bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition-all shadow-lg hover:shadow-red-900/30 font-medium"
            >
              Dismiss & Try Again
            </button>
          </div>
        )}

        {/* Result View */}
        {result && !isLoading && <CodeViewer system={result} onSave={handleSaveResult} />}

        {/* Input Area */}
        <div className={`w-full max-w-3xl transition-all duration-500 ease-in-out z-10 ${result ? 'my-8 md:my-10' : 'mt-4 md:mt-10 mb-12 md:mb-20'}`}>
          
          {/* System Type Selector - Optimized for Mobile */}
          <div className="mb-4">
            <div className="flex gap-2 md:gap-3 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide snap-x pt-2">
              {systemTypeConfig.map((config) => {
                const isSelected = systemType === config.type;
                return (
                  <button
                    key={config.type}
                    type="button"
                    onClick={() => {
                      setSystemType(config.type);
                      setSelectedTemplateIndex(null);
                    }}
                    className={`flex-shrink-0 snap-start flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border whitespace-nowrap ${
                      isSelected
                        ? config.activeClass
                        : 'bg-slate-800/40 text-slate-400 border-transparent hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <config.icon size={16} className={isSelected ? config.iconColor : 'text-slate-500'} />
                    {config.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur opacity-20 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-start bg-slate-900 rounded-xl p-2 shadow-2xl border border-slate-800">
              <textarea
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (selectedTemplateIndex !== null) setSelectedTemplateIndex(null);
                }}
                placeholder={systemType === SystemType.CUSTOM ? "อธิบายระบบที่คุณต้องการ (ภาษาไทยหรืออังกฤษ)..." : `อธิบายระบบ ${systemType} ที่คุณต้องการ...`}
                className="w-full bg-transparent text-slate-100 placeholder-slate-500 px-3 py-3 focus:outline-none resize-none min-h-[56px] max-h-[140px] text-base leading-relaxed"
                rows={result ? 1 : 2}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
              />
              <button
                type="submit"
                disabled={isLoading || !prompt.trim()}
                className="mt-1 mr-1 p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-blue-500/25 flex-shrink-0 active:scale-95"
              >
                {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
          </form>

          {/* Template Gallery - Replaces old suggestions */}
          {!result && !isLoading && (
            <div className="mt-8 md:mt-10 animate-in slide-in-from-bottom-4 fade-in duration-700">
              <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400/20" />
                      <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Modern Templates 2025</h3>
                  </div>
                  <span className="text-[10px] text-slate-500 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">Click to Build</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TEMPLATES.map((template, idx) => {
                      const isSelected = selectedTemplateIndex === idx;
                      const isOtherSelected = selectedTemplateIndex !== null && !isSelected;
                      
                      return (
                      <button
                          key={idx}
                          onClick={() => handleTemplateSelect(template, idx)}
                          className={`flex flex-col items-start p-4 rounded-xl text-left transition-all duration-500 group relative overflow-hidden border
                            ${isSelected 
                                ? 'bg-slate-800 border-blue-500/50 ring-1 ring-blue-500/20 shadow-lg shadow-blue-900/20 scale-[1.02] z-10' 
                                : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800 hover:border-blue-500/30 active:scale-[0.98]'
                            }
                            ${isOtherSelected ? 'opacity-40 scale-95 grayscale-[0.5] blur-[0.5px]' : 'opacity-100'}
                          `}
                      >
                          {/* Animated Background for Selected */}
                          {isSelected && (
                             <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 animate-pulse" />
                          )}
                          
                          <div className="flex items-start justify-between w-full mb-3">
                            <div className={`p-2 rounded-lg transition-colors ${
                                template.type === SystemType.CRM ? 'bg-purple-500/10 text-purple-400' :
                                template.type === SystemType.INVENTORY ? 'bg-emerald-500/10 text-emerald-400' :
                                template.type === SystemType.DASHBOARD ? 'bg-blue-500/10 text-blue-400' :
                                'bg-orange-500/10 text-orange-400'
                            }`}>
                                <template.icon size={18} />
                            </div>
                            <div className="flex items-center gap-2">
                              {template.isNew && (
                                <span className="text-[9px] font-bold bg-gradient-to-r from-pink-500 to-red-500 text-white px-1.5 py-0.5 rounded-full animate-pulse">
                                  2025 NEW
                                </span>
                              )}
                              <span className="text-[10px] font-mono text-slate-500 border border-slate-800 px-1.5 py-0.5 rounded uppercase bg-slate-900">
                                {template.type}
                              </span>
                            </div>
                          </div>
                          <h4 className={`font-semibold text-sm mb-1 relative z-10 transition-colors ${isSelected ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>
                            {template.title}
                          </h4>
                          <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 relative z-10">{template.description}</p>
                      </button>
                  )})}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 bg-slate-900 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} AppScript Architect</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-300 transition-colors"><Github size={18} /></a>
          </div>
        </div>
      </footer>
      
      {/* Project List Modal */}
      <ProjectList 
        isOpen={showProjectList} 
        onClose={() => setShowProjectList(false)}
        projects={projects}
        onLoad={handleLoadProject}
        onDelete={handleDeleteProject}
      />
    </div>
  );
}

export default App;
