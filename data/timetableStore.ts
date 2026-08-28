// Weekly timetable for the parent "My timetable" screen

export type TimetablePeriod = {
  id: string;
  /** 'Reg', '1', 'Break', 'Lunch', '2' … — shown as 'Mon:1' on the card */
  period: string;
  subject: string;
  room: string;
  teacher: string;
  /** 'HH:mm' */
  start: string;
  end: string;
};

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export type DayKey = (typeof DAYS)[number];

export const WEEKS = ['Current', 'Next'] as const;
export type WeekKey = (typeof WEEKS)[number];

export type Week = Record<DayKey, TimetablePeriod[]>;

/** Fixed period skeleton every day follows */
const SKELETON = [
  { period: 'Reg',   start: '08:45', end: '09:15', lesson: false },
  { period: '1',     start: '09:15', end: '10:15', lesson: true  },
  { period: '2',     start: '10:15', end: '11:15', lesson: true  },
  { period: 'Break', start: '11:15', end: '11:35', lesson: false },
  { period: '3',     start: '11:35', end: '12:35', lesson: true  },
  { period: 'Lunch', start: '12:35', end: '13:20', lesson: false },
  { period: '4',     start: '13:20', end: '14:20', lesson: true  },
  { period: '5',     start: '14:20', end: '15:20', lesson: true  },
];

/** [subject, room, teacher] for periods 1–5 */
type Lesson = [string, string, string];

const buildDay = (dayKey: string, tutor: Lesson, lessons: Lesson[]): TimetablePeriod[] => {
  let lessonIndex = 0;
  return SKELETON.map((slot, i) => {
    const id = `${dayKey}-${slot.period}-${i}`;
    if (slot.period === 'Reg') {
      const [subject, room, teacher] = tutor;
      return { id, period: slot.period, subject, room, teacher, start: slot.start, end: slot.end };
    }
    if (!slot.lesson) {
      return { id, period: slot.period, subject: '-', room: '-', teacher: '-', start: slot.start, end: slot.end };
    }
    const [subject, room, teacher] = lessons[lessonIndex++] ?? ['-', '-', '-'];
    return { id, period: slot.period, subject, room, teacher, start: slot.start, end: slot.end };
  });
};

const EMMA_TUTOR: Lesson = ['Registration', 'Room 101', 'Mr. Smith'];

