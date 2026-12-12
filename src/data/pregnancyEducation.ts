import type {
  Appointment,
  CareNote,
  CarePlan,
  EpdsQuestion,
  KickSession,
  PostpartumPhase,
  VitalReading,
  WeekEducation,
} from '../types/maternal';

const WEEK_MILESTONES: Record<number, WeekEducation> = {
  4: {
    week: 4,
    trimester: 1,
    fetalSizeLabel: 'Poppy seed',
    fetalLengthCm: '0.2 cm',
    fetalWeightG: '< 1 g',
    fetalDevelopment:
      'Implantation completes and the blastocyst differentiates into the embryo and early placenta. Neural tube and primordial heart structures begin forming.',
    maternalChanges:
      'hCG rises rapidly, supporting corpus luteum progesterone production. Mild cramping, breast tenderness, and heightened fatigue are common.',
    nutritionFocus:
      'Begin or continue 400–800 mcg folic acid daily alongside iron-rich leafy greens and steady hydration (2.3 L/day).',
    clinicalScreenings:
      'Confirm positive pregnancy test and schedule your initial midwifery intake appointment for weeks 8–10.',
    checklist: [
      { id: 'w4-folate', label: 'Take daily prenatal vitamin with 400+ mcg folate' },
      { id: 'w4-meds', label: 'Review current medications and supplements with midwife' },
    ],
  },
  8: {
    week: 8,
    trimester: 1,
    fetalSizeLabel: 'Raspberry',
    fetalLengthCm: '1.6 cm',
    fetalWeightG: '1 g',
    fetalDevelopment:
      'Major organ systems are established in miniature. Tiny limb buds lengthen into fingers and toes, and cardiac chambers beat steadily at 150–170 bpm.',
    maternalChanges:
      'Blood volume begins expanding by 40–50% across pregnancy. Nausea or food aversions often peak between weeks 8 and 10.',
    nutritionFocus:
      'Small, protein-paired snacks every 2–3 hours ease nausea; include vitamin B6 foods (chickpeas, salmon, bananas) and ginger.',
    clinicalScreenings:
      'First comprehensive midwifery booking visit: baseline blood pressure, CBC, blood type/Rh, STI panel, and dating ultrasound.',
    checklist: [
      { id: 'w8-intake', label: 'Complete initial midwifery history and baseline labs' },
      { id: 'w8-hydration', label: 'Keep small dry snacks and electrolyte water bedside' },
    ],
  },
  12: {
    week: 12,
    trimester: 1,
    fetalSizeLabel: 'Plum',
    fetalLengthCm: '5.4 cm',
    fetalWeightG: '14 g',
    fetalDevelopment:
      'The placenta now assumes primary hormone production. Fetal kidneys produce urine, reflexes appear, and fingernails begin forming.',
    maternalChanges:
      'The uterus rises just above the pelvic brim, reducing early bladder pressure. First-trimester fatigue and nausea typically begin easing.',
    nutritionFocus:
      'Emphasize calcium (1,000 mg/day) and vitamin D (600–2,000 IU as advised) to support fetal skeletal mineralization.',
    clinicalScreenings:
      'Nuchal translucency ultrasound (11–13w6d) and optional noninvasive prenatal testing (NIPT) cell-free DNA screening.',
    checklist: [
      { id: 'w12-nt', label: 'Complete first-trimester ultrasound or NIPT counseling' },
      { id: 'w12-dental', label: 'Schedule routine dental cleaning during pregnancy' },
    ],
  },
  16: {
    week: 16,
    trimester: 2,
    fetalSizeLabel: 'Avocado',
    fetalLengthCm: '11.6 cm',
    fetalWeightG: '100 g',
    fetalDevelopment:
      'Facial muscles coordinate subtle expressions, eyes respond to light, and ossification strengthens the spine and long bones.',
    maternalChanges:
      'Round ligament stretching can cause brief, sharp groin twinges when standing quickly. Nasal congestion from estrogen-induced vascularity is normal.',
    nutritionFocus:
      'Pair plant or heme iron sources with vitamin C (citrus, bell peppers) to prevent second-trimester dilutional anemia.',
    clinicalScreenings:
      'Routine prenatal check: fundal height baseline, fetal Doppler heart tones, blood pressure, and optional MSAFP screening.',
    checklist: [
      { id: 'w16-posture', label: 'Practice side-lying sleep with knee support pillow' },
      { id: 'w16-pelvic', label: 'Begin daily gentle pelvic floor coordination breaths' },
    ],
  },
  20: {
    week: 20,
    trimester: 2,
    fetalSizeLabel: 'Banana',
    fetalLengthCm: '25.6 cm',
    fetalWeightG: '300 g',
    fetalDevelopment:
      'Midpoint milestone: vernix caseosa protects fetal skin, swallowing matures the digestive tract, and auditory pathways register maternal heartbeat and voice.',
    maternalChanges:
      'Quickening—first fluttering fetal movements—becomes reliably noticeable, especially while resting quietly in the evening.',
    nutritionFocus:
      'Prioritize DHA omega-3 fatty acids (200–300 mg/day via low-mercury salmon, sardines, or algae supplement) for fetal retinal and brain growth.',
    clinicalScreenings:
      'Detailed 20-week anatomy ultrasound evaluating fetal organs, amniotic fluid volume, cervical length, and placental location.',
    checklist: [
      { id: 'w20-anatomy', label: 'Review 20-week anatomy scan results with midwife' },
      { id: 'w20-classes', label: 'Enroll in childbirth & lactation preparation classes' },
    ],
  },
  24: {
    week: 24,
    trimester: 2,
    fetalSizeLabel: 'Ear of corn',
    fetalLengthCm: '30.0 cm',
    fetalWeightG: '600 g',
    fetalDevelopment:
      'Lung bronchioles branch rapidly and alveolar cells begin producing surfactant. Inner ear balance structures mature, giving baby a sense of orientation.',
    maternalChanges:
      'Braxton Hicks practice contractions may appear as mild, irregular uterine tightening that eases with hydration and rest.',
    nutritionFocus:
      'Steady complex carbohydrates paired with protein and fiber help stabilize maternal glucose ahead of gestational diabetes screening.',
    clinicalScreenings:
      '1-hour 50 g oral glucose challenge screen (weeks 24–28), repeat hemoglobin/hematocrit, and preeclampsia symptom education.',
    checklist: [
      { id: 'w24-gtt', label: 'Complete 24–28 week gestational diabetes & CBC labs' },
      { id: 'w24-bp', label: 'Confirm home blood pressure cuff sizing and baseline' },
    ],
  },
  28: {
    week: 28,
    trimester: 3,
    fetalSizeLabel: 'Eggplant',
    fetalLengthCm: '37.6 cm',
    fetalWeightG: '1,000 g',
    fetalDevelopment:
      'Rapid third-trimester brain folding and REM sleep cycles emerge. Eyelids open and close, and subcutaneous fat stores begin insulating the baby.',
    maternalChanges:
      'Visits transition to every 2 weeks. Rib-cage flare, mild dependent ankle swelling by evening, and lower back fatigue become more noticeable.',
    nutritionFocus:
      'Increase protein intake to ~75–90 g/day and magnesium-rich foods (pumpkin seeds, oats, spinach) to ease nighttime leg cramps.',
    clinicalScreenings:
      'Tdap vaccination (27–36w) for newborn pertussis immunity, RhoGAM prophylaxis at 28w if Rh-negative, and start daily fetal kick counting.',
    checklist: [
      { id: 'w28-kicks', label: 'Start daily fetal kick count routine (10 kicks in <= 2 hrs)' },
      { id: 'w28-tdap', label: 'Receive Tdap vaccine and Rh antibody check if indicated' },
      { id: 'w28-birth', label: 'Draft initial birth preferences with midwife' },
    ],
  },
  32: {
    week: 32,
    trimester: 3,
    fetalSizeLabel: 'Butternut squash',
    fetalLengthCm: '42.4 cm',
    fetalWeightG: '1,700 g',
    fetalDevelopment:
      'Baby practices coordinated breathing movements and typically settles into a head-down (cephalic) presentation. Fingernails reach fingertips.',
    maternalChanges:
      'Uterine fundus nears the xiphoid process, creating mild breathlessness until lightening occurs. Colostrum droplets may appear.',
    nutritionFocus:
      'Smaller, frequent meals reduce reflux; avoid lying flat for 45 minutes after dinner and keep iron supplementation consistent.',
    clinicalScreenings:
      'Biweekly midwifery visits assessing fundal growth curve, fetal lie via Leopold maneuvers, and blood pressure trend.',
    checklist: [
      { id: 'w32-peds', label: 'Select newborn pediatrician or family clinic' },
      { id: 'w32-carseat', label: 'Verify infant car seat installation and expiration' },
    ],
  },
  36: {
    week: 36,
    trimester: 3,
    fetalSizeLabel: 'Papaya',
    fetalLengthCm: '47.4 cm',
    fetalWeightG: '2,600 g',
    fetalDevelopment:
      'Subcutaneous fat smooths the skin, digestive enzymes prepare for colostrum, and lung surfactant production reaches full maturity.',
    maternalChanges:
      'Weekly visits begin. Pelvic pressure increases as the fetal head engages deeper into the pelvis ("lightening"), easing upper abdominal fullness.',
    nutritionFocus:
      'Hydrate well and prioritize slow-release energy foods (whole grains, nut butters, dates if desired) plus probiotic yogurt.',
    clinicalScreenings:
      'Group B Streptococcus (GBS) vaginal-rectal swab (36–37w), fetal presentation ultrasound if breech suspected, and birth bag check.',
    checklist: [
      { id: 'w36-gbs', label: 'Complete 36-week Group B Strep screening' },
      { id: 'w36-bag', label: 'Pack hospital or birth-center bag and ID documents' },
      { id: 'w36-triage', label: 'Save 24/7 midwife labor triage phone line' },
    ],
  },
  40: {
    week: 40,
    trimester: 3,
    fetalSizeLabel: 'Small watermelon',
    fetalLengthCm: '51.2 cm',
    fetalWeightG: '3,400 g',
    fetalDevelopment:
      'Full term! Baby has strong grasp reflexes, mature thermoregulation fat pads, and cranial sutures designed to mold gently through the birth canal.',
    maternalChanges:
      'Cervical ripening, loss of mucus plug, and regularizing uterine contractions signal impending labor. Rest and calm oxytocin support onset.',
    nutritionFocus:
      'Keep nourishing, easily digestible snacks and electrolyte fluids ready for early labor.',
    clinicalScreenings:
      'Weekly biophysical or NST monitoring if approaching 41w, membrane sweep discussion if desired, and post-dates planning.',
    checklist: [
      { id: 'w40-labor', label: 'Review 5-1-1 contraction timing and water-breaking rules' },
      { id: 'w40-postpartum', label: 'Confirm first 72-hour postpartum meal and support plan' },
    ],
  },
};

