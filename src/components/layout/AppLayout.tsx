'use client';

import { ReactNode } from 'react';
import { useAppState } from '@/state/AppStateContext';
import { NavSidebar } from '@/components/layout/NavSidebar';
import { HeaderBar } from '@/components/layout/HeaderBar';
import MobileOverlay from '@/components/layout/MobileOverlay';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { state, dispatch } = useAppState();

  const handleWorkbookSelect = (workbookId: string) => {
    dispatch({ type: 'SWITCH_WORKBOOK', payload: { workbookId } });
  };

  return (
    <>
      {/* Mobile overlay: shown at <1024px, prevents interaction */}
      <MobileOverlay />

      {/* Main application wrapper: max-width 1920px centered for ultra-wide screens */}
      <div className="hidden lg:flex min-h-screen max-w-[1920px] mx-auto w-full">
        {/* Left sidebar — narrower at compact (1024-1279px), full width at ≥1280px */}
        <NavSidebar
          activeWorkbookId={state.activeWorkbookId}
          onSelect={handleWorkbookSelect}
        />

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top header bar */}
          <HeaderBar />

          {/* Workbook content area */}
          <main className="flex-1 bg-gray-50 p-4 xl:p-6 overflow-hidden">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
