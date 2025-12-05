import React from 'react';
import { Agent } from '../types';
import { ShieldCheck, Code2, Zap, Loader2 } from './Icons';

export const AgentCard: React.FC<{ agent: Agent }> = ({ agent }) => {
  const getIcon = () => {
    if (agent.role.toLowerCase().includes('auditor')) return ShieldCheck;
    if (agent.role.toLowerCase().includes('deployer')) return Zap;
    return Code2;
  };

  const Icon = getIcon();

  return (
    <div className="group bg-heaven-bg border border-heaven-border hover:border-heaven-muted/50 p-3 rounded transition-all duration-300 animate-slide-up flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
            <div className={`p-2 rounded bg-heaven-surface border border-heaven-border ${agent.status === 'working' ? 'text-emerald-400' : 'text-heaven-text'}`}>
                <Icon className="w-4 h-4" />
            </div>
            <div>
                <h4 className="text-sm font-bold text-heaven-text font-mono tracking-tight">{agent.name}</h4>
                <p className="text-[10px] text-heaven-muted uppercase tracking-wider">{agent.role}</p>
            </div>
        </div>
        <div className="text-right">
             {agent.status === 'working' ? (
                 <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                     <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    ACTIVE
                 </div>
             ) : (
                <div className="text-[10px] text-heaven-muted font-mono">IDLE</div>
             )}
        </div>
      </div>
      
      <div className="flex items-center justify-between pt-2 border-t border-heaven-border/50">
           <div className="text-[10px] font-mono text-heaven-muted">
               RATE: <span className="text-heaven-text">{agent.cost}</span>
           </div>
           <div className="flex gap-1">
               <div className="w-1 h-1 rounded-full bg-heaven-muted/50"></div>
               <div className="w-1 h-1 rounded-full bg-heaven-muted/50"></div>
               <div className="w-1 h-1 rounded-full bg-heaven-muted/50"></div>
           </div>
      </div>
    </div>
  );
};