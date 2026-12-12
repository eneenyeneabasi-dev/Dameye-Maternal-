import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDueDateFromLmp,
  calculateGestationalAge,
  classifyBloodPressure,
  evaluateKickSession,
  scoreEpds,
  validateVitalInputs,
} from './maternalClinical';

test('Naegele rule adds 280 days to LMP', () => {
  assert.equal(calculateDueDateFromLmp('2026-01-01'), '2026-10-08');
});

test('Gestational age calculates exact weeks, days, and trimester', () => {
  // Due date 2027-03-05 -> 2026-12-11 is 84 days before due -> 280 - 84 = 196 days = 28w 0d
  const res = calculateGestationalAge('2027-03-05', '2026-12-11');
  assert.equal(res.weeks, 28);
  assert.equal(res.days, 0);
  assert.equal(res.trimester, 3);
  assert.equal(res.daysRemaining, 84);
  assert.equal(res.progressPercent, 70);
  assert.equal(res.isPostTerm, false);
});

test('Gestational age handles post-term and early first trimester boundaries', () => {
  const early = calculateGestationalAge('2027-03-05', '2026-07-03');
  assert.equal(early.trimester, 1);
  assert.equal(early.weeks, 5);

  const postTerm = calculateGestationalAge('2026-11-01', '2026-11-16');
  assert.equal(postTerm.weeks, 42);
  assert.equal(postTerm.isPostTerm, true);
});

test('Blood pressure classifier identifies nominal, monitor, and urgent thresholds', () => {
  assert.equal(classifyBloodPressure(116, 74).status, 'nominal');
  assert.equal(classifyBloodPressure(134, 84).status, 'monitor');
  assert.equal(classifyBloodPressure(142, 92).status, 'urgent');
  assert.equal(classifyBloodPressure(164, 112).status, 'urgent');
  assert.match(classifyBloodPressure(164, 112).label, /Severe Range/);
});

test('Fetal kick session evaluator applies 10-kicks-in-2-hours rule', () => {
  assert.equal(evaluateKickSession(10, 28).status, 'reassuring');
  assert.equal(evaluateKickSession(6, 45).status, 'monitoring');
  assert.equal(evaluateKickSession(8, 125).status, 'contact_midwife');
});

test('EPDS scorer flags moderate, high risk, and item 10 self-harm safety', () => {
  const low = scoreEpds([0, 1, 1, 0, 1, 1, 0, 1, 0, 0]);
  assert.equal(low.totalScore, 5);
  assert.equal(low.riskTier, 'low');
  assert.equal(low.selfHarmFlag, false);

  const moderate = scoreEpds([1, 1, 2, 1, 1, 2, 1, 1, 1, 0]);
  assert.equal(moderate.totalScore, 11);
  assert.equal(moderate.riskTier, 'moderate');

  const highByItem10 = scoreEpds([0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  assert.equal(highByItem10.riskTier, 'high');
  assert.equal(highByItem10.selfHarmFlag, true);
});

test('Vital input validator catches out-of-range or inverted pressures', () => {
  assert.equal(
    validateVitalInputs({
      systolic: 118,
      diastolic: 76,
      weightKg: 67.5,
      fetalHeartBpm: 142,
      symptoms: 'Feeling well',
      recordedDate: '2026-12-12',
    }),
    null
  );
  assert.ok(
    validateVitalInputs({
      systolic: 80,
      diastolic: 90,
      weightKg: 67.5,
      fetalHeartBpm: 142,
      symptoms: '',
      recordedDate: '2026-12-12',
    })
  );
});
