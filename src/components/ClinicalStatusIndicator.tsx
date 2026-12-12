import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ClinicalTriageStatus, KickSessionStatus } from '../types/maternal';

export function TriageStatusLabel({ status }: { status: ClinicalTriageStatus }) {
  if (status === 'urgent') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-800 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 text-red-700 shrink-0" aria-hidden="true" />
        Urgent Review
      </span>
    );
  }
  if (status === 'monitor') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
        Monitor Closely
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
      Nominal
    </span>
  );
}

export function KickStatusLabel({ status }: { status: KickSessionStatus }) {
  if (status === 'contact_midwife') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-800 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 text-red-700 shrink-0" aria-hidden="true" />
        Contact Midwife
      </span>
    );
  }
  if (status === 'monitoring') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
      Reassuring
    </span>
  );
}
