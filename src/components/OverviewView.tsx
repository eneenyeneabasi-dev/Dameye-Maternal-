import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  HeartPulse,
  PhoneCall,
  Stethoscope,
} from 'lucide-react';
import { getWeekEducation, RED_FLAG_MATRIX } from '../data/pregnancyEducation';
import { useCareStore } from '../services/careStore';
import {
  calculateDueDateFromLmp,
  calculateGestationalAge,
} from '../utils/maternalClinical';
import { KickStatusLabel, TriageStatusLabel } from './ClinicalStatusIndicator';
import type { AppSection } from './TopNav';

interface OverviewViewProps {
  onNavigate: (section: AppSection) => void;
}

export function OverviewView({ onNavigate }: OverviewViewProps) {
  const { activeCarePlan, vitals, kickSessions, appointments, updateDueDate } =
    useCareStore();

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [midwifeImgFailed, setMidwifeImgFailed] = useState(false);
  const [showEddEditor, setShowEddEditor] = useState(false);
  const [lmpInput, setLmpInput] = useState('');
  const [eddInput, setEddInput] = useState(activeCarePlan?.dueDate || '2027-03-06');
  const [eddMessage, setEddMessage] = useState<string | null>(null);

  if (!activeCarePlan) return null;

  const ga = calculateGestationalAge(activeCarePlan.dueDate);
  const currentWeekGuide = getWeekEducation(Math.max(4, Math.min(40, ga.weeks)));
  const latestVital = vitals[0] || null;
  const latestKick = kickSessions[0] || null;
  const nextAppointment =
    appointments.find((a) => a.status === 'scheduled') || null;

  const handleApplyLmp = () => {
    if (!lmpInput) return;
    try {
      const computedEdd = calculateDueDateFromLmp(lmpInput);
      setEddInput(computedEdd);
      setEddMessage(`Estimated due date calculated from LMP: ${computedEdd}`);
    } catch {
      setEddMessage('Please choose a valid Last Menstrual Period date.');
    }
  };

  const handleSaveDueDate = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(eddInput)) {
      setEddMessage('Please enter a valid due date.');
      return;
    }
    await updateDueDate(eddInput);
    setShowEddEditor(false);
    setEddMessage(null);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Section 1: Editorial 2-Column Hero Split (items-stretch) */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-teal-800 mb-3">
              {activeCarePlan.patientName} · Week{' '}
              <span className="font-mono tabular-nums">{ga.weeks}</span> of 40 ·
              Trimester {ga.trimester}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold text-slate-900 leading-[1.15] tracking-tight text-balance mb-4">
              Guided maternal care from first heartbeat through the fourth
              trimester.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl mb-6">
              Shared clinical records, evidence-based week-by-week guidance,
              fetal movement tracking, and postpartum recovery support designed
              for expectant mothers and their midwives.
            </p>

            {/* Gestational Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                <span>
                  Gestational Progress ({ga.progressPercent}% complete)
                </span>
                <span className="font-mono tabular-nums">
                  Due {activeCarePlan.dueDate} · {ga.daysRemaining} days remaining
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-700 rounded-full transition-all duration-300"
                  style={{ width: `${ga.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('guide')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Week {currentWeekGuide.week} Guide
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('clinical')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Record Vitals &amp; Kick Count
              </button>
              <button
                type="button"
                onClick={() => setShowEddEditor((prev) => !prev)}
                className="px-3 py-2 text-xs font-medium text-teal-800 hover:underline whitespace-nowrap shrink-0"
              >
                {showEddEditor ? 'Close Due Date Calculator' : 'Adjust Due Date / LMP'}
              </button>
            </div>

            {showEddEditor && (
              <div className="pt-4 border-t border-slate-200 grid sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label
                    htmlFor="calc-lmp"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Calculate from LMP
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="calc-lmp"
                      type="date"
                      value={lmpInput}
                      onChange={(e) => setLmpInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleApplyLmp}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 whitespace-nowrap shrink-0"
                    >
                      Compute
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="calc-edd"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Estimated Due Date
                  </label>
                  <input
                    id="calc-edd"
                    type="date"
                    value={eddInput}
                    onChange={(e) => setEddInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md font-mono"
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => void handleSaveDueDate()}
                    className="w-full px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors"
                  >
                    Save Due Date
                  </button>
                </div>

                {eddMessage && (
                  <p className="sm:col-span-3 text-xs text-teal-800">{eddMessage}</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[280px]">
          {heroImgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-teal-50">
              <Stethoscope className="w-10 h-10 text-teal-700 mb-3" />
              <p className="text-sm font-medium text-slate-800">
                Midwifery Consultation Suite
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Continuous prenatal and postpartum clinical support
              </p>
            </div>
          ) : (
            <img
              src="/src/assets/images/nigerian_hero_midwife_consult_1797085343415.jpg"
              alt="Nigerian certified midwife consulting with a smiling Nigerian expectant mother in a sunlit maternity clinic"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </section>

      {/* Section 2: Full-Width 4-Column Clinical Snapshot Strip */}
      <section aria-label="Current care metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500 mb-1">Gestational Age</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {ga.weeks}w {ga.days}d
            </p>
            <p className="text-xs text-slate-600 mt-2">
              Fetal size approx. {currentWeekGuide.fetalSizeLabel} (
              {currentWeekGuide.fetalWeightG})
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-xs text-slate-500">Latest Blood Pressure</p>
              {latestVital && (
                <TriageStatusLabel status={latestVital.triageStatus} />
              )}
            </div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {latestVital
                ? `${latestVital.systolic}/${latestVital.diastolic}`
                : 'No reading'}
              {latestVital && (
                <span className="font-sans text-xs font-normal text-slate-500 ml-1.5">
                  mmHg
                </span>
              )}
            </p>
            <p className="text-xs text-slate-600 mt-2">
              {latestVital
                ? `Recorded ${latestVital.recordedDate}`
                : 'Log your first baseline reading'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-xs text-slate-500">Fetal Kick Activity</p>
              {latestKick && <KickStatusLabel status={latestKick.status} />}
            </div>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {latestKick ? `${latestKick.kickCount} kicks` : 'Not logged'}
            </p>
            <p className="text-xs text-slate-600 mt-2">
              {latestKick
                ? `Completed in ${latestKick.durationMinutes} min`
                : 'Recommended daily from Week 28'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500 mb-1">Next Scheduled Visit</p>
            <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums truncate">
              {nextAppointment
                ? `${nextAppointment.scheduledDate}`
                : 'None scheduled'}
            </p>
            <p className="text-xs text-slate-600 mt-2 truncate">
              {nextAppointment
                ? `${nextAppointment.scheduledTime} · ${nextAppointment.title}`
                : 'Schedule via Midwife Desk'}
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Care Team, Upcoming Appointments & Week Focus */}
      <section className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: This Week's Clinical Guidance + Upcoming Appointments */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Week {currentWeekGuide.week} Maternal &amp; Fetal Highlights
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('guide')}
                className="text-xs font-semibold text-teal-800 hover:underline whitespace-nowrap shrink-0"
              >
                Open Full 40-Week Guide
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 text-sm text-slate-600 leading-relaxed">
              <div>
                <h3 className="text-xs font-semibold text-slate-900 mb-1.5">
                  Fetal Development
                </h3>
                <p>{currentWeekGuide.fetalDevelopment}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 mb-1.5">
                  Clinical Screenings &amp; Nutrition
                </h3>
                <p>{currentWeekGuide.clinicalScreenings}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Prenatal &amp; Postpartum Schedule
              </h2>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {appointments.length} visits
              </span>
            </div>

            {appointments.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No appointments scheduled yet. Switch to Midwife Desk to book a
                visit.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {appointments.slice(0, 4).map((appt) => (
                  <div
                    key={appt.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {appt.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <span className="font-mono tabular-nums">
                          {appt.scheduledDate} · {appt.scheduledTime}
                        </span>{' '}
                        · {appt.location}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-slate-700 capitalize whitespace-nowrap">
                      {appt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Lead Midwife Card + Urgent Red-Flag Triage Guide */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                {midwifeImgFailed ? (
                  <div className="w-full h-full flex items-center justify-center bg-teal-50 text-teal-800 font-semibold text-lg">
                    CV
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/nigerian_midwife_portrait_1797085342905.jpg"
                    alt="Portrait of Nigerian lead certified nurse-midwife in sage clinical tunic"
                    referrerPolicy="no-referrer"
                    onError={() => setMidwifeImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Lead Midwifery Clinician</p>
                <h2 className="font-display text-lg font-semibold text-slate-900 truncate">
                  {activeCarePlan.midwifeName}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {activeCarePlan.parity} · Blood Group {activeCarePlan.bloodType}
                </p>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-200 text-sm text-slate-600">
              <p className="text-xs font-semibold text-slate-900 mb-1">
                Documented Birth &amp; Care Preference
              </p>
              <p className="leading-relaxed">{activeCarePlan.birthPreference}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('postpartum')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
              >
                <HeartPulse className="w-3.5 h-3.5" />
                Postpartum Care Plan
              </button>
              <button
                type="button"
                onClick={() => onNavigate('midwife')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:underline"
              >
                <Calendar className="w-3.5 h-3.5" />
                Midwife Chart View
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 text-red-800 mb-3">
              <PhoneCall className="w-4 h-4 shrink-0" />
              <h2 className="font-display text-lg font-semibold text-slate-900">
                When to Call Midwife Triage Immediately
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {RED_FLAG_MATRIX.slice(0, 4).map((item, idx) => (
                <div key={idx} className="py-3 first:pt-1 last:pb-0">
                  <p className="text-xs font-semibold text-slate-900">
                    {item.phase} · {item.symptom}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