const MILESTONE_KEYS = Object.keys(WEEK_MILESTONES)
  .map(Number)
  .sort((a, b) => a - b);

export function getWeekEducation(week: number): WeekEducation {
  const clamped = Math.max(4, Math.min(40, Math.round(week)));
  if (WEEK_MILESTONES[clamped]) {
    return WEEK_MILESTONES[clamped];
  }
  // Find nearest preceding milestone and adapt exact week + trimester
  let chosen = MILESTONE_KEYS[0];
  for (const k of MILESTONE_KEYS) {
    if (k <= clamped) chosen = k;
  }
  const base = WEEK_MILESTONES[chosen];
  const trimester: 1 | 2 | 3 = clamped >= 28 ? 3 : clamped >= 14 ? 2 : 1;
  return {
    ...base,
    week: clamped,
    trimester,
  };
}

export const RED_FLAG_MATRIX = [
  {
    phase: 'Pregnancy',
    symptom: 'Blood pressure >= 140/90 mmHg, severe headache, or blurred vision',
    action: 'Call your midwife or maternity triage immediately to screen for preeclampsia.',
    urgency: 'urgent' as const,
  },
  {
    phase: 'Pregnancy',
    symptom: 'Fewer than 10 fetal movements in 2 hours (after Week 28)',
    action: 'Drink cold water, lie on left side, and contact labor triage for an NST today.',
    urgency: 'urgent' as const,
  },
  {
    phase: 'Pregnancy',
    symptom: 'Vaginal bleeding, fluid gush before 37w, or persistent fever >= 38.0°C',
    action: 'Seek prompt in-person midwifery or obstetric assessment right away.',
    urgency: 'urgent' as const,
  },
  {
    phase: 'Postpartum',
    symptom: 'Soaking more than 1 heavy pad per hour or passing clots larger than a plum',
    action: 'Urgent postpartum hemorrhage check — call emergency triage immediately.',
    urgency: 'urgent' as const,
  },
  {
    phase: 'Postpartum',
    symptom: 'Unilateral calf pain/swelling, chest pain, or sudden shortness of breath',
    action: 'Seek immediate emergency evaluation for venous thromboembolism.',
    urgency: 'urgent' as const,
  },
  {
    phase: 'Postpartum',
    symptom: 'Persistent sadness, panic, or thoughts of self-harm at any stage',
    action: 'Contact your midwife within 24 hours or call/text 988 for immediate support.',
    urgency: 'monitor' as const,
  },
];

