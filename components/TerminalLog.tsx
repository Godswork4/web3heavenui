import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal } from './Icons';

interface TerminalLogProps {
  logs: LogEntry[];
}

export const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-heaven-surface border border-heaven-border rounded-lg overflow-hidden font-mono text-xs md:text-sm shadow-xl">
      <div className="flex items-center px-4 py-2 bg-heaven-bg border-b border-heaven-border">
        <Terminal className="w-4 h-4 text-heaven-muted mr-2" />
        <span className="text-heaven-muted uppercase tracking-wider">System Logs // NullShotd</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono">
        {logs.length === 0 && (
            <div className="text-heaven-muted opacity-50 italic">System idle. Waiting for input...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-fade-in">
            <span className="text-heaven-muted opacity-50 min-w-[60px]">
              {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
            </span>
            <span className={`font-bold uppercase min-w-[80px] ${
              log.source === 'Architect' ? 'text-blue-400' :
              log.source === 'Edenlayer' ? 'text-purple-400' :
              log.source === 'Executor' ? 'text-emerald-400' : 'text-gray-400'
            }`}>
              [{log.source}]
            </span>
            <span className={`${
              log.type === 'error' ? 'text-red-400' : 
              log.type === 'success' ? 'text-green-400' : 'text-heaven-text'
            }`}>
              {log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};