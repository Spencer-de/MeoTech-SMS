// Attendance data for the parent Attendance screen
// (today's statutory + lesson marks, per-subject year totals, month and year summaries)

import { getWeek, currentDayKey, type DayKey } from './timetableStore';

export type AttendanceCategory = 'Present' | 'Unauthorised' | 'Absent' | 'Late';

export const ATTENDANCE_COLORS: Record<AttendanceCategory, string> = {
  Present:      '#2ECC8F',
  Unauthorised: '#E74C3C',
  Absent:       '#F5B841',
  Late:         '#7FC8F0',
};

export const STATUTORY_CATEGORIES: AttendanceCategory[] = ['Present', 'Unauthorised', 'Absent'];
export const LESSON_CATEGORIES: AttendanceCategory[] = ['Present', 'Unauthorised', 'Absent', 'Late'];

export type Mark = { code: string; label: string; present: boolean };

export type StatutorySession = { id: string; session: 'AM' | 'PM' } & Mark;

export type LessonAttendance = {
  id: string;
  period: string;   // 'Fri:1'
  time: string;     // '9:15 - 10:15'
  lesson: string;   // 'Mathematics (8x/Ma1)'
  teacher: string;  // 'Miss F. Burton'
} & Mark;

export type SubjectAttendance = {
  subject: string;
  percentages: Record<AttendanceCategory, number>;
};

export type AbsenceDetail = {
  id: string;
  description: string;
  date: string;     // 'DD/MM/YYYY'
  type: string;     // 'Absent' | 'Unauthorised' | 'Late'
  period: string;   // 'Monday PM'
};

export type PeriodSummary = {
  key: string;      // 'Sep 2026'
  percentages: Record<AttendanceCategory, number>;
  absences: AbsenceDetail[];
};

const MARK_PRESENT_AM: Mark = { code: '/', label: 'Present (AM)', present: true };
const MARK_PRESENT_PM: Mark = { code: '\\', label: 'Present (PM)', present: true };
const MARK_ILLNESS:    Mark = { code: 'I', label: 'Illness',       present: false };
const MARK_LATE:       Mark = { code: 'L', label: 'Late',          present: true };
const MARK_UNAUTH:     Mark = { code: 'O', label: 'Unauthorised',  present: false };

/** Subject → the code used in a lesson name like 'Mathematics (8x/Ma1)' */
const SUBJECT_CODES: Record<string, string> = {
  'Mathematics': 'Ma1',
  'English': 'En1',
  'Science': 'Sc1',
  'Physics': 'Ph1',
  'Chemistry': 'Ch1',
  'Biology': 'Bi1',
  'History': 'Hi1',
  'Geography': 'Ge1',
  'French': 'Fr1',
  'German': 'Ge2',
  'ICT': 'It1',
  'Social Studies': 'So1',
  'Creative Arts': 'Ar1',
  'Art': 'Ar1',
  'Physical Education': 'Pe1',
  'Registration': 'Reg',
  'Assembly': 'Asm',
};

type ChildAttendanceSeed = {
  classCode: string;
  statutory: [Mark, Mark];
  /** Period label ('1', '3', …) → mark override for today's lessons */
  lessonOverrides: Record<string, Mark>;
  lessonYear: SubjectAttendance[];
  months: PeriodSummary[];
  year: PeriodSummary;
};

const EMMA: ChildAttendanceSeed = {
  classCode: '10yz',
  statutory: [MARK_PRESENT_AM, MARK_ILLNESS],
  lessonOverrides: { '4': MARK_ILLNESS, '5': MARK_ILLNESS },
  lessonYear: [
    { subject: 'Art',         percentages: { Present: 61.5, Unauthorised: 11.5, Absent: 7.7, Late: 19.2 } },
    { subject: 'English',     percentages: { Present: 88.0, Unauthorised: 7.0,  Absent: 0,   Late: 5.0  } },
    { subject: 'Mathematics', percentages: { Present: 94.0, Unauthorised: 0,    Absent: 3.0, Late: 3.0  } },
    { subject: 'Chemistry',   percentages: { Present: 91.0, Unauthorised: 2.0,  Absent: 5.0, Late: 2.0  } },
    { subject: 'Physics',     percentages: { Present: 89.5, Unauthorised: 3.5,  Absent: 5.0, Late: 2.0  } },
    { subject: 'Biology',     percentages: { Present: 96.0, Unauthorised: 0,    Absent: 4.0, Late: 0    } },
  ],
  months: [
    {
      key: 'Sep 2026',
      percentages: { Present: 95, Unauthorised: 0, Absent: 5, Late: 0 },
      absences: [
        { id: 'ms1', description: 'Illness', date: '18/09/2026', type: 'Absent', period: 'Monday AM' },
        { id: 'ms2', description: 'Illness', date: '18/09/2026', type: 'Absent', period: 'Monday PM' },
      ],
    },
    {
      key: 'Oct 2026',
      percentages: { Present: 90.5, Unauthorised: 4.8, Absent: 4.7, Late: 0 },
      absences: [
        { id: 'mo1', description: 'Illness',            date: '11/10/2026', type: 'Absent',       period: 'Monday PM' },
        { id: 'mo2', description: 'Illness',            date: '12/10/2026', type: 'Absent',       period: 'Tuesday AM' },
        { id: 'mo3', description: 'No reason provided', date: '23/10/2026', type: 'Unauthorised', period: 'Friday AM' },
      ],
    },
    {
      key: 'Nov 2026',
      percentages: { Present: 97.5, Unauthorised: 0, Absent: 2.5, Late: 0 },
      absences: [
        { id: 'mn1', description: 'Medical appointment', date: '06/11/2026', type: 'Absent', period: 'Friday PM' },
      ],
    },
  ],
  year: {
    key: '2026 / 2027',
    percentages: { Present: 90.6, Unauthorised: 4.7, Absent: 4.7, Late: 0 },
    absences: [
      { id: 'y1', description: 'Illness',            date: '11/10/2026', type: 'Absent',       period: 'Monday PM' },
      { id: 'y2', description: 'Illness',            date: '11/10/2026', type: 'Absent',       period: 'Monday AM' },
      { id: 'y3', description: 'No reason provided', date: '23/10/2026', type: 'Unauthorised', period: 'Friday AM' },
      { id: 'y4', description: 'Illness',            date: '18/09/2026', type: 'Absent',       period: 'Monday AM' },
      { id: 'y5', description: 'Medical appointment', date: '06/11/2026', type: 'Absent',      period: 'Friday PM' },
    ],
  },
};

