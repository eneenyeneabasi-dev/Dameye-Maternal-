import { useState } from 'react';
import {
  AlertCircle,
  Baby,
  CheckCircle2,
  CheckSquare,
  Save,
  Square,
} from 'lucide-react';
import {
  EPDS_QUESTIONS,
  POSTPARTUM_PHASES,
} from '../data/pregnancyEducation';
import { useCareStore } from '../services/careStore';
import { scoreEpds } from '../utils/maternalClinical';

export function PostpartumView() {
  const {
    activeCarePlan,
    togglePostpartumChecklistItem,
    saveEpdsScore,
  } = useCareStore();

  const [selectedPhaseId, setSelectedPhaseId] = useState<
    'immediate' | 'recovery' | 'fourth_trimester'
  >('immediate');
  const [epdsAnswers, setEpdsAnswers] = useState<number[]>(() =>
    Array(10).fill(0)
  );
  const [epdsSavedBanner, setEpdsSavedBanner] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const phase =
    POSTPARTUM_PHASES.find((p) => p.id === selectedPhaseId) ||
    POSTPARTUM_PHASES[0];
  const completedIds = activeCarePlan?.completedPostpartumItems || [];
  const epdsResult = scoreEpds(epdsAnswers);

  const handleSaveEpds = async () => {
    await saveEpdsScore(epdsResult.totalScore);
    setEpdsSavedBanner(
      `Screening score (${epdsResult.totalScore}/30 · ${epdsResult.label}) saved to care record.`
    );
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Hero Banner */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-teal-800 mb-2">
              Fourth Trimester &amp; Postnatal Continuity
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 text-balance mb-3">
              Postpartum Maternal Healing, Newborn Care &amp; Emotional Wellbeing
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Recovery does not end at delivery. Explore evidence-based guidance
              for physical healing, lactation and newborn output milestones, and
              validated perinatal mood screening reviewed alongside your
              midwife.
            </p>
          </div>

          <div
            role="group"
            aria-label="Postpartum recovery phase"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg self-start"
          >
            {POSTPARTUM_PHASES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPhaseId(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedPhaseId === p.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.timeframe}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[240px]">
          {imgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50">
              <Baby className="w-9 h-9 text-teal-700 mb-2" />
              <p className="text-sm font-medium text-slate-800">
                Fourth Trimester Care Suite
              </p>
            </div>
          ) : (
            <img
              src="/src/assets/images/nigerian_postpartum_mother_care_1797085343996.jpg"
              alt="Nigerian new mother gently cradling her sleeping newborn beside a woven bassinet with her midwife checking in"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </section>

      {/* Active Phase Clinical Guidance + Checklist */}
      <section className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-slate-200">
            <p className="text-xs text-teal-800 font-medium mb-1">
              {phase.timeframe}
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              {phase.title}
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {phase.summary}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                Maternal Physical Recovery
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc pl-4">
                {phase.physicalCare.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                Newborn Feeding &amp; Safe Sleep
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc pl-4">
                {phase.newbornCare.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                Emotional &amp; Rest Protection
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 leading-relaxed list-disc pl-4">
                {phase.emotionalCare.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-red-50/70 border border-red-200 rounded-lg p-4">
              <h3 className="text-xs font-semibold text-red-900 mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                Postpartum Red Flags ({phase.timeframe})
              </h3>
              <ul className="space-y-1.5 text-xs text-red-900 leading-relaxed list-disc pl-4">
                {phase.warningSigns.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Recovery Checklist */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Phase Milestones
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {phase.checklist.filter((c) => completedIds.includes(c.id)).length}/
              {phase.checklist.length}
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {phase.checklist.map((item) => {
              const checked = completedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void togglePostpartumChecklistItem(item.id)}
                  aria-pressed={checked}
                  className="w-full py-3.5 flex items-start gap-3 text-left hover:bg-slate-50 rounded px-2 -mx-2 transition-colors"
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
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
        </aside>
      </section>

      {/* Validated 10-Item EPDS Screening */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-teal-800 mb-1">
              Validated Perinatal Screening Tool
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Edinburgh Postnatal Depression Scale (EPDS)
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Select the response closest to how you have felt over the past 7
              days. Results help your midwife tailor emotional and sleep support.
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-500">Current Screening Total</p>
            <p
              data-testid="epds-total-score"
              className="font-mono text-3xl font-semibold text-slate-900 tabular-nums"
            >
              {epdsResult.totalScore}
              <span className="text-sm font-normal text-slate-500"> / 30</span>
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {EPDS_QUESTIONS.map((q, idx) => (
            <fieldset
              key={q.id}
              className="border border-slate-200 rounded-lg p-4 space-y-2.5"
            >
              <legend className="text-xs font-semibold text-slate-900 px-1">
                {q.id}. {q.prompt}
              </legend>
              <div className="space-y-1.5">
                {q.options.map((opt) => {
                  const selected = epdsAnswers[idx] === opt.score;
                  return (
                    <label
                      key={opt.label}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs cursor-pointer transition-colors ${
                        selected
                          ? 'bg-teal-50 text-teal-900 font-medium'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`epds-q-${q.id}`}
                        checked={selected}
                        onChange={() => {
                          setEpdsSavedBanner(null);
                          setEpdsAnswers((prev) =>
                            prev.map((v, i) => (i === idx ? opt.score : v))
                          );
                        }}
                        className="accent-teal-700"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        {/* Live Clinical Guidance Box */}
        <div
          className={`rounded-xl p-5 border flex flex-wrap items-center justify-between gap-4 ${
            epdsResult.riskTier === 'high'
              ? 'bg-red-50 border-red-200 text-red-900'
              : epdsResult.riskTier === 'moderate'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <div className="max-w-2xl">
            <p className="text-sm font-semibold flex items-center gap-2">
              {epdsResult.riskTier === 'low' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              {epdsResult.label} (Score {epdsResult.totalScore}/30)
            </p>
            <p className="text-xs mt-1 leading-relaxed">{epdsResult.guidance}</p>
          </div>

          <button
            type="button"
            onClick={() => void handleSaveEpds()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            Save Screening to Care Record
          </button>
        </div>

        {epdsSavedBanner && (
          <p className="text-xs font-medium text-teal-800" role="status">
            {epdsSavedBanner}
          </p>
        )}
      </section>
    </div>
  );
}