export const POSTPARTUM_PHASES: PostpartumPhase[] = [
  {
    id: 'immediate',
    title: 'Immediate Recovery & Bonding',
    timeframe: 'Days 1–7 Postpartum',
    summary:
      'Focus on uterine involution, gentle perineal or incision care, colostrum transfer, and protecting rest between newborn feeds.',
    physicalCare: [
      'Expect bright red lochia rubra tapering slightly by day 4–5; empty bladder every 2–3 hours to keep the uterus firm.',
      'Use warm peri-bottle rinses, witch hazel pads, and sitz baths for perineal comfort; keep cesarean dressings clean, dry, and supported with a pillow when coughing.',
      'Night sweats and mild afterpains during breastfeeding reflect normal fluid shifts and oxytocin-driven uterine contraction.',
    ],
    emotionalCare: [
      'Day 3–5 "baby blues" (tearfulness, sensitivity) peak as estrogen drops sharply and usually settle within 10–14 days.',
      'Limit visitors to helpful support; protect a 4-hour consolidated rest stretch with partner or family help.',
    ],
    newbornCare: [
      'Feed on demand 8–12+ times per 24 hours; skin-to-skin warmth regulates newborn glucose and temperature.',
      'Track output: 1 wet diaper on Day 1, 2 on Day 2, building to 6+ pale wet diapers and yellow seedy stools by Day 5–6.',
      'Always place baby flat on their back on a firm, clear sleep surface (Safe Sleep ABCs).',
    ],
    warningSigns: [
      'Fever >= 38.0°C (100.4°F) or foul-smelling lochia',
      'Soaking >= 1 maxi pad in 1 hour or worsening abdominal tenderness',
      'Newborn fewer than 4 wet diapers on Day 4+ or lethargy during feeds',
    ],
    checklist: [
      { id: 'pp-day1-visit', label: 'Complete 24–72 hour newborn weight & bilirubin check' },
      { id: 'pp-latch', label: 'Confirm comfortable latch & milk transfer with midwife or IBCLC' },
      { id: 'pp-rest', label: 'Arrange daily 4-hour protected maternal sleep window' },
    ],
  },
  {
    id: 'recovery',
    title: 'Tissue Healing & Rhythm',
    timeframe: 'Weeks 2–6 Postpartum',
    summary:
      'Tissue remodeling accelerates, feeding rhythms stabilize, and structured maternal mental health and pelvic recovery checks begin.',
    physicalCare: [
      'Lochia transitions from pinkish-brown (serosa) to pale cream (alba); avoid tampons, swimming, or intercourse until cleared at 6 weeks.',
      'Resume gentle diaphragmatic breathing and pelvic floor lifts; seek pelvic floor physiotherapy for any heaviness or leakage.',
      'Continue prenatal vitamins and adequate iron, protein, and fiber + stool softener if needed.',
    ],
    emotionalCare: [
      'Complete the Edinburgh Postnatal Depression Scale (EPDS) at 2–6 weeks; distinguish persistent anxiety/low mood from early fatigue.',
      'Communicate honestly with your midwife if sleep remains impossible even when baby sleeps.',
    ],
    newbornCare: [
      'Newborns typically regain birth weight by Days 10–14 and gain 150–200 g per week thereafter.',
      'Cluster feeding in evenings (weeks 2–3 and 6) naturally boosts milk supply and is normal.',
    ],
    warningSigns: [
      'Red painful breast wedge with fever/chills (mastitis — contact midwife early)',
      'Wound separation, pus, or increasing incision redness',
      'Postpartum blood pressure >= 140/90 mmHg (late postpartum preeclampsia can occur up to 6 weeks)',
    ],
    checklist: [
      { id: 'pp-w2-weight', label: 'Verify baby regained birth weight by Day 14' },
      { id: 'pp-w4-epds', label: 'Complete EPDS emotional wellbeing screening' },
      { id: 'pp-w6-visit', label: 'Attend comprehensive 6-week postpartum midwifery visit' },
    ],
  },
  {
    id: 'fourth_trimester',
    title: 'Fourth Trimester & Long-Term Health',
    timeframe: 'Months 2–6 Postpartum',
    summary:
      'Transition from acute physical recovery into sustainable sleep, pelvic strength, contraception planning, and cardiometabolic follow-up.',
    physicalCare: [
      'Gradually return to low-impact exercise once pelvic floor and core stability feel symptom-free (typically 8–12+ weeks).',
      'Check thyroid, ferritin, and vitamin D levels if persistent exhaustion, hair shedding, or dizziness continues beyond Month 3.',
      'If pregnancy involved gestational diabetes or hypertension, complete 6–12 week oral glucose and blood pressure follow-ups.',
    ],
    emotionalCare: [
      'Schedule time for identity adjustment, peer mother circles, and ongoing partnership check-ins.',
      'Re-screen mood at Month 3–4, especially around return-to-work transitions or weaning.',
    ],
    newbornCare: [
      'Follow routine pediatric immunization schedule and supervised tummy time daily.',
      'Plan feeding transitions comfortably alongside work or caregiving schedules.',
    ],
    warningSigns: [
      'Persistent pelvic heaviness, prolapse sensation, or pain with intimacy',
      'Intrusive distressing thoughts or sustained inability to enjoy daily routines',
    ],
    checklist: [
      { id: 'pp-m2-contra', label: 'Confirm postpartum family planning / contraception preferences' },
      { id: 'pp-m3-pelvic', label: 'Complete pelvic floor & core recovery assessment' },
      { id: 'pp-m3-labs', label: 'Follow up postpartum labs (ferritin, TSH, or glucose if indicated)' },
    ],
  },
];

