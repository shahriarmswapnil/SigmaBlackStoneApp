'use client';

import { WorkflowIndicator } from '@/components/shared/WorkflowIndicator';
import { useAppState } from '@/state/AppStateContext';

export function HeaderBar() {
  const { state } = useAppState();

  return (
    <header className="h-14 bg-citco-navy flex items-center justify-between px-4 xl:px-6 border-b border-white/10">
      {/* Left: Branding */}
      <div className="flex items-center gap-2 xl:gap-4">
        <span className="text-base xl:text-lg font-bold text-white tracking-wide">CITCO</span>
        <span className="text-xs xl:text-sm text-white/60">|</span>
        <span className="text-xs xl:text-sm font-medium text-white/80">Blackstone</span>
      </div>

      {/* Right: Workflow Indicator */}
      <WorkflowIndicator
        blockersCrystallized={state.blockersCrystallizedCount}
        totalBlockers={42}
        dealsComplete={state.allDealsCrystallized}
        investorsComplete={false}
      />
    </header>
  );
}
