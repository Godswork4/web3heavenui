import React, { useState, useRef } from 'react';
import { WorkflowPhase, ProjectState, Agent, ConstructionTask, LogEntry, FileNode } from './types';
import { TerminalLog } from './components/TerminalLog';
import { WorkflowStatus } from './components/WorkflowStatus';
import { AgentCard } from './components/AgentCard';
import { FileExplorer } from './components/FileExplorer';
import { HLogo } from './components/HLogo';
import { LandingPage } from './components/LandingPage';
import { ThirdwebProvider, ConnectButton, useActiveAccount, useSendTransaction } from "thirdweb/react";
//import { client } from "./client";
//import { defineChain, prepareTransaction, toWei } from "thirdweb";
//import { baseSepolia } from "thirdweb/chains";
import { callHeavenArchitect } from './src/services/heavenservices'; // Using NullShot Agent
import { Wallet, Eye, Send, Code2, Loader2, Terminal } from './components/Icons';

// Helper to create IDs
const uid = () => Math.random().toString(36).substr(2, 9);

export default function App() {
  // Navigation State
  const [showLanding, setShowLanding] = useState(true);

  // App State
  const [goalInput, setGoalInput] = useState('');
  const [walletBalance, setWalletBalance] = useState(4.20);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  
  const [state, setState] = useState<ProjectState>({
    goal: '',
    phase: WorkflowPhase.IDLE,
    plan: [],
    agents: [],
    logs: [],
    files: [],
    activeFileId: null,
    refinementSuggestion: ''
  });
  
  const [displayedCode, setDisplayedCode] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Refs
  const logsRef = useRef<LogEntry[]>([]);

  // Helper to add logs
  const addLog = (message: string, source: LogEntry['source'], type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: uid(),
      timestamp: Date.now(),
      message,
      source,
      type
    };
    logsRef.current = [...logsRef.current, newLog];
    setState(prev => ({ ...prev, logs: logsRef.current }));
  };

  // Helper to add/update files with path support
  const updateFileTree = (fileName: string, content: string, path: string = '') => {
    setState(prev => {
        const newFile: FileNode = { id: uid(), name: fileName, type: 'file', content };
        const newFiles = JSON.parse(JSON.stringify(prev.files));

        let root = newFiles.find((f: FileNode) => f.name === 'project');
        if (!root) {
            root = { id: 'root', name: 'project', type: 'folder', children: [] };
            newFiles.push(root);
        }

        const parts = path.split('/').filter(Boolean);
        let currentFolder = root;

        for (const part of parts) {
            let nextFolder = currentFolder.children?.find((f: FileNode) => f.name === part && f.type === 'folder');
            if (!nextFolder) {
                nextFolder = { id: uid(), name: part, type: 'folder', children: [] };
                currentFolder.children = currentFolder.children || [];
                currentFolder.children.push(nextFolder);
            }
            currentFolder = nextFolder;
        }

        const existingFileIdx = currentFolder.children?.findIndex((f: FileNode) => f.name === fileName);
        if (currentFolder.children && existingFileIdx !== undefined && existingFileIdx !== -1) {
             newFile.id = currentFolder.children[existingFileIdx].id;
             currentFolder.children[existingFileIdx] = newFile;
        } else {
             currentFolder.children = currentFolder.children || [];
             currentFolder.children.push(newFile);
        }

        const shouldFocus = prev.activeFileId === newFile.id || !prev.activeFileId;
        return { ...prev, files: newFiles, activeFileId: shouldFocus ? newFile.id : prev.activeFileId };
    });
  };

  const handleCommand = async () => {
     if (!goalInput.trim() || isProcessing) return;
     
     if (state.phase === WorkflowPhase.IDLE) {
         startBuild();
     } else {
         const instruction = goalInput;
         setGoalInput('');
         setIsProcessing(true);
         
         addLog(`User Instruction: "${instruction}"`, 'User');
         
         // Mock refinement for now (since we removed Gemini)
         await new Promise(r => setTimeout(r, 1000));
         addLog(`Instruction acknowledged. (Agent refinement pending future update).`, 'Architect', 'warning');
         
         setIsProcessing(false);
     }
  };

  // Main Orchestration Logic
  const startBuild = async () => {
    const goal = goalInput;
    setGoalInput('');
    setIsProcessing(true);
    
    // Reset State
    setState({
      goal: goal,
      phase: WorkflowPhase.ARCHITECT,
      plan: [],
      agents: [],
      logs: [],
      files: [{ id: 'root', name: 'project', type: 'folder', children: [] }],
      activeFileId: null,
      refinementSuggestion: ''
    });
    logsRef.current = [];
    setDisplayedCode('');
    setActiveTab('editor');
    setWalletBalance(4.20); 

    try {
      // --- PHASE 1: ARCHITECT ---
      addLog(`Initializing Heaven Protocol...`, 'System');
      addLog(`Received goal: "${goal}"`, 'Architect');
      
      // CALL NULLSHOT AGENT HERE 🧠
      addLog(`Contacting Heaven Architect Agent (NullShot)...`, 'System');
      const plan = await callHeavenArchitect(goal);
      
      updateFileTree('plan.json', JSON.stringify(plan, null, 2));
      updateFileTree('README.md', `# ${goal}\n\n## Architecture Summary\n${plan.summary}`);
      
      addLog(`Plan generated: ${plan.summary}`, 'Architect', 'success');
      
      const tasks: ConstructionTask[] = plan.tasks.map(t => ({
        id: uid(),
        title: t.title,
        description: t.description,
        status: 'pending'
      }));

      setState(prev => ({ ...prev, plan: tasks }));
      
      // Dummy Suggestion
      setState(prev => ({ ...prev, refinementSuggestion: "Review the plan and wait for execution..." }));
      
      await new Promise(r => setTimeout(r, 1500));

      // --- PHASE 2: WORKFORCE ---
      setState(prev => ({ ...prev, phase: WorkflowPhase.WORKFORCE }));
      addLog(`Connecting to Edenlayer Network...`, 'Edenlayer');
      
      updateFileTree('manifest.yaml', `project_name: ${goal}\nstatus: hiring\nbudget: 4.20 ETH`, 'team');
      
      const hiredAgents: Agent[] = [];

      for (const task of tasks) {
        const neededRole = plan.tasks.find(t => t.title === task.title)?.required_agent_role || 'Specialist';
        addLog(`Broadcasting job: ${neededRole}`, 'Edenlayer');
        
        await new Promise(r => setTimeout(r, 800)); 
        
        const cost = Math.random() * 0.15;
        setWalletBalance(prev => Math.max(0, prev - cost));

        const newAgent: Agent = {
          id: uid(),
          name: `Agent-${Math.floor(Math.random() * 9000) + 1000}`,
          role: neededRole,
          specialty: 'Smart Contracts',
          status: 'working',
          cost: `${cost.toFixed(4)} ETH`
        };

        hiredAgents.push(newAgent);
        setState(prev => ({ ...prev, agents: [...hiredAgents] }));
        addLog(`Hired ${newAgent.name} for task: ${task.title} (-${cost.toFixed(4)} ETH)`, 'Edenlayer', 'success');
        
        setState(prev => ({
            ...prev,
            plan: prev.plan.map(t => t.id === task.id ? { ...t, assignedAgentId: newAgent.id, status: 'in-progress' } : t)
        }));
      }

      await new Promise(r => setTimeout(r, 1000));

      // --- PHASE 3: HANDS ---
      setState(prev => ({ ...prev, phase: WorkflowPhase.HANDS }));
      addLog(`Handing off to Thirdweb Executor...`, 'Executor');

      // 1. Contract Generation (Mocked for now as we removed Gemini)
      addLog(`Generating contract artifacts...`, 'Executor');
      const code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ${goal.split(' ')[0] || 'Heaven'}Protocol {
    string public purpose = "${goal}";
    address public owner;

    constructor() {
        owner = msg.sender;
    }
}`; // Simple mock contract based on goal
      
      updateFileTree('Contract.sol', code, 'src/contracts');
      updateFileTree('deploy.ts', `import { deployContract } from 'thirdweb';\n\n// Deployment script for Contract.sol\nconst main = async () => {\n  console.log("Deploying...");\n};`, 'scripts');
      
      // Typewriter effect
      let currentCode = "";
      const step = 4;
      for (let i = 0; i < code.length; i += step) {
        currentCode += code.slice(i, i + step);
        setDisplayedCode(currentCode);
        await new Promise(r => setTimeout(r, 1));
      }
      
      addLog(`Contract compiled successfully.`, 'Executor', 'success');

      // 2. Frontend Generation (Mocked)
      addLog(`Scaffolding frontend UI components...`, 'Executor');
      
      updateFileTree('App.tsx', `export default function App() { return <div>${goal} Dashboard</div> }`, 'src');
      await new Promise(r => setTimeout(r, 200));
      
      addLog(`Frontend artifacts generated.`, 'Executor', 'success');

      // 3. Deployment
      addLog(`Deploying to Base Sepolia via Session Key...`, 'Executor', 'warning');
      await new Promise(r => setTimeout(r, 2000));

      const txHash = `0x${Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      addLog(`Transaction confirmed: ${txHash}`, 'Executor', 'success');
      setState(prev => ({ ...prev, phase: WorkflowPhase.COMPLETED, finalArtifact: 'Deployed' }));
      
      // Finalize
      setState(prev => ({ 
          ...prev, 
          agents: prev.agents.map(a => ({...a, status: 'done'})),
          plan: prev.plan.map(p => ({...p, status: 'completed'}))
      }));
      setIsProcessing(false);

    } catch (error: any) {
      console.error(error);
      addLog(`Critical Failure: ${error.message}`, 'System', 'error');
      setState(prev => ({ ...prev, phase: WorkflowPhase.ERROR }));
      setIsProcessing(false);
    }
  };

  // Content Renderer
  const renderMainContent = () => {
      if (activeTab === 'preview') {
          return (
              <div className="h-full flex flex-col items-center justify-center bg-white text-black p-8 rounded-lg overflow-hidden relative">
                  <div className="absolute top-0 left-0 right-0 bg-gray-100 border-b border-gray-200 p-2 flex items-center gap-2">
                      <div className="flex gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                      </div>
                      <div className="flex-1 bg-white rounded text-[10px] text-gray-500 text-center py-1 font-mono">
                          localhost:3000
                      </div>
                  </div>
                  <div className="text-center space-y-4 max-w-md mt-8">
                      <div className="w-16 h-16 bg-black rounded-xl mx-auto flex items-center justify-center text-white font-serif text-2xl">H</div>
                      <h2 className="text-2xl font-bold font-serif">Dashboard</h2>
                      <p className="text-gray-500 text-sm">
                          Generated for: {state.goal}
                      </p>
                      <button className="bg-black text-white px-6 py-2 rounded-full text-sm font-medium hover:scale-105 transition-transform">
                          Connect Wallet
                      </button>
                  </div>
              </div>
          );
      }
      
      if (state.files.length === 0) {
           return (
            <div className="h-full flex flex-col items-center justify-center text-heaven-muted/40 text-sm font-mono gap-4">
                <HLogo className="w-16 h-16 opacity-10 grayscale" />
                <span>Waiting for Architect...</span>
            </div>
           );
      }

      if (state.activeFileId) {
          let content = "";
          let fileName = "";
          const findFile = (nodes: FileNode[]) => {
              for (const node of nodes) {
                  if (node.id === state.activeFileId) {
                      content = node.content || "";
                      fileName = node.name;
                      return;
                  }
                  if (node.children) findFile(node.children);
              }
          };
          findFile(state.files);

          return (
             <div className="animate-fade-in h-full flex flex-col">
                <div className="flex items-center justify-between border-b border-heaven-border/50 pb-2 mb-4">
                    <span className="text-heaven-muted text-xs uppercase tracking-widest">{fileName}</span>
                    <span className="text-emerald-500 text-xs uppercase tracking-widest">
                        {state.phase === WorkflowPhase.COMPLETED ? 'Verified' : 'Draft'}
                    </span>
                </div>
                <div className="flex-1 overflow-auto custom-scrollbar">
                    <pre className="text-heaven-text/90 font-mono text-xs md:text-sm leading-relaxed">
                      {fileName.endsWith('.json') ? (
                          <code className="language-json">{content}</code>
                      ) : (
                          <code className="language-solidity">{content === displayedCode && fileName === 'Contract.sol' ? displayedCode : content}</code>
                      )}
                    </pre>
                </div>
             </div>
          );
      }
      
      return null;
  };

  if (showLanding) {
      return <LandingPage onEnter={() => setShowLanding(false)} />;
  }

  return (
    <div className="h-screen bg-heaven-bg text-heaven-text font-sans selection:bg-heaven-accent selection:text-heaven-bg flex flex-col overflow-hidden animate-fade-in">
      
      {/* Top Header */}
      <header className="border-b border-heaven-border/50 bg-heaven-bg/80 shrink-0 h-14 flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-4">
            <HLogo className="w-8 h-8" />
            <div className="h-4 w-px bg-heaven-border"></div>
            <div className="flex items-center gap-2 text-xs font-mono text-heaven-muted">
                <span className="text-heaven-text font-bold">Project:</span>
                {state.goal ? state.goal.substring(0, 30) + (state.goal.length > 30 ? '...' : '') : 'Untitled'}
            </div>
          </div>
          
          <div className="flex items-center gap-6 text-xs font-mono">
             <div className="flex items-center gap-2 text-heaven-muted">
                 Status: <span className={state.phase === WorkflowPhase.COMPLETED ? "text-emerald-400" : "text-heaven-text"}>{state.phase}</span>
             </div>
             <div className="flex items-center gap-2 bg-heaven-surface border border-heaven-border px-3 py-1.5 rounded-full">
                <Wallet className="w-3 h-3" />
                <span className="tabular-nums text-heaven-text">{walletBalance.toFixed(4)} ETH</span>
             </div>
          </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar: Explorer & Agents */}
        <aside className="w-64 border-r border-heaven-border bg-heaven-surface/30 flex flex-col shrink-0 hidden md:flex">
           {/* File Explorer */}
           <div className="flex-1 overflow-hidden border-b border-heaven-border flex flex-col">
              <FileExplorer 
                  files={state.files} 
                  activeFileId={state.activeFileId} 
                  onFileSelect={(id) => setState(p => ({...p, activeFileId: id}))} 
              />
           </div>
           
           {/* Agents */}
           <div className="h-1/3 flex flex-col bg-heaven-bg">
                <div className="px-3 py-2 border-b border-heaven-border/50 border-t border-heaven-border flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-heaven-muted">Workforce</span>
                    <span className="text-heaven-muted text-xs font-mono">{state.agents.length} active</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {state.agents.map(agent => <AgentCard key={agent.id} agent={agent} />)}
                    {state.phase === WorkflowPhase.WORKFORCE && (
                        <div className="p-2 border border-dashed border-heaven-border rounded flex items-center justify-center gap-2 text-heaven-muted text-xs animate-pulse">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Searching Edenlayer...
                        </div>
                    )}
                </div>
           </div>
        </aside>

        {/* Center: Editor / View */}
        <main className="flex-1 flex flex-col min-w-0 bg-heaven-bg relative">
            
            {/* Toolbar */}
            <div className="h-10 border-b border-heaven-border flex items-center justify-between px-4 bg-heaven-bg">
                 <div className="flex items-center gap-1">
                     <button 
                        onClick={() => setActiveTab('editor')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono transition-colors ${activeTab === 'editor' ? 'bg-heaven-surface text-heaven-text' : 'text-heaven-muted hover:text-heaven-text'}`}
                     >
                         <Code2 className="w-3.5 h-3.5" /> Editor
                     </button>
                     <button 
                        onClick={() => setActiveTab('preview')}
                        disabled={state.phase !== WorkflowPhase.COMPLETED}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono transition-colors ${activeTab === 'preview' ? 'bg-heaven-surface text-heaven-text' : 'text-heaven-muted hover:text-heaven-text'} ${state.phase !== WorkflowPhase.COMPLETED ? 'opacity-50 cursor-not-allowed' : ''}`}
                     >
                         <Eye className="w-3.5 h-3.5" /> Preview App
                     </button>
                 </div>
                 
                 {state.phase !== WorkflowPhase.IDLE && (
                     <WorkflowStatus phase={state.phase} />
                 )}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden p-6 relative">
                 {renderMainContent()}
            </div>
            
            {/* Bottom: Terminal & Prompt */}
            <div className="h-64 border-t border-heaven-border bg-heaven-surface/50 flex flex-col shrink-0">
                 <div className="flex-1 overflow-hidden relative">
                    <TerminalLog logs={state.logs} />
                 </div>
                 
                 {/* Persistent Command Input */}
                 <div className="p-4 bg-heaven-bg border-t border-heaven-border">
                     <div className="relative flex items-center">
                         <div className="absolute left-4 text-heaven-muted">
                             {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Terminal className="w-4 h-4" />}
                         </div>
                         <input 
                            type="text"
                            value={goalInput}
                            onChange={(e) => setGoalInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCommand()}
                            placeholder={
                                state.phase === WorkflowPhase.IDLE 
                                  ? "Describe your dApp goal to initialize architecture..." 
                                  : (isProcessing ? "System processing..." : (state.refinementSuggestion ? `Refine instructions (e.g., '${state.refinementSuggestion}')...` : "Refine instructions..."))
                            }
                            disabled={isProcessing}
                            className="w-full bg-heaven-surface border border-heaven-border rounded-lg pl-10 pr-12 py-3 text-sm font-mono text-heaven-text focus:outline-none focus:border-heaven-muted transition-colors placeholder:text-heaven-muted/50 disabled:opacity-50 disabled:cursor-not-allowed"
                         />
                         <button 
                            onClick={handleCommand}
                            disabled={!goalInput.trim() || isProcessing}
                            className="absolute right-2 p-1.5 bg-heaven-text text-black rounded hover:bg-white transition-colors disabled:opacity-50"
                         >
                             <Send className="w-3.5 h-3.5" />
                         </button>
                     </div>
                 </div>
            </div>
        </main>

      </div>
    </div>
  );
}