export const EPDS_QUESTIONS: EpdsQuestion[] = [
  {
    id: 1,
    prompt: 'I have been able to laugh and see the funny side of things',
    options: [
      { label: 'As much as I always could', score: 0 },
      { label: 'Not quite so much now', score: 1 },
      { label: 'Definitely not so much now', score: 2 },
      { label: 'Not at all', score: 3 },
    ],
  },
  {
    id: 2,
    prompt: 'I have looked forward with enjoyment to things',
    options: [
      { label: 'As much as I ever did', score: 0 },
      { label: 'Rather less than I used to', score: 1 },
      { label: 'Definitely less than I used to', score: 2 },
      { label: 'Hardly at all', score: 3 },
    ],
  },
  {
    id: 3,
    prompt: 'I have blamed myself unnecessarily when things went wrong',
    options: [
      { label: 'No, never', score: 0 },
      { label: 'Not very often', score: 1 },
      { label: 'Yes, some of the time', score: 2 },
      { label: 'Yes, most of the time', score: 3 },
    ],
  },
  {
    id: 4,
    prompt: 'I have been anxious or worried for no good reason',
    options: [
      { label: 'No, not at all', score: 0 },
      { label: 'Hardly ever', score: 1 },
      { label: 'Yes, sometimes', score: 2 },
      { label: 'Yes, very often', score: 3 },
    ],
  },
  {
    id: 5,
    prompt: 'I have felt scared or panicky for no very good reason',
    options: [
      { label: 'No, not at all', score: 0 },
      { label: 'No, not much', score: 1 },
      { label: 'Yes, sometimes', score: 2 },
      { label: 'Yes, quite a lot', score: 3 },
    ],
  },
  {
    id: 6,
    prompt: 'Things have been getting on top of me',
    options: [
      { label: 'No, I have been coping as well as ever', score: 0 },
      { label: 'No, most of the time I have coped quite well', score: 1 },
      { label: 'Yes, sometimes I have not been coping as well as usual', score: 2 },
      { label: 'Yes, most of the time I have not been able to cope at all', score: 3 },
    ],
  },
  {
    id: 7,
    prompt: 'I have been so unhappy that I have had difficulty sleeping',
    options: [
      { label: 'No, not at all', score: 0 },
      { label: 'Not very often', score: 1 },
      { label: 'Yes, sometimes', score: 2 },
      { label: 'Yes, most of the time', score: 3 },
    ],
  },
  {
    id: 8,
    prompt: 'I have felt sad or miserable',
    options: [
      { label: 'No, not at all', score: 0 },
      { label: 'Not very often', score: 1 },
      { label: 'Yes, quite often', score: 2 },
      { label: 'Yes, most of the time', score: 3 },
    ],
  },
  {
    id: 9,
    prompt: 'I have been so unhappy that I have been crying',
    options: [
      { label: 'No, never', score: 0 },
      { label: 'Only occasionally', score: 1 },
      { label: 'Yes, quite often', score: 2 },
      { label: 'Yes, most of the time', score: 3 },
    ],
  },
  {
    id: 10,
    prompt: 'The thought of harming myself has occurred to me',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Hardly ever', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Yes, quite often', score: 3 },
    ],
  },
];

