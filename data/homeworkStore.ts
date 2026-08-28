// Homework shown on the parent "My homework" screen.
// Due dates are stored as offsets from today so the "Tomorrow" / "7 Days"
// labels stay truthful however long the demo runs.

export type SubmissionState = 'Submitted' | 'Not submitted' | 'No online submission required';

type HomeworkSeed = {
  id: string;
  name: string;
  subject: string;
  className: string;
  /** Days from today: 1 = due tomorrow, -1 = was due yesterday */
  dueOffsetDays: number;
  /** Days before the due date that the task was set */
  availableBeforeDays: number;
  availableTime: string;
  submission: SubmissionState;
  completed: boolean;
  received: string;
  teacher: string;
  description: string;
};

export type Homework = Omit<HomeworkSeed, 'dueOffsetDays' | 'availableBeforeDays' | 'availableTime'> & {
  /** 'Tomorrow', '7 Days', 'yesterday', '3 days ago' … */
  dueLabel: string;
  /** 'DD/MM/YYYY' */
  dueDate: string;
  /** 'DD/MM/YYYY HH:mm' */
  available: string;
  daysUntilDue: number;
  tone: 'urgent' | 'done' | 'plain';
};

export type ClassReport = {
  code: string;
  subject: string;
  set: number;
  completed: number;
};

const EMMA_SEEDS: HomeworkSeed[] = [
  {
    id: 'h1', name: 'Water Cycle Diagram', subject: 'Geography', className: '11y/Ge1',
    dueOffsetDays: 1, availableBeforeDays: 14, availableTime: '09:00',
    submission: 'Not submitted', completed: false, received: '',
    teacher: 'Mr. Fiifi Darko',
    description: 'Draw and annotate the water cycle, labelling evaporation, condensation, precipitation and collection.',
  },
  {
    id: 'h2', name: 'Write up PH experiment', subject: 'Science', className: '11y/Sc1',
    dueOffsetDays: 7, availableBeforeDays: 10, availableTime: '09:00',
    submission: 'Submitted', completed: true, received: '',
    teacher: 'Mr. Kweku Asante',
    description: 'Full write-up of the pH indicator practical: method, results table, graph and conclusion.',
  },
  {
    id: 'h3', name: 'Revise for Mock Exam', subject: 'English', className: '11y/En1',
    dueOffsetDays: 8, availableBeforeDays: 21, availableTime: '10:30',
    submission: 'No online submission required', completed: false, received: '',
    teacher: 'Mrs. Adams',
    description: 'Revise the poetry anthology and practise one timed comparison question.',
  },
  {
    id: 'h4', name: 'Trigonometry Problem Set', subject: 'Mathematics', className: '11y/Ma3',
    dueOffsetDays: 12, availableBeforeDays: 7, availableTime: '08:45',
    submission: 'Not submitted', completed: false, received: '',
    teacher: 'Mr. Smith',
    description: 'Questions 1–20 from the trigonometry booklet. Show all working.',
  },
  {
    id: 'h5', name: 'Shakespeare Essay', subject: 'English Lit', className: '11y/En1',
    dueOffsetDays: -1, availableBeforeDays: 8, availableTime: '00:00',
    submission: 'No online submission required', completed: false, received: '',
    teacher: 'Mrs. Adams',
    description: 'Essay on the presentation of ambition in Macbeth. 1,200 words.',
  },
  {
    id: 'h6', name: 'Periodic Table Quiz', subject: 'Chemistry', className: '11y/Ch1',
    dueOffsetDays: -6, availableBeforeDays: 5, availableTime: '13:00',
    submission: 'Submitted', completed: true, received: '18/20',
    teacher: 'Dr. Patel',
    description: 'Online quiz on group trends in the periodic table.',
  },
];

