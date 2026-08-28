// Exam data for the parent "My exams" screen (timetable, entries, results)

export type ExamTimetableEntry = {
  id: string;
  /** Local ISO 'YYYY-MM-DDTHH:mm' — drives the live countdown */
  startsAt: string;
  board: string;
  level: string;
  code: string;
  title: string;
  room: string;
  seat: string;
  durationMinutes: number;
};

export type ExamEntry = {
  id: string;
  season: string;
  board: string;
  level: string;
  code: string;
  title: string;
};

export type ExamResult = {
  id: string;
  /** 'YYYY-MM-DD' */
  date: string;
  board: string;
  level: string;
  code: string;
  title: string;
  result: string;
  equivalent: string;
};

export type ChildExams = {
  timetable: ExamTimetableEntry[];
  entries: ExamEntry[];
  results: ExamResult[];
};

const EMMA: ChildExams = {
  timetable: [
    { id: 'e1', startsAt: '2027-06-14T13:00', board: 'AQA',  level: 'GCE/B', code: 'CHEM4', title: 'GCE Chemistry Unit 4',   room: 'Hall',    seat: 'H2',  durationMinutes: 105 },
    { id: 'e2', startsAt: '2027-06-14T14:00', board: 'AQA',  level: 'GCE/A', code: 'PHYA4', title: 'GCE Physics A Unit 4',   room: 'Hall',    seat: 'H14', durationMinutes: 105 },
    { id: 'e3', startsAt: '2027-06-16T09:30', board: 'AQA',  level: 'GCE/B', code: 'CHEM5', title: 'GCE Chemistry Unit 5',   room: 'Hall',    seat: 'H2',  durationMinutes: 105 },
    { id: 'e4', startsAt: '2027-06-20T09:00', board: 'EDEXL', level: 'GCE/A', code: 'MATH3', title: 'GCE Mathematics Core 3', room: 'Room 12', seat: 'B7',  durationMinutes: 90  },
    { id: 'e5', startsAt: '2027-06-23T13:30', board: 'AQA',  level: 'GCE/A', code: 'BIOL4', title: 'GCE Biology Unit 4',     room: 'Sports Hall', seat: 'S21', durationMinutes: 105 },
  ],
  entries: [
    { id: 'x1', season: '2027 Summer Exams', board: 'AQA',   level: 'GCE/A',  code: '2421', title: 'GCE Chemistry ADV' },
    { id: 'x2', season: '2027 Summer Exams', board: 'AQA',   level: 'GCE/A',  code: '2451', title: 'GCE Physics A ADV' },
    { id: 'x3', season: '2027 Summer Exams', board: 'AQA',   level: 'EXPJ/B', code: '7993', title: 'Extended Project' },
    { id: 'x4', season: '2027 Summer Exams', board: 'EDEXL', level: 'GCE/A',  code: '9MA0', title: 'GCE Mathematics ADV' },
    { id: 'x5', season: '2027 Summer Exams', board: 'AQA',   level: 'GCE/A',  code: '2411', title: 'GCE Biology ADV' },
  ],
  results: [
    { id: 'r1', date: '2026-02-01', board: 'WJEC', level: 'GCE/ASB', code: '260101', title: 'Applied Busine AS Cash-in (Single)', result: 'D', equivalent: '' },
    { id: 'r2', date: '2026-02-01', board: 'WJEC', level: 'GCE/ASB', code: '212101', title: 'Drama and Thea AS Cash-in',           result: 'D', equivalent: '' },
    { id: 'r3', date: '2026-02-01', board: 'AQA',  level: 'GCE/ASB', code: '1421',   title: 'GCE Chemistry AS Cash-in',            result: 'B', equivalent: '' },
    { id: 'r4', date: '2025-08-20', board: 'AQA',  level: 'GCSE',    code: '4365',   title: 'GCSE Mathematics Linear',             result: 'A', equivalent: '' },
    { id: 'r5', date: '2025-08-20', board: 'EDEXL', level: 'GCSE',   code: '1EN0',   title: 'GCSE English Language',               result: 'B', equivalent: '' },
  ],
};

const JAMES: ChildExams = {
  timetable: [
    { id: 'je1', startsAt: '2027-05-11T09:00', board: 'AQA',   level: 'GCSE', code: '8300', title: 'GCSE Mathematics Paper 1', room: 'Hall',    seat: 'J8',  durationMinutes: 90 },
    { id: 'je2', startsAt: '2027-05-13T13:00', board: 'EDEXL', level: 'GCSE', code: '1EN0', title: 'GCSE English Paper 1',     room: 'Hall',    seat: 'J8',  durationMinutes: 105 },
    { id: 'je3', startsAt: '2027-05-18T09:00', board: 'AQA',   level: 'GCSE', code: '8461', title: 'GCSE Biology Paper 1',     room: 'Room 21', seat: 'C4',  durationMinutes: 75 },
  ],
  entries: [
    { id: 'jx1', season: '2027 Summer Exams', board: 'AQA',   level: 'GCSE', code: '8300', title: 'GCSE Mathematics' },
    { id: 'jx2', season: '2027 Summer Exams', board: 'EDEXL', level: 'GCSE', code: '1EN0', title: 'GCSE English Language' },
    { id: 'jx3', season: '2027 Summer Exams', board: 'AQA',   level: 'GCSE', code: '8461', title: 'GCSE Biology' },
  ],
  results: [
    { id: 'jr1', date: '2026-01-15', board: 'AQA',   level: 'GCSE', code: '8300', title: 'GCSE Mathematics Mock', result: '5', equivalent: '' },
    { id: 'jr2', date: '2026-01-15', board: 'EDEXL', level: 'GCSE', code: '1EN0', title: 'GCSE English Mock',     result: '4', equivalent: '' },
  ],
};

const BY_CHILD: Record<string, ChildExams> = { emma: EMMA, james: JAMES };

export const getExams = (childId: string): ChildExams => BY_CHILD[childId] ?? EMMA;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 'YYYY-MM-DDTHH:mm' → Date in the device's local zone */
export const parseLocal = (iso: string) => {
  const [datePart, timePart = '00:00'] = iso.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm);
};

/** → '14 Jun 2027' */
export const formatExamDate = (iso: string) => {
  const d = parseLocal(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

/** → '1:00 PM' */
export const formatExamTime = (iso: string) =>
  parseLocal(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

/** → '1hr 45m' */
export const formatDuration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}hr`;
  return `${h}hr ${m}m`;
};

export const sortedTimetable = (list: ExamTimetableEntry[]) =>
  [...list].sort((a, b) => parseLocal(a.startsAt).getTime() - parseLocal(b.startsAt).getTime());