export const DEMO_CARE_PLANS: CarePlan[] = [
  {
    id: 'demo-emily-brooks',
    ownerUid: 'demo-mother-1',
    midwifeUid: 'demo-midwife-clara',
    patientName: 'Emily Brooks',
    midwifeName: 'Dr. Clara Vance, CNM',
    dueDate: '2027-03-06',
    bloodType: 'O Positive',
    parity: 'G1P0 (First pregnancy)',
    riskLevel: 'nominal',
    birthPreference: 'Physiologic birth in water suite, delayed cord clamping, immediate skin-to-skin.',
    completedGuideItems: ['w4-folate', 'w8-intake', 'w20-anatomy', 'w24-gtt'],
    completedPostpartumItems: [],
    epdsScore: 4,
  },
  {
    id: 'demo-amara-okafor',
    ownerUid: 'demo-mother-2',
    midwifeUid: 'demo-midwife-clara',
    patientName: 'Amara Okafor',
    midwifeName: 'Dr. Clara Vance, CNM',
    dueDate: '2027-01-22',
    bloodType: 'A Negative',
    parity: 'G2P1',
    riskLevel: 'monitor',
    birthPreference: 'Low-intervention hospital birth with continuous intermittent auscultation and partner support.',
    completedGuideItems: ['w24-bp', 'w28-tdap', 'w28-kicks'],
    completedPostpartumItems: [],
    epdsScore: 6,
  },
  {
    id: 'demo-sofia-alvarez',
    ownerUid: 'demo-mother-3',
    midwifeUid: 'demo-midwife-clara',
    patientName: 'Sofia Alvarez',
    midwifeName: 'Dr. Clara Vance, CNM',
    dueDate: '2026-11-28',
    bloodType: 'B Positive',
    parity: 'G1P1 (2w Postpartum)',
    riskLevel: 'nominal',
    birthPreference: 'Postpartum home follow-up, lactation guidance, and pelvic floor recovery.',
    completedGuideItems: ['w36-gbs', 'w40-postpartum'],
    completedPostpartumItems: ['pp-day1-visit', 'pp-latch', 'pp-w2-weight'],
    epdsScore: 5,
  },
];

