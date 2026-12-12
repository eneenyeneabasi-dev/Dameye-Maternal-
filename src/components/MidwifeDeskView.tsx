import React, { useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Search,
  Stethoscope,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useCareStore } from '../services/careStore';
import type {
  Appointment,
  ClinicalTriageStatus,
} from '../types/maternal';
import {
  calculateGestationalAge,
  formatIsoDateUtc,
} from '../utils/maternalClinical';
import { TriageStatusLabel } from './ClinicalStatusIndicator';

export function MidwifeDeskView() {
  const {
    carePlans,
    activeCarePlan,
    setActiveCarePlanId,
    vitals,
    appointments,
    careNotes,
    createCarePlan,
    updateCarePlanRisk,
    addAppointment,
    updateAppointmentStatus,
    addCareNote,
  } = useCareStore();

  const [riskFilter, setRiskFilter] = useState<'all' | ClinicalTriageStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [deskImgFailed, setDeskImgFailed] = useState(false);

  // New patient form
  const [newPatientName, setNewPatientName] = useState('');
  const [newDueDate, setNewDueDate] = useState('2027-05-01');
  const [newBloodType, setNewBloodType] = useState('A Positive');
  const [newParity, setNewParity] = useState('G1P0');
  const [newPreference, setNewPreference] = useState('');

  // Appointment scheduler form
  const [apptTitle, setApptTitle] = useState('');
  const [apptDate, setApptDate] = useState(() => formatIsoDateUtc(new Date()));
  const [apptTime, setApptTime] = useState('10:00 AM');
  const [apptType, setApptType] =
    useState<Appointment['visitType']>('prenatal');
  const [apptLocation, setApptLocation] = useState('Dameye Midwifery Suite 2B');

  // Midwife clinical note form
  const [midwifeNote, setMidwifeNote] = useState('');

  const filteredPlans = carePlans.filter((p) => {
    const matchesRisk = riskFilter === 'all' || p.riskLevel === riskFilter;
    const matchesSearch =
      !searchTerm.trim() ||
      p.patientName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRisk && matchesSearch;
  });

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName.trim()) return;
    await createCarePlan({
      patientName: newPatientName,
      midwifeName: 'Dr. Clara Vance, CNM',
      dueDate: newDueDate,
      bloodType: newBloodType,
      parity: newParity,
      birthPreference:
        newPreference.trim() || 'Comprehensive midwifery-led prenatal & postpartum care.',
      asMidwife: true,
    });
    setNewPatientName('');
    setNewPreference('');
    setShowNewPatient(false);
  };

  const handleScheduleVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCarePlan || !apptTitle.trim()) return;
    const ga = calculateGestationalAge(activeCarePlan.dueDate);
    await addAppointment({
      title: apptTitle,
      scheduledDate: apptDate,
      scheduledTime: apptTime,
      gestationalWeek: Math.max(1, ga.weeks),
      visitType: apptType,
      location: apptLocation,
    });
    setApptTitle('');
  };

  const handlePostClinicalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!midwifeNote.trim()) return;
    await addCareNote({ category: 'clinical', body: midwifeNote });
    setMidwifeNote('');
  };

  const activeGa = activeCarePlan
    ? calculateGestationalAge(activeCarePlan.dueDate)
    : null;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-teal-800 mb-2">
              Clinician Caseload &amp; Continuity Portal
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 text-balance mb-3">
              Midwife Clinical Desk
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              Monitor maternal triage risk across your caseload, review patient
              blood pressures and EPDS mood screenings, sign clinical notes, and
              coordinate prenatal and postpartum visits.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setShowNewPatient((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              {showNewPatient ? 'Close Intake Form' : 'Add Patient Care Plan'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[200px]">
          {deskImgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-50">
              <Stethoscope className="w-8 h-8 text-teal-700 mb-2" />
              <p className="text-xs text-slate-600">
                Midwifery Clinical Care Coordination
              </p>
            </div>
          ) : (
            <img
              src="/src/assets/images/nigerian_midwife_team_desk_1797085345371.jpg"
              alt="Two Nigerian certified midwives reviewing prenatal charts together at a maternity clinic desk"
              referrerPolicy="no-referrer"
              onError={() => setDeskImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </section>

      {showNewPatient && (
        <form
          onSubmit={handleCreatePatient}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-slate-900">
            New Patient Intake
          </h2>
          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="mw-patient-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Patient Name
              </label>
              <input
                id="mw-patient-name"
                type="text"
                required
                maxLength={80}
                value={newPatientName}
                onChange={(e) => setNewPatientName(e.target.value)}
                placeholder="e.g. Nadia Patel"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="mw-patient-edd"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Estimated Due Date
              </label>
              <input
                id="mw-patient-edd"
                type="date"
                required
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label
                htmlFor="mw-patient-blood"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Blood Type
              </label>
              <input
                id="mw-patient-blood"
                type="text"
                required
                maxLength={12}
                value={newBloodType}
                onChange={(e) => setNewBloodType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="mw-patient-parity"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Parity
              </label>
              <input
                id="mw-patient-parity"
                type="text"
                required
                maxLength={40}
                value={newParity}
                onChange={(e) => setNewParity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="mw-patient-pref"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Care Notes &amp; Birth Preferences
            </label>
            <input
              id="mw-patient-pref"
              type="text"
              maxLength={240}
              value={newPreference}
              onChange={(e) => setNewPreference(e.target.value)}
              placeholder="Initial intake notes or birth suite preferences"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
          >
            Create Patient Chart
          </button>
        </form>
      )}

      {/* Caseload Roster Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter caseload by triage status"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            {(
              [
                { id: 'all', label: 'All Patients' },
                { id: 'urgent', label: 'Urgent' },
                { id: 'monitor', label: 'Monitor' },
                { id: 'nominal', label: 'Nominal' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRiskFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  riskFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search caseload by patient name"
              placeholder="Search patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Patient</th>
                <th className="py-2.5 pr-4 font-medium">Care Stage</th>
                <th className="hidden md:table-cell py-2.5 pr-4 font-medium">Due Date</th>
                <th className="hidden md:table-cell py-2.5 pr-4 font-medium">Parity &amp; Rh</th>
                <th className="py-2.5 pr-4 font-medium">Triage Tier</th>
                <th className="py-2.5 font-medium text-right">Chart</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredPlans.map((plan) => {
                const ga = calculateGestationalAge(plan.dueDate);
                const isPostpartum = plan.parity
                  .toLowerCase()
                  .includes('postpartum');
                const isSelected = activeCarePlan?.id === plan.id;
                return (
                  <tr
                    key={plan.id}
                    className={isSelected ? 'bg-teal-50/50' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      {plan.patientName}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {isPostpartum
                        ? 'Postpartum'
                        : `${ga.weeks}w+${ga.days}d (T${ga.trimester})`}
                    </td>
                    <td className="hidden md:table-cell py-3 pr-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {plan.dueDate}
                    </td>
                    <td className="hidden md:table-cell py-3 pr-4 text-xs text-slate-600 whitespace-nowrap">
                      {plan.parity} · {plan.bloodType}
                    </td>
                    <td className="py-3 pr-4">
                      <TriageStatusLabel status={plan.riskLevel} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveCarePlanId(plan.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          isSelected
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? 'Active Chart' : 'Inspect Chart'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Active Patient Chart Inspector */}
      {activeCarePlan && activeGa && (
        <section className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Clinical Summary + Triage Escalation + Midwife Note */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900">
                    Chart: {activeCarePlan.patientName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                    {activeGa.weeks}w+{activeGa.days}d · EDD {activeCarePlan.dueDate}{' '}
                    · EPDS {activeCarePlan.epdsScore}/30
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="triage-select"
                    className="text-xs font-medium text-slate-600"
                  >
                    Triage:
                  </label>
                  <select
                    id="triage-select"
                    value={activeCarePlan.riskLevel}
                    onChange={(e) =>
                      void updateCarePlanRisk(
                        e.target.value as ClinicalTriageStatus
                      )
                    }
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="nominal">Nominal</option>
                    <option value="monitor">Monitor Closely</option>
                    <option value="urgent">Urgent Review</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">Latest BP</p>
                  <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                    {vitals[0]
                      ? `${vitals[0].systolic}/${vitals[0].diastolic}`
                      : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Guide Tasks</p>
                  <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                    {activeCarePlan.completedGuideItems.length}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Postpartum Tasks</p>
                  <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                    {activeCarePlan.completedPostpartumItems.length}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-800 mb-1">
                  Birth &amp; Care Preference
                </p>
                <p className="text-sm text-slate-600">
                  {activeCarePlan.birthPreference}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Add Signed Midwife Care Note
              </h3>
              <form onSubmit={handlePostClinicalNote} className="space-y-3">
                <textarea
                  aria-label="Midwife clinical note"
                  rows={3}
                  required
                  maxLength={1000}
                  value={midwifeNote}
                  onChange={(e) => setMidwifeNote(e.target.value)}
                  placeholder="Document fundal height, fetal lie, lab review, or postpartum follow-up guidance..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                >
                  Sign &amp; Publish Note
                </button>
              </form>

              <div className="divide-y divide-slate-200 pt-2">
                {careNotes.slice(0, 4).map((n) => (
                  <div key={n.id} className="py-3">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {n.authorName}
                      </span>{' '}
                      · <span className="capitalize">{n.category}</span>
                    </p>
                    <p className="text-sm text-slate-700 mt-1">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Appointment Scheduler & Visit Management */}
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={handleScheduleVisit}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Schedule Prenatal or Postpartum Visit
              </h3>
              <div>
                <label
                  htmlFor="appt-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Visit Title
                </label>
                <input
                  id="appt-title"
                  type="text"
                  required
                  maxLength={100}
                  value={apptTitle}
                  onChange={(e) => setApptTitle(e.target.value)}
                  placeholder="e.g. 32-Week Growth & Leopold Assessment"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="appt-date"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Date
                  </label>
                  <input
                    id="appt-date"
                    type="date"
                    required
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label
                    htmlFor="appt-time"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Time
                  </label>
                  <input
                    id="appt-time"
                    type="text"
                    required
                    maxLength={24}
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label
                    htmlFor="appt-type"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Type
                  </label>
                  <select
                    id="appt-type"
                    value={apptType}
                    onChange={(e) =>
                      setApptType(e.target.value as Appointment['visitType'])
                    }
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="prenatal">Prenatal</option>
                    <option value="ultrasound">Ultrasound</option>
                    <option value="lab">Lab Panel</option>
                    <option value="postpartum">Postpartum</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="appt-location"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Clinic Room / Location
                </label>
                <input
                  id="appt-location"
                  type="text"
                  required
                  maxLength={100}
                  value={apptLocation}
                  onChange={(e) => setApptLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
              >
                <CalendarPlus className="w-4 h-4" />
                Add Visit to Care Schedule
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-lg font-semibold text-slate-900 mb-3">
                Patient Visit Queue
              </h3>
              <div className="divide-y divide-slate-200">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {appt.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                        {appt.scheduledDate} · {appt.scheduledTime} ·{' '}
                        {appt.location}
                      </p>
                    </div>
                    {appt.status === 'scheduled' ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void updateAppointmentStatus(appt.id, 'completed')
                          }
                          aria-label={`Mark ${appt.title} completed`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Complete
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateAppointmentStatus(appt.id, 'cancelled')
                          }
                          aria-label={`Cancel ${appt.title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded hover:bg-slate-200"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-slate-600 capitalize">
                        {appt.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
