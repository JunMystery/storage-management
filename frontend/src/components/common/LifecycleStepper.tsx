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
  variant?: 'default' | 'compact';
}

export const LifecycleStepper: React.FC<LifecycleStepperProps> = ({
  steps,
  className = '',
  variant = 'default',
}) => {
  const isCompact = variant === 'compact';

  return (
    <div
      className={
        isCompact
          ? `w-full ${className}`
          : `w-full bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-sm ${className}`
      }
    >
      <div className="flex items-center justify-between relative px-1">
        {steps.map((step, idx) => {
          const isFirst = idx === 0;

          return (
            <div key={idx} className="flex-1 flex flex-col items-center relative group">
              {/* Connector line behind nodes */}
              {!isFirst && (
                <div
                  className={`absolute -left-1/2 right-1/2 h-0.5 -z-0 transition-colors ${
                    isCompact ? 'top-[11px]' : 'top-4'
                  } ${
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
                className={`rounded-full flex items-center justify-center font-bold transition-all z-10 ${
                  isCompact ? 'w-[22px] h-[22px] text-[10px]' : 'w-8 h-8 text-xs'
                } ${
                  step.status === 'completed'
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : step.status === 'current'
                    ? isCompact
                      ? 'bg-sky-500 text-white ring-2 ring-sky-500/20 shadow-xs animate-pulse'
                      : 'bg-sky-500 text-white ring-4 ring-sky-500/20 shadow-md shadow-sky-950/40 animate-pulse'
                    : step.status === 'cancelled'
                    ? 'bg-rose-500 text-white'
                    : 'bg-surface-elevated text-slate-400 border border-border'
                }`}
              >
                {step.status === 'completed' ? (
                  <Check className={isCompact ? 'w-3 h-3 stroke-[2.5]' : 'w-4 h-4 stroke-[3]'} />
                ) : step.status === 'cancelled' ? (
                  <AlertCircle className={isCompact ? 'w-3 h-3' : 'w-4 h-4'} />
                ) : step.status === 'current' ? (
                  <Clock className={isCompact ? 'w-3 h-3' : 'w-4 h-4'} />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              {/* Step Label & Subtext */}
              <div className={`text-center px-1 ${isCompact ? 'mt-1' : 'mt-2'}`}>
                <span
                  className={`block transition-colors ${
                    isCompact ? 'text-[11px] font-semibold' : 'text-xs font-semibold'
                  } ${
                    step.status === 'completed'
                      ? isCompact
                        ? 'text-emerald-400'
                        : 'text-foreground'
                      : step.status === 'current'
                      ? 'text-sky-400'
                      : step.status === 'cancelled'
                      ? 'text-rose-400'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
                {!isCompact && step.subtext && (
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