export const DEMO_VITALS: Record<string, VitalReading[]> = {
  'demo-emily-brooks': [
    {
      id: 'v-emily-1',
      authorUid: 'demo-mother-1',
      loggedByRole: 'mother',
      systolic: 114,
      diastolic: 72,
      weightKg: 66.2,
      fetalHeartBpm: 144,
      symptoms: 'Baby active after lunch; mild lower back ache by evening.',
      triageStatus: 'nominal',
      recordedDate: '2026-12-10',
    },
    {
      id: 'v-emily-2',
      authorUid: 'demo-midwife-clara',
      loggedByRole: 'midwife',
      systolic: 116,
      diastolic: 74,
      weightKg: 65.8,
      fetalHeartBpm: 142,
      symptoms: '27w routine visit: fundal height 27 cm, urine protein negative.',
      triageStatus: 'nominal',
      recordedDate: '2026-12-03',
    },
  ],
  'demo-amara-okafor': [
    {
      id: 'v-amara-1',
      authorUid: 'demo-mother-2',
      loggedByRole: 'mother',
      systolic: 134,
      diastolic: 86,
      weightKg: 74.5,
      fetalHeartBpm: 138,
      symptoms: 'Mild finger tightness in the morning; no headache or visual changes.',
      triageStatus: 'monitor',
      recordedDate: '2026-12-11',
    },
  ],
  'demo-sofia-alvarez': [
    {
      id: 'v-sofia-1',
      authorUid: 'demo-midwife-clara',
      loggedByRole: 'midwife',
      systolic: 118,
      diastolic: 76,
      weightKg: 62.0,
      fetalHeartBpm: 0,
      symptoms: 'Day 14 home visit: lochia serosa minimal, fundus well-involuted, latch comfortable.',
      triageStatus: 'nominal',
      recordedDate: '2026-12-11',
    },
  ],
};

