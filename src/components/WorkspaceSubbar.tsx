import { LogIn, LogOut, RotateCcw } from 'lucide-react';
import { useCareStore } from '../services/careStore';
import { calculateGestationalAge } from '../utils/maternalClinical';
import type { AppSection } from './TopNav';

interface WorkspaceSubbarProps {
  onRoleNavigate: (section: AppSection) => void;
}

export function WorkspaceSubbar({ onRoleNavigate }: WorkspaceSubbarProps) {
  const {
    user,
    syncMode,
    authError,
    workspaceRole,
    setWorkspaceRole,
    activeCarePlan,
    signInWithGoogle,
    signOutUser,
    resetDemoWorkspace,
  } = useCareStore();

  const ga = activeCarePlan
    ? calculateGestationalAge(activeCarePlan.dueDate)
    : null;

  const handleRoleChange = async (role: 'mother' | 'midwife') => {
    await setWorkspaceRole(role);
    if (role === 'midwife') {
      onRoleNavigate('midwife');
    } else {
      onRoleNavigate('overview');
    }
  };

  return (
    <div className="bg-slate-100/80 border-b border-slate-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4">
        {/* Role Switcher (Workspace Toolbar below fold) */}
        <div className="flex flex-wrap items-center gap-4">
          <div
            role="group"
            aria-label="Care perspective switcher"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
          >
            <button
              type="button"
              onClick={() => void handleRoleChange('mother')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                workspaceRole === 'mother'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mother Care View
            </button>
            <button
              type="button"
              onClick={() => void handleRoleChange('midwife')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                workspaceRole === 'midwife'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Midwife Clinical Desk
            </button>
          </div>

          {activeCarePlan && ga && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600">
              <span className="font-medium text-slate-800">
                {activeCarePlan.patientName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {ga.weeks}w+{ga.days}d
              </span>
              <span aria-hidden="true">·</span>
              <span>Trimester {ga.trimester}</span>
              <span aria-hidden="true">·</span>
              <span>Midwife: {activeCarePlan.midwifeName}</span>
            </div>
          )}
        </div>

        {/* Account & Sync Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {syncMode === 'cloud'
              ? `Cloud synced (${user?.email || 'Google Account'})`
              : 'Local preview'}
          </span>

          {syncMode === 'local' && (
            <button
              type="button"
              onClick={resetDemoWorkspace}
              title="Reset sample care records"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-white border border-teal-200 rounded-md hover:bg-teal-50 transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign in with Google
            </button>
          )}
        </div>
      </div>

      {authError && (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-2">
          <p className="text-xs text-red-700" role="alert">
            Sign-in notice: {authError}
          </p>
        </div>
      )}
    </div>
  );
}
