import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { useCareStore } from '../services/careStore';
import type { CareNoteCategory } from '../types/maternal';
import {
  classifyBloodPressure,
  evaluateKickSession,
  formatIsoDateUtc,
  validateVitalInputs,
} from '../utils/maternalClinical';
import { KickStatusLabel, TriageStatusLabel } from './ClinicalStatusIndicator';

export function ClinicalLogView() {
  const {
    activeCarePlan,
    vitals,
    kickSessions,
    careNotes,
    workspaceRole,
    addVitalReading,
    deleteVitalReading,
    addKickSession,
    addCareNote,
  } = useCareStore();

  // Blood Pressure & Vitals form state
  const [systolic, setSystolic] = useState('118');
  const [diastolic, setDiastolic] = useState('76');
  const [weightKg, setWeightKg] = useState('66.4');
  const [fetalHeartBpm, setFetalHeartBpm] = useState('142');
  const [recordedDate, setRecordedDate] = useState(() =>
    formatIsoDateUtc(new Date())
  );
  const [symptoms, setSymptoms] = useState('');
  const [vitalError, setVitalError] = useState<string | null>(null);
  const [vitalSaving, setVitalSaving] = useState(false);

  // Interactive Fetal Kick Counter state
  const [kickRunning, setKickRunning] = useState(false);
  const [kickCount, setKickCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [kickNotes, setKickNotes] = useState('');
  const [kickSaving, setKickSaving] = useState(false);

  // Care note composer
  const [noteCategory, setNoteCategory] = useState<CareNoteCategory>('clinical');
  const [noteBody, setNoteBody] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [clinicalImgFailed, setClinicalImgFailed] = useState(false);

  useEffect(() => {
    if (!kickRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [kickRunning]);

  if (!activeCarePlan) return null;

  const sysNum = Number(systolic);
  const diaNum = Number(diastolic);
  let liveBpPreview: ReturnType<typeof classifyBloodPressure> | null = null;
  if (
    Number.isFinite(sysNum) &&
    Number.isFinite(diaNum) &&
    sysNum >= 50 &&
    sysNum <= 260 &&
    diaNum >= 30 &&
    diaNum <= 160 &&
    diaNum < sysNum
  ) {
    liveBpPreview = classifyBloodPressure(sysNum, diaNum);
  }

  const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
  const liveKickEval = evaluateKickSession(kickCount, elapsedSeconds / 60);

  const handleVitalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      systolic: Number(systolic),
      diastolic: Number(diastolic),
      weightKg: Number(weightKg),
      fetalHeartBpm: Number(fetalHeartBpm || 0),
      symptoms,
      recordedDate,
    };
    const err = validateVitalInputs(payload);
    if (err) {
      setVitalError(err);
      return;
    }
    setVitalError(null);
    setVitalSaving(true);
    try {
      await addVitalReading(payload);
      setSymptoms('');
    } catch (error) {
      setVitalError(
        error instanceof Error ? error.message : 'Unable to save vital reading.'
      );
    } finally {
      setVitalSaving(false);
    }
  };

  const handleSaveKickSession = async () => {
    setKickSaving(true);
    try {
      await addKickSession({
        kickCount,
        durationMinutes: elapsedMinutes,
        notes: kickNotes || 'Logged via fetal kick timer.',
        recordedDate: formatIsoDateUtc(new Date()),
      });
      setKickRunning(false);
      setKickCount(0);
      setElapsedSeconds(0);
      setKickNotes('');
    } finally {
      setKickSaving(false);
    }
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) {
      setNoteError('Please enter a clinical note or question before posting.');
      return;
    }
    setNoteError(null);
    await addCareNote({ category: noteCategory, body: noteBody });
    setNoteBody('');
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-xs font-medium text-teal-800 mb-2">
            Shared Clinical Monitoring · {activeCarePlan.patientName}
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 text-balance mb-3">
            Maternal Vitals, Fetal Movement &amp; Care Notes
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Record home or clinic blood pressure readings, fetal heart tones,
            and kick counts. Readings automatically screen against prenatal
            hypertension and movement reassurance thresholds for your midwife.
          </p>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[200px]">
          {clinicalImgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-50">
              <Stethoscope className="w-8 h-8 text-teal-700 mb-2" />
              <p className="text-xs text-slate-600">
                Antenatal Blood Pressure &amp; Fetal Monitoring
              </p>
            </div>
          ) : (
            <img
              src="/src/assets/images/nigerian_clinical_bp_checkup_1797085344018.jpg"
              alt="Nigerian midwife measuring blood pressure of a Nigerian pregnant woman in an antenatal clinic"
              referrerPolicy="no-referrer"
              onError={() => setClinicalImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </section>

      {/* Urgent Preeclampsia Alert if latest vital or live input is urgent */}
      {liveBpPreview?.status === 'urgent' && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-900">
              {liveBpPreview.label}
            </p>
            <p className="text-sm text-red-800 mt-1 leading-relaxed">
              {liveBpPreview.guidance}
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Vitals Entry + Fetal Kick Counter */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleVitalSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Log Checkup &amp; Vitals
              </h2>
              {liveBpPreview && <TriageStatusLabel status={liveBpPreview.status} />}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="vital-systolic"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Systolic (mmHg)
                </label>
                <input
                  id="vital-systolic"
                  type="number"
                  required
                  min={50}
                  max={260}
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <div>
                <label
                  htmlFor="vital-diastolic"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Diastolic (mmHg)
                </label>
                <input
                  id="vital-diastolic"
                  type="number"
                  required
                  min={30}
                  max={160}
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="vital-weight"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Weight (kg)
                </label>
                <input
                  id="vital-weight"
                  type="number"
                  step="0.1"
                  required
                  min={30}
                  max={250}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <div>
                <label
                  htmlFor="vital-fhr"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  FHR (bpm)
                </label>
                <input
                  id="vital-fhr"
                  type="number"
                  min={0}
                  max={220}
                  value={fetalHeartBpm}
                  onChange={(e) => setFetalHeartBpm(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <div>
                <label
                  htmlFor="vital-date"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Date
                </label>
                <input
                  id="vital-date"
                  type="date"
                  required
                  value={recordedDate}
                  onChange={(e) => setRecordedDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="vital-symptoms"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Symptoms &amp; Observations
              </label>
              <textarea
                id="vital-symptoms"
                rows={2}
                maxLength={300}
                placeholder="e.g. Resting well, mild evening ankle swelling, no headache"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            {vitalError && (
              <p className="text-xs text-red-700" role="alert">
                {vitalError}
              </p>
            )}

            <button
              type="submit"
              disabled={vitalSaving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {vitalSaving ? 'Saving Reading...' : 'Save Vitals Reading'}
            </button>
          </form>

          {/* Interactive Fetal Kick Counter */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Fetal Kick Counter
              </h2>
              <KickStatusLabel status={liveKickEval.status} />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Count 10 distinct kicks, rolls, or flutters while resting quietly
              on your left side. Standard target: 10 movements within 2 hours.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Movements</p>
                <p
                  data-testid="kick-count-value"
                  className="font-mono text-3xl font-semibold text-slate-900 tabular-nums"
                >
                  {kickCount}
                  <span className="text-sm font-normal text-slate-500">
                    {' '}
                    / 10
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Elapsed Time</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatTimer(elapsedSeconds)}
                </p>
              </div>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-700 transition-all duration-200"
                style={{ width: `${Math.min(100, kickCount * 10)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!kickRunning) setKickRunning(true);
                  setKickCount((c) => c + 1);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                <Activity className="w-4 h-4" />
                Record Kick (+1)
              </button>

              <button
                type="button"
                onClick={() => setKickRunning((r) => !r)}
                aria-label={kickRunning ? 'Pause kick timer' : 'Start kick timer'}
                className="px-3 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                {kickRunning ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setKickRunning(false);
                  setKickCount(0);
                  setElapsedSeconds(0);
                }}
                aria-label="Reset kick counter"
                className="px-3 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="kick-notes"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Session Note (optional)
              </label>
              <input
                id="kick-notes"
                type="text"
                maxLength={240}
                placeholder="e.g. Post-dinner active period"
                value={kickNotes}
                onChange={(e) => setKickNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="button"
              disabled={kickSaving || (kickCount === 0 && elapsedSeconds === 0)}
              onClick={() => void handleSaveKickSession()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 disabled:opacity-50 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {kickSaving ? 'Saving Session...' : 'Save Kick Session to Log'}
            </button>
          </div>
        </div>

        {/* Right Column: Vitals History Table + Kick History + Shared Care Notes */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Blood Pressure &amp; Checkup History
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {vitals.length} entries
              </span>
            </div>

            {vitals.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No vital readings logged yet. Record your first checkup on the
                left.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-3 font-medium">Date</th>
                      <th className="py-2.5 pr-3 font-medium">BP (mmHg)</th>
                      <th className="py-2.5 pr-3 font-medium text-right">
                        Weight
                      </th>
                      <th className="py-2.5 pr-3 font-medium text-right">FHR</th>
                      <th className="py-2.5 pr-3 font-medium">Status</th>
                      <th className="py-2.5 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {vitals.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                          {v.recordedDate}
                          <div className="font-sans text-[11px] text-slate-500 capitalize">
                            by {v.loggedByRole}
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                          {v.systolic}/{v.diastolic}
                          {v.symptoms && (
                            <p className="font-sans font-normal text-xs text-slate-600 mt-0.5 max-w-[220px] truncate">
                              {v.symptoms}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs tabular-nums text-slate-700 text-right whitespace-nowrap">
                          {v.weightKg.toFixed(1)} kg
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs tabular-nums text-slate-700 text-right whitespace-nowrap">
                          {v.fetalHeartBpm > 0 ? `${v.fetalHeartBpm} bpm` : '—'}
                        </td>
                        <td className="py-3 pr-3">
                          <TriageStatusLabel status={v.triageStatus} />
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void deleteVitalReading(v.id)}
                            aria-label={`Delete vital entry from ${v.recordedDate}`}
                            className="p-1.5 text-slate-400 hover:text-red-700 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Kick Sessions Log */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Recorded Fetal Kick Sessions
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {kickSessions.length} sessions
              </span>
            </div>

            {kickSessions.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No fetal kick sessions saved yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {kickSessions.map((k) => (
                  <div
                    key={k.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 flex items-baseline gap-1.5">
                        <span className="font-mono tabular-nums">
                          {k.kickCount} kicks
                        </span>
                        <span className="text-slate-500 font-normal">in</span>
                        <span className="font-mono tabular-nums">
                          {k.durationMinutes} min
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <span className="font-mono tabular-nums">
                          {k.recordedDate}
                        </span>
                        {k.notes ? ` · ${k.notes}` : ''}
                      </p>
                    </div>
                    <KickStatusLabel status={k.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Shared Midwife & Mother Care Notes */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Shared Midwife &amp; Mother Care Notes
              </h2>
              <span className="text-xs text-slate-500 capitalize">
                Posting as {workspaceRole}
              </span>
            </div>

            <form onSubmit={handleNoteSubmit} className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="note-category"
                  className="text-xs font-semibold text-slate-700"
                >
                  Category
                </label>
                <select
                  id="note-category"
                  value={noteCategory}
                  onChange={(e) =>
                    setNoteCategory(e.target.value as CareNoteCategory)
                  }
                  className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="clinical">Clinical Follow-up</option>
                  <option value="education">Maternal Education</option>
                  <option value="birth_plan">Birth Plan</option>
                  <option value="postpartum">Postpartum Care</option>
                </select>
              </div>
              <textarea
                aria-label="Care note message"
                rows={2}
                maxLength={1000}
                placeholder="Write a question for your midwife or clinical update..."
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
              {noteError && (
                <p className="text-xs text-red-700" role="alert">
                  {noteError}
                </p>
              )}
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Post Care Note
              </button>
            </form>

            <div className="divide-y divide-slate-200 pt-2">
              {careNotes.map((note) => (
                <div key={note.id} className="py-3.5">
                  <p className="text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-slate-800">
                      {note.authorName}
                    </span>{' '}
                    · <span className="capitalize">{note.authorRole}</span> ·{' '}
                    <span className="capitalize">
                      {note.category.replace('_', ' ')}
                    </span>
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {note.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