const JAMES_SEEDS: HomeworkSeed[] = [
  {
    id: 'jh1', name: 'Fractions Worksheet', subject: 'Mathematics', className: '8x/Ma1',
    dueOffsetDays: 1, availableBeforeDays: 6, availableTime: '09:15',
    submission: 'Not submitted', completed: false, received: '',
    teacher: 'Mr. Brown',
    description: 'Complete both sides of the equivalent fractions worksheet.',
  },
  {
    id: 'jh2', name: 'Book Review', subject: 'English', className: '8x/En1',
    dueOffsetDays: 5, availableBeforeDays: 14, availableTime: '10:00',
    submission: 'Submitted', completed: true, received: '',
    teacher: 'Mrs. Adams',
    description: 'A one-page review of your current reading book.',
  },
  {
    id: 'jh3', name: 'Food Chains Poster', subject: 'Science', className: '8x/Sc1',
    dueOffsetDays: -2, availableBeforeDays: 9, availableTime: '11:30',
    submission: 'No online submission required', completed: false, received: '',
    teacher: 'Mrs. Kwame',
    description: 'Design a poster showing a food chain from your local environment.',
  },
];

const REPORTS: Record<string, ClassReport[]> = {
  emma: [
    { code: '11y/En1', subject: 'English',     set: 12, completed: 11 },
    { code: '11y/Ma3', subject: 'Mathematics', set: 14, completed: 12 },
    { code: '11y/Sc1', subject: 'Science',     set: 10, completed: 10 },
    { code: '11y/Ge1', subject: 'Geography',   set: 8,  completed: 6  },
  ],
  james: [
    { code: '8x/En1', subject: 'English',     set: 9,  completed: 8 },
    { code: '8x/Ma1', subject: 'Mathematics', set: 11, completed: 9 },
    { code: '8x/Sc1', subject: 'Science',     set: 7,  completed: 6 },
  ],
};

const BY_CHILD: Record<string, HomeworkSeed[]> = { emma: EMMA_SEEDS, james: JAMES_SEEDS };

const pad = (n: number) => String(n).padStart(2, '0');
const fmtDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (base: Date, days: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
};

const relativeLabel = (days: number) => {
  if (days < -1) return `${-days} days ago`;
  if (days === -1) return 'yesterday';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `${days} Days`;
};

const resolve = (seed: HomeworkSeed): Homework => {
  const today = startOfToday();
  const due = addDays(today, seed.dueOffsetDays);
  const availableDate = addDays(due, -seed.availableBeforeDays);
  const tone: Homework['tone'] =
    seed.completed ? 'done'
    : seed.dueOffsetDays >= 0 && seed.dueOffsetDays <= 1 ? 'urgent'
    : 'plain';

  return {
    id: seed.id,
    name: seed.name,
    subject: seed.subject,
    className: seed.className,
    submission: seed.submission,
    completed: seed.completed,
    received: seed.received,
    teacher: seed.teacher,
    description: seed.description,
    dueLabel: relativeLabel(seed.dueOffsetDays),
    dueDate: fmtDate(due),
    available: `${fmtDate(availableDate)} ${seed.availableTime}`,
    daysUntilDue: seed.dueOffsetDays,
    tone,
  };
};

const seedsFor = (childId: string) => BY_CHILD[childId] ?? EMMA_SEEDS;

/** Due today or later, soonest first */
export const getCurrentHomework = (childId: string): Homework[] =>
  seedsFor(childId)
    .filter(s => s.dueOffsetDays >= 0)
    .sort((a, b) => a.dueOffsetDays - b.dueOffsetDays)
    .map(resolve);

/** Already due, most recent first */
export const getPastHomework = (childId: string): Homework[] =>
  seedsFor(childId)
    .filter(s => s.dueOffsetDays < 0)
    .sort((a, b) => b.dueOffsetDays - a.dueOffsetDays)
    .map(resolve);

export const getHomeworkReport = (childId: string): ClassReport[] =>
  REPORTS[childId] ?? REPORTS.emma;