const JAMES: ChildAttendanceSeed = {
  classCode: '8x',
  statutory: [MARK_PRESENT_AM, MARK_PRESENT_PM],
  lessonOverrides: { '2': MARK_LATE, '5': MARK_UNAUTH },
  lessonYear: [
    { subject: 'English',        percentages: { Present: 92.0, Unauthorised: 2.0, Absent: 3.0, Late: 3.0 } },
    { subject: 'Mathematics',    percentages: { Present: 88.0, Unauthorised: 4.0, Absent: 4.0, Late: 4.0 } },
    { subject: 'Science',        percentages: { Present: 95.0, Unauthorised: 0,   Absent: 5.0, Late: 0   } },
    { subject: 'Social Studies', percentages: { Present: 90.0, Unauthorised: 5.0, Absent: 5.0, Late: 0   } },
    { subject: 'French',         percentages: { Present: 84.6, Unauthorised: 7.7, Absent: 0,   Late: 7.7 } },
  ],
  months: [
    {
      key: 'Sep 2026',
      percentages: { Present: 100, Unauthorised: 0, Absent: 0, Late: 0 },
      absences: [],
    },
    {
      key: 'Oct 2026',
      percentages: { Present: 88, Unauthorised: 6, Absent: 6, Late: 0 },
      absences: [
        { id: 'jmo1', description: 'Dental appointment',  date: '09/10/2026', type: 'Absent',       period: 'Friday AM' },
        { id: 'jmo2', description: 'No reason provided',  date: '20/10/2026', type: 'Unauthorised', period: 'Tuesday PM' },
      ],
    },
  ],
  year: {
    key: '2026 / 2027',
    percentages: { Present: 93.2, Unauthorised: 3.4, Absent: 3.4, Late: 0 },
    absences: [
      { id: 'jy1', description: 'Dental appointment', date: '09/10/2026', type: 'Absent',       period: 'Friday AM' },
      { id: 'jy2', description: 'No reason provided', date: '20/10/2026', type: 'Unauthorised', period: 'Tuesday PM' },
    ],
  },
};

const BY_CHILD: Record<string, ChildAttendanceSeed> = { emma: EMMA, james: JAMES };

const seedFor = (childId: string) => BY_CHILD[childId] ?? EMMA;

/** '09:15' → '9:15' */
const trimHour = (t: string) => t.replace(/^0/, '');

export const getStatutoryToday = (childId: string): StatutorySession[] => {
  const [am, pm] = seedFor(childId).statutory;
  return [
    { id: 'stat-am', session: 'AM', ...am },
    { id: 'stat-pm', session: 'PM', ...pm },
  ];
};

/** Today's lessons, taken from the timetable and stamped with attendance marks */
export const getLessonsToday = (childId: string): LessonAttendance[] => {
  const seed = seedFor(childId);
  const day: DayKey = currentDayKey();
  const periods = getWeek(childId, 'Current')[day];

  return periods
    .filter(p => p.subject !== '-' && p.period !== 'Reg')
    .map(p => {
      const override = seed.lessonOverrides[p.period];
      const beforeLunch = p.start < '12:35';
      const mark = override ?? (beforeLunch ? MARK_PRESENT_AM : MARK_PRESENT_PM);
      const code = SUBJECT_CODES[p.subject] ?? p.subject.slice(0, 2);
      return {
        id: p.id,
        period: `${day}:${p.period}`,
        time: `${trimHour(p.start)} - ${trimHour(p.end)}`,
        lesson: `${p.subject} (${seed.classCode}/${code})`,
        teacher: p.teacher,
        ...mark,
      };
    });
};

export const getLessonYear = (childId: string): SubjectAttendance[] => seedFor(childId).lessonYear;
export const getMonths = (childId: string): PeriodSummary[] => seedFor(childId).months;
export const getYear = (childId: string): PeriodSummary => seedFor(childId).year;