export const DEMO_KICKS: Record<string, KickSession[]> = {
  'demo-emily-brooks': [
    {
      id: 'k-emily-1',
      authorUid: 'demo-mother-1',
      kickCount: 10,
      durationMinutes: 22,
      status: 'reassuring',
      notes: 'Active evening stretch after dinner.',
      recordedDate: '2026-12-11',
    },
    {
      id: 'k-emily-2',
      authorUid: 'demo-mother-1',
      kickCount: 10,
      durationMinutes: 31,
      status: 'reassuring',
      notes: 'Steady rolls while resting on left side.',
      recordedDate: '2026-12-09',
    },
  ],
  'demo-amara-okafor': [
    {
      id: 'k-amara-1',
      authorUid: 'demo-mother-2',
      kickCount: 10,
      durationMinutes: 38,
      status: 'reassuring',
      notes: 'Consistent morning movements.',
      recordedDate: '2026-12-11',
    },
  ],
  'demo-sofia-alvarez': [],
};

export const DEMO_APPOINTMENTS: Record<string, Appointment[]> = {
  'demo-emily-brooks': [
    {
      id: 'a-emily-1',
      authorUid: 'demo-midwife-clara',
      title: '28-Week Tdap & Third-Trimester Checkup',
      scheduledDate: '2026-12-16',
      scheduledTime: '10:30 AM',
      gestationalWeek: 28,
      visitType: 'prenatal',
      status: 'scheduled',
      location: 'Dameye Midwifery Suite 2B',
    },
    {
      id: 'a-emily-2',
      authorUid: 'demo-midwife-clara',
      title: '30-Week Fundal Growth & Birth Plan Review',
      scheduledDate: '2026-12-30',
      scheduledTime: '02:00 PM',
      gestationalWeek: 30,
      visitType: 'prenatal',
      status: 'scheduled',
      location: 'Dameye Midwifery Suite 2B',
    },
    {
      id: 'a-emily-3',
      authorUid: 'demo-midwife-clara',
      title: '24-Week Glucose Tolerance & CBC Panel',
      scheduledDate: '2026-11-18',
      scheduledTime: '09:00 AM',
      gestationalWeek: 24,
      visitType: 'lab',
      status: 'completed',
      location: 'Clinic Lab Wing',
    },
  ],
  'demo-amara-okafor': [
    {
      id: 'a-amara-1',
      authorUid: 'demo-midwife-clara',
      title: '34-Week BP Re-check & NST Monitoring',
      scheduledDate: '2026-12-14',
      scheduledTime: '09:15 AM',
      gestationalWeek: 34,
      visitType: 'prenatal',
      status: 'scheduled',
      location: 'Dameye Midwifery Suite 1A',
    },
  ],
  'demo-sofia-alvarez': [
    {
      id: 'a-sofia-1',
      authorUid: 'demo-midwife-clara',
      title: '6-Week Postpartum & Pelvic Recovery Check',
      scheduledDate: '2027-01-08',
      scheduledTime: '11:00 AM',
      gestationalWeek: 46,
      visitType: 'postpartum',
      status: 'scheduled',
      location: 'Home Visit / Telehealth Option',
    },
  ],
};

