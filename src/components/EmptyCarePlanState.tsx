import React, { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { useCareStore } from '../services/careStore';

export function EmptyCarePlanState() {
  const { user, workspaceRole, createCarePlan } = useCareStore();
  const [patientName, setPatientName] = useState(
    user?.displayName || 'Expectant Mother'
  );
  const [midwifeName, setMidwifeName] = useState('Dr. Clara Vance, CNM');
  const [dueDate, setDueDate] = useState('2027-04-15');
  const [bloodType, setBloodType] = useState('O Positive');
  const [parity, setParity] = useState('G1P0');
  const [birthPreference, setBirthPreference] = useState(
    'Calm midwifery-led care with continuous partner support.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !midwifeName.trim() || !dueDate) {
      setError('Please complete patient name, midwife name, and due date.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createCarePlan({
        patientName,
        midwifeName,
        dueDate,
        bloodType,
        parity,
        birthPreference,
        asMidwife: workspaceRole === 'midwife',
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save care plan.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        <h1 className="font-display text-2xl font-semibold text-slate-900 mb-2">
          Begin Your Cloud Maternal Care Record
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          Your Google account is connected. Create your primary pregnancy and
          postpartum care record below so checkups, vitals, kick sessions, and
          midwife notes sync securely across sessions.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="init-patient"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Patient Full Name
              </label>
              <input
                id="init-patient"
                type="text"
                required
                maxLength={80}
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="init-midwife"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Assigned Midwife
              </label>
              <input
                id="init-midwife"
                type="text"
                required
                maxLength={80}
                value={midwifeName}
                onChange={(e) => setMidwifeName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="init-edd"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Estimated Due Date
              </label>
              <input
                id="init-edd"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="init-blood"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Blood Group &amp; Rh
              </label>
              <input
                id="init-blood"
                type="text"
                required
                maxLength={12}
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
            <div>
              <label
                htmlFor="init-parity"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Obstetric History
              </label>
              <input
                id="init-parity"
                type="text"
                required
                maxLength={40}
                value={parity}
                onChange={(e) => setParity(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="init-pref"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Care &amp; Birth Preferences
            </label>
            <textarea
              id="init-pref"
              rows={2}
              required
              maxLength={240}
              value={birthPreference}
              onChange={(e) => setBirthPreference(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors"
          >
            <CalendarPlus className="w-4 h-4" />
            {submitting ? 'Creating Care Plan...' : 'Create Maternal Care Record'}
          </button>
        </form>
      </div>
    </section>
  );
}
