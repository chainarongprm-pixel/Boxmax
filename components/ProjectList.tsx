
import React from 'react';
import { SavedProject } from '../types';
import { Trash2, ExternalLink, X, Calendar, Database, Code2, FolderOpen } from 'lucide-react';

interface ProjectListProps {
  isOpen: boolean;
  onClose: () => void;
  projects: SavedProject[];
  onLoad: (project: SavedProject) => void;
  onDelete: (id: string) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ isOpen, onClose, projects, onLoad, onDelete }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <FolderOpen className="text-blue-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Saved Projects</h2>
              <p className="text-slate-400 text-sm">Manage your generated systems</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
          {projects.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <FolderOpen className="mx-auto mb-4 opacity-20" size={48} />
              <p>No saved projects yet.</p>
              <p className="text-sm mt-2">Generate a system and click 'Save' to see it here.</p>
            </div>
          ) : (
            projects.map((project) => (
              <div 
                key={project.id}
                className="group bg-slate-800/50 border border-slate-700/50 hover:border-blue-500/30 rounded-xl p-4 transition-all hover:shadow-lg hover:shadow-blue-900/10"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-200 mb-1 group-hover:text-blue-300 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-slate-400 text-sm line-clamp-2 mb-3">
                      {project.system.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} />
                        <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                         <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                         <span>{project.system.sheetStructure.length} Sheets</span>
                      </div>
                      <div className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 uppercase tracking-wider font-medium">
                        {project.type}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => { onLoad(project); onClose(); }}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-900/20"
                    >
                      <ExternalLink size={16} />
                      Load
                    </button>
                    <button 
                      onClick={() => onDelete(project.id)}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-slate-900 border-t border-slate-800 text-center text-xs text-slate-500">
          Projects are stored locally in your browser.
        </div>
      </div>
    </div>
  );
};

export default ProjectList;
