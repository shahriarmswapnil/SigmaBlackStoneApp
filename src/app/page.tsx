'use client';

import { AppStateProvider } from '@/state/AppStateContext';
import { AppLayout } from '@/components/layout/AppLayout';
import WorkbookContainer from '@/components/layout/WorkbookContainer';

export default function Home() {
  return (
    <AppStateProvider>
      <AppLayout>
        <WorkbookContainer />
      </AppLayout>
    </AppStateProvider>
  );
}
