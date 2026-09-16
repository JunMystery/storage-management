import React from 'react';
import { Check, Clock, AlertCircle } from 'lucide-react';

export type StepState = 'completed' | 'current' | 'upcoming' | 'cancelled';

export interface LifecycleStep {
  label: string;
  subtext?: string;
  status: StepState;
}

interface LifecycleStepperProps {
  steps: LifecycleStep[];
  className?: string;
}

export const LifecycleStepper: React.FC<LifecycleStepperProps> = ({ steps, className = '' }) => {
  return (
    <div className={`w-full bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-sm ${className}`}>
      <div className="flex items-center justify-between relative">
        {steps.map((step, idx) => {
          const isFirst = idx === 0;

          return (
            <div key={idx} className="flex-1 flex flex-col items-center relative group">
              {/* Connector line behind nodes */}
              {!isFirst && (
                <div
                  className={`absolute top-4 -left-1/2 right-1/2 h-0.5 -z-0 transition-colors ${
                    step.status === 'completed' || step.status === 'current'
                      ? 'bg-emerald-500'
                      : step.status === 'cancelled'
                      ? 'bg-rose-500/50'
                      : 'bg-border'
                  }`}
                />
              )}

              {/* Step Node */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all z-10 ${
                  step.status === 'completed'
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-950/40'
                    : step.status === 'current'
                    ? 'bg-sky-500 text-white ring-4 ring-sky-500/20 shadow-md shadow-sky-950/40 animate-pulse'
                    : step.status === 'cancelled'
                    ? 'bg-rose-500 text-white'
                    : 'bg-surface-elevated text-slate-400 border border-border'
                }`}
              >
                {step.status === 'completed' ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : step.status === 'cancelled' ? (
                  <AlertCircle className="w-4 h-4" />
                ) : step.status === 'current' ? (
                  <Clock className="w-4 h-4" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              {/* Step Label & Subtext */}
              <div className="mt-2 text-center px-1">
                <span
                  className={`text-xs font-semibold block transition-colors ${
                    step.status === 'completed'
                      ? 'text-foreground'
                      : step.status === 'current'
                      ? 'text-sky-400'
                      : step.status === 'cancelled'
                      ? 'text-rose-400'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
                {step.subtext && (
                  <span className="text-[10px] text-slate-400 hidden sm:block mt-0.5 truncate max-w-[120px]">
                    {step.subtext}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
