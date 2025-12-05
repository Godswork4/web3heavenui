
import React, { useState } from 'react';
import { FileNode } from '../types';
import { Folder, FolderOpen, FileCode, FileJson, FileText, ChevronRight, ChevronDown, Github, Rocket, Atom, Layout } from './Icons';

interface FileExplorerProps {
  files: FileNode[];
  onFileSelect: (fileId: string) => void;
  activeFileId: string | null;
}

const FileIcon = ({ name }: { name: string }) => {
  if (name.endsWith('.tsx') || name.endsWith('.jsx')) return <Atom className="w-3.5 h-3.5 text-blue-400" />;
  if (name.endsWith('.css')) return <Layout className="w-3.5 h-3.5 text-pink-400" />;
  if (name.endsWith('.sol') || name.endsWith('.ts') || name.endsWith('.js')) return <FileCode className="w-3.5 h-3.5 text-emerald-400" />;
  if (name.endsWith('.json')) return <FileJson className="w-3.5 h-3.5 text-yellow-400" />;
  return <FileText className="w-3.5 h-3.5 text-heaven-muted" />;
};

interface FileTreeItemProps {
  node: FileNode;
  depth: number;
  onSelect: (id: string) => void;
  activeId: string | null;
}

const FileTreeItem: React.FC<FileTreeItemProps> = ({ node, depth, onSelect, activeId }) => {
  const [isOpen, setIsOpen] = useState(true);
  const isActive = node.id === activeId;

  if (node.type === 'folder') {
    return (
      <div>
        <div 
          className="flex items-center gap-1.5 py-1 px-2 hover:bg-heaven-surface cursor-pointer text-heaven-text select-none transition-colors"
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <ChevronDown className="w-3 h-3 text-heaven-muted" /> : <ChevronRight className="w-3 h-3 text-heaven-muted" />}
          {isOpen ? <FolderOpen className="w-3.5 h-3.5 text-blue-400" /> : <Folder className="w-3.5 h-3.5 text-blue-400" />}
          <span className="text-xs font-mono">{node.name}</span>
        </div>
        {isOpen && node.children?.map(child => (
          <FileTreeItem key={child.id} node={child} depth={depth + 1} onSelect={onSelect} activeId={activeId} />
        ))}
      </div>
    );
  }

  return (
    <div 
      className={`flex items-center gap-1.5 py-1 px-2 cursor-pointer select-none transition-colors border-l-2 ${isActive ? 'bg-heaven-surface border-heaven-accent' : 'border-transparent hover:bg-heaven-surface/50'}`}
      style={{ paddingLeft: `${depth * 12 + 8}px` }}
      onClick={() => onSelect(node.id)}
    >
      <FileIcon name={node.name} />
      <span className={`text-xs font-mono ${isActive ? 'text-white' : 'text-heaven-muted'}`}>{node.name}</span>
    </div>
  );
};

export const FileExplorer: React.FC<FileExplorerProps> = ({ files, onFileSelect, activeFileId }) => {
  return (
    <div className="flex flex-col h-full bg-heaven-bg/50">
      <div className="px-3 py-2 border-b border-heaven-border/50 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-heaven-muted">Project Explorer</span>
        <div className="flex items-center gap-2">
            <button 
                className="text-heaven-muted hover:text-white transition-colors p-1 rounded hover:bg-heaven-surface" 
                title="Publish to GitHub"
                onClick={() => alert("GitHub integration requires OAuth configuration.")}
            >
                <Github className="w-3.5 h-3.5" />
            </button>
            <button 
                className="text-heaven-muted hover:text-emerald-400 transition-colors p-1 rounded hover:bg-heaven-surface" 
                title="Deploy Production Build"
                onClick={() => alert("Initiating production deployment pipeline...")}
            >
                <Rocket className="w-3.5 h-3.5" />
            </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {files.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-heaven-muted italic">
             No files generated yet.
          </div>
        ) : (
          files.map(node => (
            <FileTreeItem key={node.id} node={node} depth={0} onSelect={onFileSelect} activeId={activeFileId} />
          ))
        )}
      </div>
    </div>
  );
};
