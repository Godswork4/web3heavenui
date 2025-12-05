
export enum WorkflowPhase {
  IDLE = 'IDLE',
  ARCHITECT = 'ARCHITECT',   // NullShot: Planning
  WORKFORCE = 'WORKFORCE',   // Edenlayer: Hiring
  HANDS = 'HANDS',           // Thirdweb: Executing
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  specialty: string;
  status: 'searching' | 'hired' | 'working' | 'done';
  avatar_seed?: string;
  cost?: string; // e.g., "0.02 ETH"
}

export interface ConstructionTask {
  id: string;
  title: string;
  description: string;
  assignedAgentId?: string;
  status: 'pending' | 'in-progress' | 'completed';
  codeSnippet?: string;
}

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  content?: string;
  isOpen?: boolean;
}

export interface ProjectState {
  goal: string;
  phase: WorkflowPhase;
  plan: ConstructionTask[];
  agents: Agent[];
  logs: LogEntry[];
  files: FileNode[];
  activeFileId: string | null;
  finalArtifact?: string; // The deployed contract address or final code
  refinementSuggestion?: string; // Context-aware suggestion for the input placeholder
}

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  source: 'Architect' | 'Edenlayer' | 'Executor' | 'System' | 'User';
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface ArchitectResponse {
  tasks: {
    title: string;
    description: string;
    required_agent_role: string;
  }[];
  summary: string;
}
