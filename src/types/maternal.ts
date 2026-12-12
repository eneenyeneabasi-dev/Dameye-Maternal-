export type WorkspaceRole = 'mother' | 'midwife';
export type ClinicalTriageStatus = 'nominal' | 'monitor' | 'urgent';
export type KickSessionStatus = 'reassuring' | 'monitoring' | 'contact_midwife';
export type VisitType = 'prenatal' | 'ultrasound' | 'lab' | 'postpartum';
export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';
export type CareNoteCategory = 'clinical' | 'education' | 'postpartum' | 'birth_plan';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  workspaceMode: WorkspaceRole;
  updatedAt?: unknown;
}

export interface CarePlan {
  id: string;
  ownerUid: string;
  midwifeUid: string;
  patientName: string;
  midwifeName: string;
  dueDate: string; // YYYY-MM-DD
  bloodType: string;
  parity: string;
  riskLevel: ClinicalTriageStatus;
  birthPreference: string;
  completedGuideItems: string[];
  completedPostpartumItems: string[];
  epdsScore: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VitalReading {
  id: string;
  authorUid: string;
  loggedByRole: WorkspaceRole;
  systolic: number;
  diastolic: number;
  weightKg: number;
  fetalHeartBpm: number;
  symptoms: string;
  triageStatus: ClinicalTriageStatus;
  recordedDate: string; // YYYY-MM-DD
  createdAt?: unknown;
}

export interface KickSession {
  id: string;
  authorUid: string;
  kickCount: number;
  durationMinutes: number;
  status: KickSessionStatus;
  notes: string;
  recordedDate: string;
  createdAt?: unknown;
}

export interface Appointment {
  id: string;
  authorUid: string;
  title: string;
  scheduledDate: string;
  scheduledTime: string;
  gestationalWeek: number;
  visitType: VisitType;
  status: AppointmentStatus;
  location: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CareNote {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: WorkspaceRole;
  category: CareNoteCategory;
  body: string;
  createdAt?: unknown;
}

export interface WeekEducation {
  week: number;
  trimester: 1 | 2 | 3;
  fetalSizeLabel: string;
  fetalLengthCm: string;
  fetalWeightG: string;
  fetalDevelopment: string;
  maternalChanges: string;
  nutritionFocus: string;
  clinicalScreenings: string;
  checklist: { id: string; label: string }[];
}

export interface PostpartumPhase {
  id: 'immediate' | 'recovery' | 'fourth_trimester';
  title: string;
  timeframe: string;
  summary: string;
  physicalCare: string[];
  emotionalCare: string[];
  newbornCare: string[];
  warningSigns: string[];
  checklist: { id: string; label: string }[];
}

export interface EpdsQuestion {
  id: number;
  prompt: string;
  options: { label: string; score: number }[];
}
