// Attainment data for the parent Assessment screen

export type SummarySubject = {
  subject: string;
  ks2: string;
  autumnAttainment: string;
  autumnEffort: string;
  springAttainment: string;
  springEffort: string;
  summerAttainment: string;
  summerEffort: string;
  target: string;
};

export type GridSubject = {
  subject: string;
  autumn: string;
  spring: string;
  summer: string;
  target: string;
  /** Sub-grid revealed by the “+” beside the subject name */
  details: { label: string; value: string }[];
};

export type AssessmentSet = {
  summary: SummarySubject[];
  ks4: GridSubject[];
  ks3: GridSubject[];
};

export const YEARS = ['current', 'previous'] as const;
export type YearKey = (typeof YEARS)[number];

/* ── Level maths ──
   A level is a number plus an optional sub-level (A best, C worst).
   Scoring them lets the grid colour itself from the target rather than
   from hard-coded colours. A bare level (e.g. '4') scores as mid (B). */

const SUB_SCORE: Record<string, number> = { A: 3, B: 2, C: 1 };

export const levelScore = (value: string): number | null => {
  const m = /^(\d+)\s*([ABC])?$/i.exec(value.trim());
  if (!m) return null;
  const level = Number(m[1]);
  const sub = m[2] ? SUB_SCORE[m[2].toUpperCase()] : 2;
  return level * 3 + sub;
};

export type Tone = 'above' | 'at' | 'below' | 'unknown';

export const toneFor = (value: string, target: string): Tone => {
  const v = levelScore(value);
  const t = levelScore(target);
  if (v === null || t === null) return 'unknown';
  if (v > t) return 'above';
  if (v === t) return 'at';
  return 'below';
};

/** One sub-level down: 5B → 5C, 5C → 4A */
const stepDown = (value: string): string => {
  const m = /^(\d+)\s*([ABC])?$/i.exec(value.trim());
  if (!m) return value;
  const level = Number(m[1]);
  const sub = m[2]?.toUpperCase();
  if (!sub) return String(Math.max(1, level - 1));
  if (sub === 'A') return `${level}B`;
  if (sub === 'B') return `${level}C`;
  return `${Math.max(1, level - 1)}A`;
};

const EMMA_CURRENT: AssessmentSet = {
  summary: [
    {
      subject: 'English',
      ks2: '3',
      autumnAttainment: '3A', autumnEffort: 'C',
      springAttainment: '4C', springEffort: 'C',
      summerAttainment: '4B', summerEffort: 'C',
      target: '5B',
    },
    {
      subject: 'Mathematics',
      ks2: '3',
      autumnAttainment: '3B', autumnEffort: 'C',
      springAttainment: '3A', springEffort: 'C',
      summerAttainment: '4C', summerEffort: 'B',
      target: '5C',
    },
    {
      subject: 'Science',
      ks2: '4',
      autumnAttainment: '4C', autumnEffort: 'B',
      springAttainment: '4B', springEffort: 'B',
      summerAttainment: '4A', summerEffort: 'A',
      target: '5C',
    },
  ],
  ks4: [
    {
      subject: 'English', autumn: '4A', spring: '5C', summer: '5B', target: '5B',
      details: [
        { label: 'Reading', value: '5B' },
        { label: 'Writing', value: '5C' },
        { label: 'Speaking & Listening', value: '5A' },
      ],
    },
    {
      subject: 'Mathematics', autumn: '4B', spring: '4A', summer: '5C', target: '4',
      details: [
        { label: 'Number', value: '5C' },
        { label: 'Algebra', value: '4A' },
        { label: 'Geometry', value: '5C' },
      ],
    },
    {
      subject: 'Science', autumn: '3A', spring: '4B', summer: '4B', target: '3',
      details: [
        { label: 'Biology', value: '4B' },
        { label: 'Chemistry', value: '4C' },
        { label: 'Physics', value: '4B' },
      ],
    },
  ],
  ks3: [
    {
      subject: 'English', autumn: '5A', spring: '5A', summer: '6C', target: '5B',
      details: [
        { label: 'Reading', value: '6C' },
        { label: 'Writing', value: '5A' },
        { label: 'Speaking & Listening', value: '6C' },
      ],
    },
    {
      subject: 'Mathematics', autumn: '5B', spring: '5B', summer: '5A', target: '4',
      details: [
        { label: 'Number', value: '5A' },
        { label: 'Algebra', value: '5B' },
        { label: 'Geometry', value: '5A' },
      ],
    },
    {
      subject: 'Science', autumn: '4A', spring: '4A', summer: '5C', target: '3',
      details: [
        { label: 'Biology', value: '5C' },
        { label: 'Chemistry', value: '4A' },
        { label: 'Physics', value: '5C' },
      ],
    },
  ],
};

