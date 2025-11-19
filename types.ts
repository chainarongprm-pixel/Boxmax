
export enum SystemType {
  CRM = 'CRM',
  INVENTORY = 'INVENTORY',
  DASHBOARD = 'DASHBOARD',
  CUSTOM = 'CUSTOM'
}

export interface GeneratedSystem {
  systemName: string;
  description: string;
  sheetStructure: {
    sheetName: string;
    columns: string[];
  }[];
  backendCode: string; // code.gs
  frontendCode: string; // index.html
  setupInstructions: string[];
}

export interface SavedProject {
  id: string;
  name: string;
  system: GeneratedSystem;
  createdAt: number;
  type: SystemType;
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string | GeneratedSystem;
  timestamp: number;
}