const EMMA_CURRENT: Record<DayKey, Lesson[]> = {
  Mon: [
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Physics',     'Room 203', 'Ms. Lee'],
    ['English',     'Room 305', 'Mrs. Adams'],
    ['Chemistry',   'Lab 1',    'Dr. Patel'],
    ['Biology',     'Lab 3',    'Ms. Green'],
  ],
  Tue: [
    ['Chemistry',   'Lab 1',    'Dr. Patel'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['History',     'Room 210', 'Mr. Brown'],
    ['English',     'Room 305', 'Mrs. Adams'],
    ['Physical Education', 'Sports Hall', 'Mr. Osei'],
  ],
  Wed: [
    ['Biology',     'Lab 3',    'Ms. Green'],
    ['English',     'Room 305', 'Mrs. Adams'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Physics',     'Room 203', 'Ms. Lee'],
    ['ICT',         'ICT Lab',  'Mrs. Efua Tetteh'],
  ],
  Thu: [
    ['Physics',     'Room 203', 'Ms. Lee'],
    ['Chemistry',   'Lab 1',    'Dr. Patel'],
    ['Biology',     'Lab 3',    'Ms. Green'],
    ['History',     'Room 210', 'Mr. Brown'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
  ],
  Fri: [
    ['English',     'Room 305', 'Mrs. Adams'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Chemistry',   'Lab 1',    'Dr. Patel'],
    ['Biology',     'Lab 3',    'Ms. Green'],
    ['Assembly',    'Main Hall', 'Mrs. Akua Anane'],
  ],
};

const EMMA_NEXT: Record<DayKey, Lesson[]> = {
  Mon: [
    ['Physics',     'Room 203', 'Ms. Lee'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Chemistry',   'Lab 1',    'Dr. Patel'],
    ['English',     'Room 305', 'Mrs. Adams'],
    ['History',     'Room 210', 'Mr. Brown'],
  ],
  Tue: [
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Biology',     'Lab 3',    'Ms. Green'],
    ['Physics',     'Room 203', 'Ms. Lee'],
    ['ICT',         'ICT Lab',  'Mrs. Efua Tetteh'],
    ['English',     'Room 305', 'Mrs. Adams'],
  ],
  Wed: [
    ['Chemistry',   'Lab 1',    'Dr. Patel'],
    ['History',     'Room 210', 'Mr. Brown'],
    ['Biology',     'Lab 3',    'Ms. Green'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Physical Education', 'Sports Hall', 'Mr. Osei'],
  ],
  Thu: [
    ['English',     'Room 305', 'Mrs. Adams'],
    ['Physics',     'Room 203', 'Ms. Lee'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Chemistry',   'Lab 1',    'Dr. Patel'],
    ['Biology',     'Lab 3',    'Ms. Green'],
  ],
  Fri: [
    ['Biology',     'Lab 3',    'Ms. Green'],
    ['English',     'Room 305', 'Mrs. Adams'],
    ['ICT',         'ICT Lab',  'Mrs. Efua Tetteh'],
    ['Mathematics', 'Room 101', 'Mr. Smith'],
    ['Assembly',    'Main Hall', 'Mrs. Akua Anane'],
  ],
};

const JAMES_TUTOR: Lesson = ['Registration', 'Room 102', 'Mr. Brown'];

const JAMES_CURRENT: Record<DayKey, Lesson[]> = {
  Mon: [
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['Social Studies', 'Room 301', 'Mr. Osei'],
    ['French',         'Room 208', 'Ms. Mensah'],
    ['ICT',            'ICT Lab',  'Mrs. Efua Tetteh'],
  ],
  Tue: [
    ['English',        'Room 306', 'Mrs. Adams'],
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['Physical Education', 'Sports Hall', 'Mr. Osei'],
    ['Social Studies', 'Room 301', 'Mr. Osei'],
  ],
  Wed: [
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['French',         'Room 208', 'Ms. Mensah'],
    ['English',        'Room 306', 'Mrs. Adams'],
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Creative Arts',  'Art Room 1', 'Mrs. Abena Amoah'],
  ],
  Thu: [
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Social Studies', 'Room 301', 'Mr. Osei'],
    ['ICT',            'ICT Lab',  'Mrs. Efua Tetteh'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['English',        'Room 306', 'Mrs. Adams'],
  ],
  Fri: [
    ['French',         'Room 208', 'Ms. Mensah'],
    ['English',        'Room 306', 'Mrs. Adams'],
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['Assembly',       'Main Hall', 'Mrs. Akua Anane'],
  ],
};

const JAMES_NEXT: Record<DayKey, Lesson[]> = {
  Mon: [
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['English',        'Room 306', 'Mrs. Adams'],
    ['ICT',            'ICT Lab',  'Mrs. Efua Tetteh'],
    ['French',         'Room 208', 'Ms. Mensah'],
  ],
  Tue: [
    ['Social Studies', 'Room 301', 'Mr. Osei'],
    ['English',        'Room 306', 'Mrs. Adams'],
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['Creative Arts',  'Art Room 1', 'Mrs. Abena Amoah'],
  ],
  Wed: [
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['French',         'Room 208', 'Ms. Mensah'],
    ['Social Studies', 'Room 301', 'Mr. Osei'],
    ['English',        'Room 306', 'Mrs. Adams'],
  ],
  Thu: [
    ['ICT',            'ICT Lab',  'Mrs. Efua Tetteh'],
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Physical Education', 'Sports Hall', 'Mr. Osei'],
    ['English',        'Room 306', 'Mrs. Adams'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
  ],
  Fri: [
    ['English',        'Room 306', 'Mrs. Adams'],
    ['French',         'Room 208', 'Ms. Mensah'],
    ['Science',        'Room 204', 'Mrs. Kwame'],
    ['Mathematics',    'Room 102', 'Mr. Brown'],
    ['Assembly',       'Main Hall', 'Mrs. Akua Anane'],
  ],
};

const buildWeek = (prefix: string, tutor: Lesson, plan: Record<DayKey, Lesson[]>): Week =>
  DAYS.reduce((acc, day) => {
    acc[day] = buildDay(`${prefix}-${day}`, tutor, plan[day]);
    return acc;
  }, {} as Week);

const TIMETABLES: Record<string, Record<WeekKey, Week>> = {
  emma: {
    Current: buildWeek('emma-cur', EMMA_TUTOR, EMMA_CURRENT),
    Next:    buildWeek('emma-nxt', EMMA_TUTOR, EMMA_NEXT),
  },
  james: {
    Current: buildWeek('james-cur', JAMES_TUTOR, JAMES_CURRENT),
    Next:    buildWeek('james-nxt', JAMES_TUTOR, JAMES_NEXT),
  },
};

export const getWeek = (childId: string, week: WeekKey): Week =>
  (TIMETABLES[childId] ?? TIMETABLES.emma)[week];

/** Mon–Fri today, otherwise Mon */
export const currentDayKey = (): DayKey => {
  const i = new Date().getDay(); // 0 = Sun
  return i >= 1 && i <= 5 ? DAYS[i - 1] : 'Mon';
};