const JAMES_CURRENT: AssessmentSet = {
  summary: [
    {
      subject: 'English',
      ks2: '4',
      autumnAttainment: '4C', autumnEffort: 'B',
      springAttainment: '4B', springEffort: 'B',
      summerAttainment: '4A', summerEffort: 'B',
      target: '5C',
    },
    {
      subject: 'Mathematics',
      ks2: '4',
      autumnAttainment: '4B', autumnEffort: 'A',
      springAttainment: '4A', springEffort: 'A',
      summerAttainment: '5C', summerEffort: 'A',
      target: '5C',
    },
    {
      subject: 'Science',
      ks2: '3',
      autumnAttainment: '3A', autumnEffort: 'C',
      springAttainment: '4C', springEffort: 'B',
      summerAttainment: '4C', summerEffort: 'B',
      target: '4B',
    },
  ],
  ks4: [
    {
      subject: 'English', autumn: '4C', spring: '4B', summer: '4A', target: '5C',
      details: [
        { label: 'Reading', value: '4A' },
        { label: 'Writing', value: '4B' },
        { label: 'Speaking & Listening', value: '5C' },
      ],
    },
    {
      subject: 'Mathematics', autumn: '4B', spring: '4A', summer: '5C', target: '5C',
      details: [
        { label: 'Number', value: '5C' },
        { label: 'Algebra', value: '4A' },
        { label: 'Geometry', value: '5C' },
      ],
    },
    {
      subject: 'Science', autumn: '3A', spring: '4C', summer: '4C', target: '4B',
      details: [
        { label: 'Biology', value: '4C' },
        { label: 'Chemistry', value: '3A' },
        { label: 'Physics', value: '4C' },
      ],
    },
  ],
  ks3: [
    {
      subject: 'English', autumn: '4B', spring: '4A', summer: '5C', target: '4B',
      details: [
        { label: 'Reading', value: '5C' },
        { label: 'Writing', value: '4A' },
        { label: 'Speaking & Listening', value: '5C' },
      ],
    },
    {
      subject: 'Mathematics', autumn: '4A', spring: '5C', summer: '5B', target: '4A',
      details: [
        { label: 'Number', value: '5B' },
        { label: 'Algebra', value: '5C' },
        { label: 'Geometry', value: '5B' },
      ],
    },
    {
      subject: 'Science', autumn: '3A', spring: '4C', summer: '4B', target: '4C',
      details: [
        { label: 'Biology', value: '4B' },
        { label: 'Chemistry', value: '4C' },
        { label: 'Physics', value: '4B' },
      ],
    },
  ],
};

/** Last year's picture: every attainment level one sub-level lower */
const previousOf = (set: AssessmentSet): AssessmentSet => ({
  summary: set.summary.map(s => ({
    ...s,
    autumnAttainment: stepDown(s.autumnAttainment),
    springAttainment: stepDown(s.springAttainment),
    summerAttainment: stepDown(s.summerAttainment),
    target: stepDown(s.target),
  })),
  ks4: set.ks4.map(g => ({
    ...g,
    autumn: stepDown(g.autumn),
    spring: stepDown(g.spring),
    summer: stepDown(g.summer),
    details: g.details.map(d => ({ ...d, value: stepDown(d.value) })),
  })),
  ks3: set.ks3.map(g => ({
    ...g,
    autumn: stepDown(g.autumn),
    spring: stepDown(g.spring),
    summer: stepDown(g.summer),
    details: g.details.map(d => ({ ...d, value: stepDown(d.value) })),
  })),
});

const BY_CHILD: Record<string, Record<YearKey, AssessmentSet>> = {
  emma:  { current: EMMA_CURRENT,  previous: previousOf(EMMA_CURRENT) },
  james: { current: JAMES_CURRENT, previous: previousOf(JAMES_CURRENT) },
};

export const getAssessment = (childId: string, year: YearKey): AssessmentSet =>
  (BY_CHILD[childId] ?? BY_CHILD.emma)[year];
