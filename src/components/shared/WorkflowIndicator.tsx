'use client';

import { determineWorkflowPhase, type PhaseState } from '@/utils/workflow';

export interface WorkflowIndicatorProps {
  blockersCrystallized: number;
  totalBlockers: number; // always 42
  dealsComplete: boolean;
  investorsComplete: boolean;
}

function getPhaseStyles(state: PhaseState): { bg: string; text: string; dot: string } {
  switch (state) {
    case 'Complete':
      return {
        bg: 'bg-green-100',
        text: 'text-green-700',
        dot: 'bg-green-500',
      };
    case 'In Progress':
      return {
        bg: 'bg-amber-100',
        text: 'text-amber-700',
        dot: 'bg-amber-500',
      };
    case 'Not Started':
    default:
      return {
        bg: 'bg-gray-100',
        text: 'text-gray-500',
        dot: 'bg-gray-400',
      };
  }
}

export function WorkflowIndicator({
  blockersCrystallized,
  totalBlockers,
  dealsComplete,
  investorsComplete,
}: WorkflowIndicatorProps) {
  const phases = determineWorkflowPhase(
    blockersCrystallized,
    dealsComplete,
    investorsComplete
  );

  const steps: { label: string; detail: string; state: PhaseState }[] = [
    {
      label: 'Blockers',
      detail: `${blockersCrystallized}/${totalBlockers} crystallized`,
      state: phases.blockers,
    },
    {
      label: 'Deals',
      detail: phases.deals,
      state: phases.deals,
    },
    {
      label: 'Investors',
      detail: phases.investors,
      state: phases.investors,
    },
  ];

  return (
    <div className="flex items-center gap-1">
      {steps.map((step, index) => {
        const styles = getPhaseStyles(step.state);
        return (
          <div key={step.label} className="flex items-center">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${styles.bg}`}
            >
              <span className={`w-2 h-2 rounded-full ${styles.dot}`} />
              <span className={`text-xs font-medium ${styles.text}`}>
                {step.label}
              </span>
              <span className={`text-xs ${styles.text} opacity-80`}>
                {step.detail}
              </span>
            </div>
            {index < steps.length - 1 && (
              <svg
                className="w-4 h-4 text-gray-400 mx-1 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}
