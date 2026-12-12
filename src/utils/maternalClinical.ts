import type { ClinicalTriageStatus, KickSessionStatus } from '../types/maternal';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const FULL_GESTATION_DAYS = 280; // 40 weeks

function parseIsoDateUtc(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) {
    throw new Error(`Invalid ISO date string: "${iso}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month ||
    dt.getUTCDate() !== day
  ) {
    throw new Error(`Calendar date does not exist: "${iso}"`);
  }
  return dt;
}

export function formatIsoDateUtc(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateDueDateFromLmp(lmpIso: string): string {
  const lmp = parseIsoDateUtc(lmpIso);
  const edd = new Date(lmp.getTime() + FULL_GESTATION_DAYS * MS_PER_DAY);
  return formatIsoDateUtc(edd);
}

export interface GestationalAgeResult {
  weeks: number;
  days: number;
  totalDays: number;
  trimester: 1 | 2 | 3;
  progressPercent: number;
  daysRemaining: number;
  isPostTerm: boolean;
}

export function calculateGestationalAge(
  dueDateIso: string,
  referenceDateIso: string = formatIsoDateUtc(new Date())
): GestationalAgeResult {
  const due = parseIsoDateUtc(dueDateIso);
  const ref = parseIsoDateUtc(referenceDateIso);

  const daysUntilDue = Math.round((due.getTime() - ref.getTime()) / MS_PER_DAY);
  const rawTotalDays = FULL_GESTATION_DAYS - daysUntilDue;
  const clampedDays = Math.max(0, Math.min(308, rawTotalDays)); // 0 to 44 weeks

  const weeks = Math.floor(clampedDays / 7);
  const days = clampedDays % 7;

  let trimester: 1 | 2 | 3 = 1;
  if (weeks >= 28) {
    trimester = 3;
  } else if (weeks >= 14) {
    trimester = 2;
  }

  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((clampedDays / FULL_GESTATION_DAYS) * 100))
  );

  return {
    weeks,
    days,
    totalDays: clampedDays,
    trimester,
    progressPercent,
    daysRemaining: Math.max(0, daysUntilDue),
    isPostTerm: clampedDays >= 294, // 42w+0d
  };
}

export interface BpClassification {
  status: ClinicalTriageStatus;
  label: string;
  guidance: string;
}

export function classifyBloodPressure(
  systolic: number,
  diastolic: number
): BpClassification {
  if (!Number.isFinite(systolic) || !Number.isFinite(diastolic)) {
    throw new Error('Blood pressure values must be finite numbers.');
  }
  if (systolic < 50 || systolic > 260 || diastolic < 30 || diastolic > 160) {
    throw new Error('Blood pressure values are outside physiological bounds.');
  }

  if (systolic >= 160 || diastolic >= 110) {
    return {
      status: 'urgent',
      label: 'Urgent — Severe Range',
      guidance:
        'Severe-range blood pressure (>=160/110 mmHg). Contact your midwife or maternity triage unit immediately for preeclampsia evaluation.',
    };
  }

  if (systolic >= 140 || diastolic >= 90) {
    return {
      status: 'urgent',
      label: 'Urgent — Hypertensive',
      guidance:
        'Gestational hypertension threshold reached (>=140/90 mmHg). Rest seated for 15 minutes, repeat reading, and call your midwife today.',
    };
  }

  if (systolic >= 130 || diastolic >= 85 || systolic < 90 || diastolic < 55) {
    return {
      status: 'monitor',
      label: 'Monitor — Borderline',
      guidance:
        'Slightly outside typical prenatal baseline. Repeat measurement at rest in 4 hours and note any headache, visual changes, or swelling.',
    };
  }

  return {
    status: 'nominal',
    label: 'Nominal — Within Target',
    guidance:
      'Blood pressure is within healthy prenatal parameters. Continue routine home checks as advised by your midwife.',
  };
}

export interface KickEvaluation {
  status: KickSessionStatus;
  label: string;
  guidance: string;
}

export function evaluateKickSession(
  kickCount: number,
  elapsedMinutes: number
): KickEvaluation {
  if (kickCount < 0 || elapsedMinutes < 0) {
    throw new Error('Kick count and elapsed minutes cannot be negative.');
  }

  if (kickCount >= 10 && elapsedMinutes <= 120) {
    return {
      status: 'reassuring',
      label: 'Reassuring Pattern',
      guidance: `10+ distinct movements recorded within ${Math.max(1, Math.round(elapsedMinutes))} minutes. Fetal activity meets standard ACOG reassurance criteria.`,
    };
  }

  if (elapsedMinutes >= 120 && kickCount < 10) {
    return {
      status: 'contact_midwife',
      label: 'Contact Midwife Today',
      guidance:
        'Fewer than 10 movements detected over a 2-hour window. Drink cold water, lie on your left side, and contact your midwife or labor triage for NST assessment.',
    };
  }

  return {
    status: 'monitoring',
    label: 'Session In Progress',
    guidance:
      'Continue counting distinct rolls, kicks, or flutters until you reach 10 movements within a 2-hour rest window.',
  };
}

export interface EpdsResult {
  totalScore: number;
  riskTier: 'low' | 'moderate' | 'high';
  selfHarmFlag: boolean;
  label: string;
  guidance: string;
}

export function scoreEpds(answers: number[]): EpdsResult {
  if (answers.length !== 10) {
    throw new Error('EPDS requires exactly 10 item responses.');
  }
  for (const val of answers) {
    if (!Number.isInteger(val) || val < 0 || val > 3) {
      throw new Error(`Invalid EPDS item score: ${val}`);
    }
  }

  const totalScore = answers.reduce((sum, v) => sum + v, 0);
  const selfHarmFlag = answers[9] > 0;

  if (selfHarmFlag || totalScore >= 13) {
    return {
      totalScore,
      riskTier: 'high',
      selfHarmFlag,
      label: selfHarmFlag
        ? 'Urgent Support Recommended'
        : 'Elevated Perinatal Distress',
      guidance: selfHarmFlag
        ? 'You indicated thoughts of self-harm. Please reach out directly to your midwife, OB urgent line, or call/text 988 (Suicide & Crisis Lifeline) today. You do not have to carry this alone.'
        : 'Score >= 13 indicates possible postpartum depression or anxiety. Schedule a dedicated supportive review with your midwife or perinatal mental health specialist this week.',
    };
  }

  if (totalScore >= 10) {
    return {
      totalScore,
      riskTier: 'moderate',
      selfHarmFlag: false,
      label: 'Mild–Moderate Strain',
      guidance:
        'Score 10–12 suggests increased emotional load during the fourth trimester. Share this result with your midwife and prioritize protected sleep blocks.',
    };
  }

  return {
    totalScore,
    riskTier: 'low',
    selfHarmFlag: false,
    label: 'Low Screening Risk',
    guidance:
      'Score 0–9 is within the expected adjustment range. Continue regular emotional check-ins through weeks 6–12 postpartum.',
  };
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateVitalInputs(input: {
  systolic: number;
  diastolic: number;
  weightKg: number;
  fetalHeartBpm: number;
  symptoms: string;
  recordedDate: string;
}): string | null {
  if (!Number.isFinite(input.systolic) || input.systolic < 50 || input.systolic > 260) {
    return 'Systolic blood pressure must be between 50 and 260 mmHg.';
  }
  if (!Number.isFinite(input.diastolic) || input.diastolic < 30 || input.diastolic > 160) {
    return 'Diastolic blood pressure must be between 30 and 160 mmHg.';
  }
  if (input.diastolic >= input.systolic) {
    return 'Diastolic pressure must be lower than systolic pressure.';
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg < 30 || input.weightKg > 250) {
    return 'Maternal weight must be between 30 and 250 kg.';
  }
  if (!Number.isFinite(input.fetalHeartBpm) || input.fetalHeartBpm < 0 || input.fetalHeartBpm > 220) {
    return 'Fetal heart rate must be between 0 (not measured) and 220 bpm.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.recordedDate)) {
    return 'Please select a valid date.';
  }
  if (input.symptoms.trim().length > 300) {
    return 'Symptoms note must be 300 characters or fewer.';
  }
  return null;
}