export const DEMO_CARE_NOTES: Record<string, CareNote[]> = {
  'demo-emily-brooks': [
    {
      id: 'n-emily-1',
      authorUid: 'demo-midwife-clara',
      authorName: 'Dr. Clara Vance, CNM',
      authorRole: 'midwife',
      category: 'clinical',
      body: '1-hour glucose screen came back nominal (112 mg/dL) and ferritin is 38 ng/mL. Continue daily prenatal vitamin and start evening kick counts at week 28.',
    },
    {
      id: 'n-emily-2',
      authorUid: 'demo-mother-1',
      authorName: 'Emily Brooks',
      authorRole: 'mother',
      category: 'birth_plan',
      body: 'Would like to discuss wireless Doppler monitoring options and perineal warm compresses at our upcoming Week 30 visit.',
    },
  ],
  'demo-amara-okafor': [
    {
      id: 'n-amara-1',
      authorUid: 'demo-midwife-clara',
      authorName: 'Dr. Clara Vance, CNM',
      authorRole: 'midwife',
      category: 'clinical',
      body: 'Home blood pressures trending 130–136 / 84–86. Please log twice-daily seated readings and call immediately if >=140/90 or headache develops.',
    },
  ],
  'demo-sofia-alvarez': [
    {
      id: 'n-sofia-1',
      authorUid: 'demo-midwife-clara',
      authorName: 'Dr. Clara Vance, CNM',
      authorRole: 'midwife',
      category: 'postpartum',
      body: 'Newborn regained birth weight +90 g above nadir at Day 14. Continue Vitamin D 400 IU drops daily for infant and gentle diaphragmatic breathing.',
    },
  ],
};
