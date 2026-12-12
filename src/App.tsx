/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ClinicalLogView } from './components/ClinicalLogView';
import { EmptyCarePlanState } from './components/EmptyCarePlanState';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MidwifeDeskView } from './components/MidwifeDeskView';
import { OverviewView } from './components/OverviewView';
import { PostpartumView } from './components/PostpartumView';
import { PregnancyGuideView } from './components/PregnancyGuideView';
import { TopNav, type AppSection } from './components/TopNav';
import { WorkspaceSubbar } from './components/WorkspaceSubbar';
import { CareStoreProvider, useCareStore } from './services/careStore';

function MaternalPortalShell() {
  const { authReady, cloudLoading, activeCarePlan, user } = useCareStore();
  const [activeSection, setActiveSection] = useState<AppSection>('overview');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view') as AppSection | null;
    if (
      viewParam &&
      ['overview', 'guide', 'clinical', 'postpartum', 'midwife'].includes(
        viewParam
      )
    ) {
      setActiveSection(viewParam);
    }
  }, []);

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onPrimaryAction={() => handleNavigate('clinical')}
      />
      <WorkspaceSubbar onRoleNavigate={handleNavigate} />

      <main className="flex-1">
        {!authReady || (user && cloudLoading) ? (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
            <div className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          </div>
        ) : !activeCarePlan ? (
          <EmptyCarePlanState />
        ) : (
          <>
            {activeSection === 'overview' && (
              <OverviewView onNavigate={handleNavigate} />
            )}
            {activeSection === 'guide' && <PregnancyGuideView />}
            {activeSection === 'clinical' && <ClinicalLogView />}
            {activeSection === 'postpartum' && <PostpartumView />}
            {activeSection === 'midwife' && <MidwifeDeskView />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Dameye Maternal · Clinical education &amp; midwifery care
            coordination. Always contact emergency services or labor triage for
            acute symptoms.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className="hover:text-slate-900"
            >
              Pregnancy Guide
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('postpartum')}
              className="hover:text-slate-900"
            >
              Postpartum Care
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('midwife')}
              className="hover:text-slate-900"
            >
              Midwife Desk
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CareStoreProvider>
        <MaternalPortalShell />
      </CareStoreProvider>
    </ErrorBoundary>
  );
}
