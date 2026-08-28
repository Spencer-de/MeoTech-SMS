// Shared store for all parent screens — supports multiple children

export type DayStatus = 'present' | 'absent' | 'late' | 'weekend' | 'none';

export type ChatMessage = { id: number; text: string; fromParent: boolean; time: string };

export type TeacherContact = {
  id: string;
  name: string;
  subject: string;
  color: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: ChatMessage[];
};

export type Child = {
  id: string;
  name: string;
  grade: string;
  studentId: string;
  gpa: string;
  attendance: string;
  rank: string;
  feesTotal: number;
  feesPaid: number;
  feesOutstanding: number;
  subjects: { name: string; grade: string; percentage: number; trend: 'up' | 'down'; color: string }[];
  recentGrades: { subject: string; item: string; score: string; grade: string; color: string }[];
  schedule: { time: string; subject: string; room: string; teacher: string; color: string }[];
  teachers: TeacherContact[];
  attendanceData: Record<number, DayStatus>;
  absences: { date: string; reason: string }[];
  paymentHistory: { id: number; description: string; amount: number; date: string; method: string; status: string }[];
};

/* ─── Seed Data ─── */

let _children: Child[] = [
  /* ── Child 1: Emma Doe ── */
  {
    id: 'emma',
    name: 'Emma Doe',
    grade: 'Form 3A',
    studentId: 'STU042',
    gpa: '3.6',
    attendance: '93%',
    rank: '#4',
    feesTotal: 4800,
    feesPaid: 3200,
    feesOutstanding: 1600,
    subjects: [
      { name: 'Mathematics', grade: 'A-', percentage: 91, trend: 'up',   color: '#8B5CF6' },
      { name: 'Physics',     grade: 'B+', percentage: 88, trend: 'up',   color: '#3B82F6' },
      { name: 'Chemistry',   grade: 'A',  percentage: 93, trend: 'down', color: '#EF4444' },
      { name: 'English',     grade: 'B+', percentage: 87, trend: 'up',   color: '#10B981' },
      { name: 'Biology',     grade: 'A-', percentage: 90, trend: 'up',   color: '#6366F1' },
      { name: 'History',     grade: 'B',  percentage: 84, trend: 'down', color: '#F59E0B' },
    ],
    recentGrades: [
      { subject: 'Mathematics', item: 'Problem Set 4',      score: '91/100', grade: 'A-', color: '#8B5CF6' },
      { subject: 'Physics',     item: 'Mid-Term Exam',      score: '88/100', grade: 'B+', color: '#3B82F6' },
      { subject: 'English',     item: 'Essay Assignment',   score: '87/100', grade: 'B+', color: '#10B981' },
      { subject: 'Chemistry',   item: 'Lab Report',         score: '93/100', grade: 'A',  color: '#EF4444' },
      { subject: 'Biology',     item: 'Cell Division Quiz', score: '90/100', grade: 'A-', color: '#6366F1' },
    ],
    schedule: [
      { time: '08:00', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith',  color: '#8B5CF6' },
      { time: '10:00', subject: 'Physics',     room: 'Room 203', teacher: 'Ms. Lee',    color: '#3B82F6' },
      { time: '12:00', subject: 'English',     room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981' },
      { time: '14:00', subject: 'Chemistry',   room: 'Lab 1',    teacher: 'Dr. Patel',  color: '#EF4444' },
    ],
    teachers: [
      {
        id: 't1', name: 'Mr. Smith', subject: 'Mathematics', color: '#8B5CF6',
        lastMessage: 'Emma did very well on the last test!', lastTime: '2h ago', unread: 1,
        messages: [
          { id: 1, text: 'Good morning Mr. Smith, how is Emma doing in Mathematics?', fromParent: true,  time: '8:30 AM' },
          { id: 2, text: 'Good morning Mrs. Doe! Emma has been doing very well. She scored 91% on the last problem set.', fromParent: false, time: '9:05 AM' },
          { id: 3, text: 'That is wonderful to hear! Is there anything she needs to work on?', fromParent: true, time: '9:10 AM' },
          { id: 4, text: 'She should review Chapter 7 on Trigonometry. I have assigned extra practice problems.', fromParent: false, time: '9:15 AM' },
          { id: 5, text: 'Emma did very well on the last test!', fromParent: false, time: '2h ago' },
        ],
      },
      {
        id: 't2', name: 'Ms. Lee', subject: 'Physics', color: '#3B82F6',
        lastMessage: 'The lab report is due on Friday.', lastTime: 'Yesterday', unread: 0,
        messages: [
          { id: 1, text: 'Hello Ms. Lee, Emma mentioned she has a lab report coming up. Any tips?', fromParent: true, time: 'Mon 3:00 PM' },
          { id: 2, text: 'Hi Mrs. Doe! Yes, the lab report on optics is due this Friday. Emma should focus on the methodology section.', fromParent: false, time: 'Mon 4:00 PM' },
          { id: 3, text: 'The lab report is due on Friday.', fromParent: false, time: 'Yesterday' },
        ],
      },
      {
        id: 't3', name: 'Mrs. Adams', subject: 'English', color: '#10B981',
        lastMessage: 'Great essay submission from Emma.', lastTime: '2d ago', unread: 0,
        messages: [
          { id: 1, text: 'Mrs. Adams, Emma was a bit nervous about the essay assignment. How did she do?', fromParent: true, time: 'Wed 5:00 PM' },
          { id: 2, text: 'She submitted a very thoughtful piece! Her analysis was impressive. I gave her a B+.', fromParent: false, time: 'Wed 5:30 PM' },
          { id: 3, text: 'Great essay submission from Emma.', fromParent: false, time: '2d ago' },
        ],
      },
      {
        id: 't4', name: 'Dr. Patel', subject: 'Chemistry', color: '#EF4444',
        lastMessage: 'Upcoming chemistry exam on Apr 28.', lastTime: '3d ago', unread: 2,
        messages: [
          { id: 1, text: 'Dr. Patel, when is the next Chemistry exam?', fromParent: true, time: 'Tue 10:00 AM' },
          { id: 2, text: 'Hi Mrs. Doe! The next exam is on April 28th. It will cover Chapters 8–10 on Organic Chemistry.', fromParent: false, time: 'Tue 10:30 AM' },
          { id: 3, text: 'Should Emma be focusing on anything in particular?', fromParent: true, time: 'Tue 10:35 AM' },
          { id: 4, text: 'Reaction mechanisms are key. I recommend she practice the sample questions in the textbook.', fromParent: false, time: 'Tue 11:00 AM' },
          { id: 5, text: 'Upcoming chemistry exam on Apr 28.', fromParent: false, time: '3d ago' },
        ],
      },
    ],
    attendanceData: {
      1: 'present', 2: 'present', 3: 'present', 4: 'weekend', 5: 'weekend',
      6: 'present', 7: 'present', 8: 'late',    9: 'present', 10: 'present',
      11: 'weekend', 12: 'weekend',
      13: 'absent',  14: 'present', 15: 'present', 16: 'present', 17: 'present',
      18: 'weekend', 19: 'weekend',
      20: 'present', 21: 'present', 22: 'present', 23: 'present', 24: 'present',
      25: 'weekend', 26: 'weekend',
      27: 'absent',  28: 'present', 29: 'present', 30: 'present',
    },
    absences: [
      { date: 'Apr 13, 2026', reason: 'Medical appointment' },
      { date: 'Apr 27, 2026', reason: 'Family emergency' },
    ],
    paymentHistory: [
      { id: 1, description: 'Tuition Fee – Term 2', amount: 1600, date: 'Jan 10, 2026', method: 'MoMo',    status: 'Paid' },
      { id: 2, description: 'Activity Fee',          amount: 200,  date: 'Jan 10, 2026', method: 'MoMo',    status: 'Paid' },
      { id: 3, description: 'Tuition Fee – Term 1',  amount: 1600, date: 'Sep 5, 2025',  method: 'Transfer', status: 'Paid' },
      { id: 4, description: 'Library Fee',            amount: 50,   date: 'Sep 5, 2025',  method: 'Cash',    status: 'Paid' },
      { id: 5, description: 'Sports Fee',             amount: 150,  date: 'Sep 5, 2025',  method: 'MoMo',    status: 'Paid' },
    ],
  },

  /* ── Child 2: James Doe ── */
  {
    id: 'james',
    name: 'James Doe',
    grade: 'Form 1B',
    studentId: 'STU078',
    gpa: '3.2',
    attendance: '88%',
    rank: '#9',
    feesTotal: 3800,
    feesPaid: 1900,
    feesOutstanding: 1900,
    subjects: [
      { name: 'Mathematics', grade: 'B',  percentage: 82, trend: 'up',   color: '#8B5CF6' },
      { name: 'Science',     grade: 'B+', percentage: 86, trend: 'up',   color: '#10B981' },
      { name: 'Social Studies', grade: 'A-', percentage: 90, trend: 'up', color: '#3B82F6' },
      { name: 'English',     grade: 'B',  percentage: 80, trend: 'down', color: '#F59E0B' },
      { name: 'French',      grade: 'C+', percentage: 74, trend: 'down', color: '#EF4444' },
      { name: 'ICT',         grade: 'A',  percentage: 94, trend: 'up',   color: '#6366F1' },
    ],
    recentGrades: [
      { subject: 'ICT',          item: 'Practical Test',       score: '94/100', grade: 'A',  color: '#6366F1' },
      { subject: 'Social Studies', item: 'Map Reading Quiz',   score: '90/100', grade: 'A-', color: '#3B82F6' },
      { subject: 'Science',      item: 'Lab Experiment',       score: '86/100', grade: 'B+', color: '#10B981' },
      { subject: 'Mathematics',  item: 'Algebra Test',         score: '82/100', grade: 'B',  color: '#8B5CF6' },
      { subject: 'French',       item: 'Vocabulary Exercise',  score: '74/100', grade: 'C+', color: '#EF4444' },
    ],
    schedule: [
      { time: '08:00', subject: 'Mathematics',    room: 'Room 102', teacher: 'Mr. Brown',  color: '#8B5CF6' },
      { time: '10:00', subject: 'Science',        room: 'Room 204', teacher: 'Mrs. Kwame', color: '#10B981' },
      { time: '12:00', subject: 'Social Studies', room: 'Room 301', teacher: 'Mr. Osei',   color: '#3B82F6' },
      { time: '14:00', subject: 'French',         room: 'Room 208', teacher: 'Ms. Mensah', color: '#EF4444' },
    ],
    teachers: [
      {
        id: 't5', name: 'Mr. Brown', subject: 'Mathematics', color: '#8B5CF6',
        lastMessage: 'James needs to practice more algebra.', lastTime: '1d ago', unread: 1,
        messages: [
          { id: 1, text: 'Mr. Brown, how is James performing in Mathematics?', fromParent: true, time: 'Mon 9:00 AM' },
          { id: 2, text: 'Good morning Mrs. Doe! James is doing well but needs more practice with algebra. He scored 82% on the last test.', fromParent: false, time: 'Mon 9:30 AM' },
          { id: 3, text: 'James needs to practice more algebra.', fromParent: false, time: '1d ago' },
        ],
      },
      {
        id: 't6', name: 'Mrs. Kwame', subject: 'Science', color: '#10B981',
        lastMessage: 'James showed great curiosity in today\'s lab.', lastTime: '2d ago', unread: 0,
        messages: [
          { id: 1, text: 'Hello Mrs. Kwame, James loves Science. How is he doing?', fromParent: true, time: 'Fri 2:00 PM' },
          { id: 2, text: 'James is one of the most enthusiastic students in class! He scored 86% on the lab experiment.', fromParent: false, time: 'Fri 3:00 PM' },
          { id: 3, text: 'James showed great curiosity in today\'s lab.', fromParent: false, time: '2d ago' },
        ],
      },
      {
        id: 't7', name: 'Mr. Osei', subject: 'Social Studies', color: '#3B82F6',
        lastMessage: 'James scored 90% on the map reading quiz!', lastTime: '3d ago', unread: 2,
        messages: [
          { id: 1, text: 'Mr. Osei, James mentioned he had a quiz recently. How did he do?', fromParent: true, time: 'Thu 4:00 PM' },
          { id: 2, text: 'James scored 90% on the map reading quiz! He is excellent at geography.', fromParent: false, time: 'Thu 4:30 PM' },
          { id: 3, text: 'James scored 90% on the map reading quiz!', fromParent: false, time: '3d ago' },
        ],
      },
      {
        id: 't8', name: 'Ms. Mensah', subject: 'French', color: '#EF4444',
        lastMessage: 'James needs more vocabulary practice.', lastTime: '4d ago', unread: 0,
        messages: [
          { id: 1, text: 'Ms. Mensah, James seems to be struggling with French. Any advice?', fromParent: true, time: 'Wed 5:00 PM' },
          { id: 2, text: 'Yes, Mrs. Doe. James needs to work on his vocabulary. I recommend 15 minutes of daily practice.', fromParent: false, time: 'Wed 5:30 PM' },
          { id: 3, text: 'James needs more vocabulary practice.', fromParent: false, time: '4d ago' },
        ],
      },
    ],
    attendanceData: {
      1: 'present', 2: 'present', 3: 'absent', 4: 'weekend', 5: 'weekend',
      6: 'present', 7: 'late',    8: 'present', 9: 'present', 10: 'present',
      11: 'weekend', 12: 'weekend',
      13: 'present', 14: 'absent',  15: 'present', 16: 'present', 17: 'late',
      18: 'weekend', 19: 'weekend',
      20: 'absent',  21: 'present', 22: 'present', 23: 'present', 24: 'present',
      25: 'weekend', 26: 'weekend',
      27: 'present', 28: 'present', 29: 'absent',  30: 'present',
    },
    absences: [
      { date: 'Apr 3, 2026',  reason: 'Sick leave' },
      { date: 'Apr 14, 2026', reason: 'Dental appointment' },
      { date: 'Apr 20, 2026', reason: 'Family travel' },
      { date: 'Apr 29, 2026', reason: 'Medical appointment' },
    ],
    paymentHistory: [
      { id: 1, description: 'Tuition Fee – Term 1', amount: 1200, date: 'Sep 3, 2025',  method: 'MoMo',    status: 'Paid' },
      { id: 2, description: 'Activity Fee',          amount: 150,  date: 'Sep 3, 2025',  method: 'Cash',    status: 'Paid' },
      { id: 3, description: 'Library Fee',            amount: 50,   date: 'Sep 3, 2025',  method: 'MoMo',    status: 'Paid' },
      { id: 4, description: 'Sports Fee',             amount: 100,  date: 'Sep 3, 2025',  method: 'Transfer', status: 'Paid' },
      { id: 5, description: 'Tuition Fee – Term 2',  amount: 1200, date: 'Jan 8, 2026',  method: 'MoMo',    status: 'Paid' },
      { id: 6, description: 'Tuition Fee – Term 3',  amount: 1200, date: '',             method: '',        status: 'Pending' },
    ],
  },
];

let _activeId = _children[0].id;
const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getChildren = (): Child[] => _children;
export const getActiveChild = (): Child => _children.find(c => c.id === _activeId)!;

export const setActiveChild = (id: string) => {
  _activeId = id;
  _notify();
};

export const addMessage = (childId: string, teacherId: string, text: string) => {
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const newMsg: ChatMessage = { id: Date.now(), text, fromParent: true, time };
  _children = _children.map(c =>
    c.id !== childId ? c : {
      ...c,
      teachers: c.teachers.map(t =>
        t.id !== teacherId ? t : {
          ...t, messages: [...t.messages, newMsg],
          lastMessage: text, lastTime: 'Just now',
        }
      ),
    }
  );
  _notify();
};

export const addAbsence = (childId: string, absence: { date: string; reason: string }) => {
  _children = _children.map(c =>
    c.id !== childId ? c : { ...c, absences: [...c.absences, absence] }
  );
  _notify();
};

export const markTeacherRead = (childId: string, teacherId: string) => {
  _children = _children.map(c =>
    c.id !== childId ? c : {
      ...c,
      teachers: c.teachers.map(t =>
        t.id !== teacherId ? t : { ...t, unread: 0 }
      ),
    }
  );
  _notify();
};

export const subscribe = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
