import React from 'react';
import { WorkflowPhase } from '../types';
import { Cpu, Users, Hammer, CheckCircle2 } from './Icons';

interface WorkflowStatusProps {
  phase: WorkflowPhase;
}

export const WorkflowStatus: React.FC<WorkflowStatusProps> = ({ phase }) => {
  const steps = [
    { id: WorkflowPhase.ARCHITECT, label: 'The Architect', icon: Cpu, desc: 'NullShot Planning' },
    { id: WorkflowPhase.WORKFORCE, label: 'The Workforce', icon: Users, desc: 'Edenlayer Hiring' },
    { id: WorkflowPhase.HANDS, label: 'The Hands', icon: Hammer, desc: 'Thirdweb Execution' },
  ];

  const getCurrentStepIndex = () => {
    switch (phase) {
      case WorkflowPhase.IDLE: return -1;
      case WorkflowPhase.ARCHITECT: return 0;
      case WorkflowPhase.WORKFORCE: return 1;
      case WorkflowPhase.HANDS: return 2;
      case WorkflowPhase.COMPLETED: return 3;
      default: return -1;
    }
  };

  const currentIndex = getCurrentStepIndex();

  return (
    <div className="w-full flex justify-between items-center relative mb-8 px-4">
      {/* Connecting Line */}
      <div className="absolute top-1/2 left-0 w-full h-0.5 bg-heaven-border -z-10 transform -translate-y-1/2" />
      
      {steps.map((step, index) => {
        const isActive = index === currentIndex;
        const isCompleted = index < currentIndex;
        const Icon = isCompleted ? CheckCircle2 : step.icon;

        return (
          <div key={step.id} className="flex flex-col items-center gap-2 bg-heaven-bg px-4 z-10">
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500
              ${isActive || isCompleted ? 'border-heaven-accent bg-heaven-surface shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'border-heaven-border bg-heaven-bg text-heaven-muted'}
            `}>
              <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
            </div>
            <div className="text-center">
              <div className={`text-sm font-bold tracking-wide ${isActive || isCompleted ? 'text-heaven-text' : 'text-heaven-muted'}`}>
                {step.label}
              </div>
              <div className="text-[10px] text-heaven-muted uppercase tracking-wider">{step.desc}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};