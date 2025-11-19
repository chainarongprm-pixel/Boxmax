
import { GeneratedSystem, SavedProject, SystemType } from '../types';

const STORAGE_KEY = 'appscript_architect_projects';

export const saveProject = (system: GeneratedSystem, type: SystemType): SavedProject => {
  const projects = getProjects();
  
  // Create a simple unique ID
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
  
  const newProject: SavedProject = {
    id,
    name: system.systemName,
    system,
    createdAt: Date.now(),
    type
  };

  const updatedProjects = [newProject, ...projects];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProjects));
  return newProject;
};

export const getProjects = (): SavedProject[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to load projects", e);
    return [];
  }
};

export const deleteProject = (id: string): SavedProject[] => {
  const projects = getProjects().filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  return projects;
};
