import { useState } from 'react';
import { CheckSquare, Square, Utensils } from 'lucide-react';
import { getWeekEducation } from '../data/pregnancyEducation';
import { useCareStore } from '../services/careStore';
import { calculateGestationalAge } from '../utils/maternalClinical';

const MILESTONE_WEEKS = [4, 8, 12, 16, 20, 24, 28, 32, 36, 40];

export function PregnancyGuideView() {
  const { activeCarePlan, toggleGuideChecklistItem } = useCareStore();
  const initialWeek = activeCarePlan
    ? Math.max(
        4,
        Math.min(40, calculateGestationalAge(activeCarePlan.dueDate).weeks)
      )
    : 28;

  const [selectedWeek, setSelectedWeek] = useState<number>(initialWeek);
  const [trimesterFilter, setTrimesterFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [imgFailed, setImgFailed] = useState(false);

  const guide = getWeekEducation(selectedWeek);
  const completedIds = activeCarePlan?.completedGuideItems || [];

  const filteredMilestones = MILESTONE_WEEKS.filter((w) => {
    if (trimesterFilter === 'all') return true;
    if (trimesterFilter === 1) return w <= 13;
    if (trimesterFilter === 2) return w >= 14 && w <= 27;
    return w >= 28;
  });

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Interactive Trimester / Week Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-6">
          <div>
            <p className="text-xs font-medium text-teal-800 mb-1.5">
              Maternal Health Education · Weeks 4–40
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 text-balance">
              Week-by-Week Pregnancy &amp; Clinical Preparation Guide
            </h1>
          </div>

          <div
            role="group"
            aria-label="Filter milestones by trimester"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            {(
              [
                { id: 'all', label: 'All Weeks' },
                { id: 1, label: 'Trimester 1' },
                { id: 2, label: 'Trimester 2' },
                { id: 3, label: 'Trimester 3' },
              ] as const
            ).map((tab) => (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => {
                  setTrimesterFilter(tab.id);
                  if (tab.id === 1 && selectedWeek > 13) setSelectedWeek(12);
                  if (tab.id === 2 && (selectedWeek < 14 || selectedWeek > 27))
                    setSelectedWeek(20);
                  if (tab.id === 3 && selectedWeek < 28) setSelectedWeek(28);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  trimesterFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Continuous Week Scrubber */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <label htmlFor="week-scrubber" className="font-semibold text-slate-800">
              Selected Gestational Week:{' '}
              <span className="font-mono tabular-nums text-teal-800">
                Week {selectedWeek}
              </span>
            </label>
            <span className="font-mono tabular-nums">
              Trimester {guide.trimester} · Size: {guide.fetalSizeLabel} (
              {guide.fetalLengthCm}, {guide.fetalWeightG})
            </span>
          </div>
          <input
            id="week-scrubber"
            type="range"
            min={4}
            max={40}
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(Number(e.target.value))}
            className="w-full accent-teal-700 cursor-pointer"
          />

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {filteredMilestones.map((wk) => (
              <button
                key={wk}
                type="button"
                onClick={() => setSelectedWeek(wk)}
                className={`px-3 py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  selectedWeek === wk
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Wk {wk}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Split */}
      <section className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="font-display text-2xl font-semibold text-slate-900">
                  Week {guide.week}: {guide.fetalSizeLabel}
                </h2>
                <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                  Trimester {guide.trimester} · Length {guide.fetalLengthCm} ·
                  Approx. Weight {guide.fetalWeightG}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Fetal Growth &amp; Physiology
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {guide.fetalDevelopment}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Maternal Body Adaptation
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {guide.maternalChanges}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 grid sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Nutrition &amp; Micronutrient Priority
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {guide.nutritionFocus}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Midwife Visits &amp; Clinical Screenings
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {guide.clinicalScreenings}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Preparation Checklist */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Week {guide.week} Care &amp; Preparation Checklist
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {
                  guide.checklist.filter((item) =>
                    completedIds.includes(item.id)
                  ).length
                }
                /{guide.checklist.length} done
              </span>
            </div>

            <div className="divide-y divide-slate-200">
              {guide.checklist.map((item) => {
                const checked = completedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void toggleGuideChecklistItem(item.id)}
                    aria-pressed={checked}
                    className="w-full py-3.5 flex items-center gap-3 text-left hover:bg-slate-50/70 transition-colors rounded px-2 -mx-2"
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-teal-700 shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        checked ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Editorial Nourishment & Key Micronutrient Reference */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-[4/3] bg-slate-100">
              {imgFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-50">
                  <Utensils className="w-8 h-8 text-teal-700 mb-2" />
                  <p className="text-xs text-slate-600">
                    Maternal Nourishment Reference
                  </p>
                </div>
              ) : (
                <img
                  src="/src/assets/images/nigerian_pregnancy_guide_moment_1797085343812.jpg"
                  alt="Nigerian expectant mother reading a prenatal wellness guide beside fresh fruit and hydration"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Daily Prenatal Targets
              </h3>
              <dl className="divide-y divide-slate-200 text-xs">
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-600">Folate / Folic Acid</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">
                    600 mcg/day
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-600">Elemental Iron</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">
                    27 mg/day
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-600">Calcium</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">
                    1,000 mg/day
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-600">DHA Omega-3</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">
                    200–300 mg/day
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-slate-600">Hydration</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">
                    2.3–2.8 L/day
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
