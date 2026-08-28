export type ClassEntry = {
  start: string;
  end: string;
  subject: string;
  room: string;
  teacher: string;
  color: string;
  bg: string;
};

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export type DayKey = typeof DAYS[number];

export const DAY_FULL: Record<DayKey, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday',
};

export const schedule: Record<DayKey, ClassEntry[]> = {
  Mon: [
    { start: '08:00', end: '09:30', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith',  color: '#8B5CF6', bg: '#EDE9FE' },
    { start: '10:00', end: '11:30', subject: 'Physics',     room: 'Room 203', teacher: 'Ms. Lee',    color: '#3B82F6', bg: '#DBEAFE' },
    { start: '13:00', end: '14:30', subject: 'English',     room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981', bg: '#D1FAE5' },
  ],
  Tue: [
    { start: '08:00', end: '09:30', subject: 'Chemistry', room: 'Lab 1',    teacher: 'Dr. Patel', color: '#EF4444', bg: '#FEE2E2' },
    { start: '10:00', end: '11:30', subject: 'History',   room: 'Room 402', teacher: 'Mr. Brown', color: '#F59E0B', bg: '#FEF3C7' },
    { start: '13:00', end: '14:30', subject: 'Biology',   room: 'Lab 2',    teacher: 'Ms. Green', color: '#6366F1', bg: '#E0E7FF' },
  ],
  Wed: [
    { start: '08:00', end: '09:30', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith',  color: '#8B5CF6', bg: '#EDE9FE' },
    { start: '10:00', end: '11:30', subject: 'English',     room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981', bg: '#D1FAE5' },
    { start: '13:00', end: '14:30', subject: 'Physics',     room: 'Room 203', teacher: 'Ms. Lee',    color: '#3B82F6', bg: '#DBEAFE' },
  ],
  Thu: [
    { start: '08:00', end: '09:30', subject: 'Chemistry', room: 'Lab 1',    teacher: 'Dr. Patel', color: '#EF4444', bg: '#FEE2E2' },
    { start: '10:00', end: '11:30', subject: 'Biology',   room: 'Lab 2',    teacher: 'Ms. Green', color: '#6366F1', bg: '#E0E7FF' },
    { start: '13:00', end: '14:30', subject: 'History',   room: 'Room 402', teacher: 'Mr. Brown', color: '#F59E0B', bg: '#FEF3C7' },
  ],
  Fri: [
    { start: '08:00', end: '09:30', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith',  color: '#8B5CF6', bg: '#EDE9FE' },
    { start: '10:00', end: '11:30', subject: 'English',     room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981', bg: '#D1FAE5' },
  ],
};

export function getNowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export type ClassStatus = 'ongoing' | 'upcoming' | 'done';

export function getStatus(start: string, end: string): ClassStatus {
  const now = getNowMinutes();
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  if (now >= s && now <= e) return 'ongoing';
  if (now < s) return 'upcoming';
  return 'done';
}

export function getTodayKey(): DayKey {
  const idx = new Date().getDay(); // 0=Sun..6=Sat
  return idx >= 1 && idx <= 5 ? DAYS[idx - 1] : 'Mon';
}

/** Return at most two cards: the ongoing class (or next upcoming) and the one after it. */
export function getCurrentAndNext(): { state: 'Now' | 'Up next'; entry: ClassEntry }[] {
  const today = schedule[getTodayKey()] ?? [];
  if (today.length === 0) return [];

  const ongoingIdx = today.findIndex(c => getStatus(c.start, c.end) === 'ongoing');
  let firstIdx: number;
  let firstLabel: 'Now' | 'Up next';

  if (ongoingIdx >= 0) {
    firstIdx = ongoingIdx;
    firstLabel = 'Now';
  } else {
    const upcomingIdx = today.findIndex(c => getStatus(c.start, c.end) === 'upcoming');
    if (upcomingIdx === -1) {
      // school day is over; show the last two of the day so the strip isn't empty
      return today.slice(-2).map(entry => ({ state: 'Up next' as const, entry }));
    }
    firstIdx = upcomingIdx;
    firstLabel = 'Up next';
  }

  const result: { state: 'Now' | 'Up next'; entry: ClassEntry }[] = [
    { state: firstLabel, entry: today[firstIdx] },
  ];
  if (today[firstIdx + 1]) {
    result.push({ state: 'Up next', entry: today[firstIdx + 1] });
  }
  return result;
}
