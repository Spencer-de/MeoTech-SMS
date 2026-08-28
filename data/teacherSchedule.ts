export type ClassItem = {
  id: number;
  name: string;
  subject: string;
  days: string[];
  startTime: string;
  endTime: string;
  room: string;
  students: number;
  avgGrade: string;
  color: string;
  gradientColors: readonly [string, string];
};

const initialData: ClassItem[] = [
  {
    id: 1, name: 'Primary 4A', subject: 'Mathematics',
    days: ['Mon', 'Wed', 'Fri'], startTime: '07:30', endTime: '09:00',
    room: 'Room 8',  students: 38, avgGrade: 'B+',
    color: '#059669', gradientColors: ['#059669', '#047857'],
  },
  {
    id: 2, name: 'Primary 5A', subject: 'Mathematics',
    days: ['Mon', 'Wed', 'Fri'], startTime: '09:15', endTime: '10:45',
    room: 'Room 9',  students: 35, avgGrade: 'A-',
    color: '#3B82F6', gradientColors: ['#3B82F6', '#2563EB'],
  },
  {
    id: 3, name: 'Primary 6A', subject: 'Mathematics',
    days: ['Tue', 'Thu'], startTime: '07:30', endTime: '09:00',
    room: 'Room 10', students: 33, avgGrade: 'B',
    color: '#8B5CF6', gradientColors: ['#8B5CF6', '#7C3AED'],
  },
  {
    id: 4, name: 'JHS 1', subject: 'Mathematics',
    days: ['Tue', 'Thu'], startTime: '09:15', endTime: '10:45',
    room: 'Room 12', students: 42, avgGrade: 'A',
    color: '#F59E0B', gradientColors: ['#F59E0B', '#D97706'],
  },
  {
    id: 5, name: 'JHS 2', subject: 'Mathematics',
    days: ['Mon', 'Wed', 'Fri'], startTime: '11:00', endTime: '12:30',
    room: 'Room 14', students: 40, avgGrade: 'A+',
    color: '#EF4444', gradientColors: ['#EF4444', '#DC2626'],
  },
];

// Mutable store with pub/sub for cross-screen reactivity
let _data: ClassItem[] = initialData.map(d => ({ ...d }));
const _listeners: Array<() => void> = [];

export const getClasses = (): ClassItem[] => _data;

export const updateClass = (id: number, updates: Partial<ClassItem>): void => {
  _data = _data.map(c => c.id === id ? { ...c, ...updates } : c);
  _listeners.forEach(fn => fn());
};

export const subscribe = (fn: () => void): (() => void) => {
  _listeners.push(fn);
  return () => {
    const idx = _listeners.indexOf(fn);
    if (idx > -1) _listeners.splice(idx, 1);
  };
};

export const deleteClass = (id: number): void => {
  _data = _data.filter(c => c.id !== id);
  _listeners.forEach(fn => fn());
};

const CLASS_COLORS: Array<{ color: string; gradientColors: readonly [string, string] }> = [
  { color: '#059669', gradientColors: ['#059669', '#047857'] },
  { color: '#3B82F6', gradientColors: ['#3B82F6', '#2563EB'] },
  { color: '#8B5CF6', gradientColors: ['#8B5CF6', '#7C3AED'] },
  { color: '#F59E0B', gradientColors: ['#F59E0B', '#D97706'] },
  { color: '#EF4444', gradientColors: ['#EF4444', '#DC2626'] },
  { color: '#0891B2', gradientColors: ['#0891B2', '#0E7490'] },
  { color: '#EC4899', gradientColors: ['#EC4899', '#DB2777'] },
  { color: '#10B981', gradientColors: ['#10B981', '#059669'] },
];

export const addClass = (item: Omit<ClassItem, 'id' | 'color' | 'gradientColors' | 'avgGrade'>): void => {
  const nextId = _data.length ? Math.max(..._data.map(c => c.id)) + 1 : 1;
  const palette = CLASS_COLORS[nextId % CLASS_COLORS.length];
  _data = [
    ..._data,
    { ...item, id: nextId, avgGrade: 'N/A', color: palette.color, gradientColors: palette.gradientColors },
  ];
  _listeners.forEach(fn => fn());
};

// ── Helpers ─────────────────────────────────────────────────────────────

export const timeToMinutes = (t: string): number => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

export const formatScheduleString = (c: ClassItem): string =>
  `${c.days.join('/')}  ${c.startTime}–${c.endTime}`;

/** Returns a Set of class IDs that have at least one time conflict. */
export const findConflicts = (classes: ClassItem[]): Set<number> => {
  const conflicts = new Set<number>();
  for (let i = 0; i < classes.length; i++) {
    for (let j = i + 1; j < classes.length; j++) {
      const a = classes[i];
      const b = classes[j];
      const sharedDay = a.days.some(d => b.days.includes(d));
      if (!sharedDay) continue;
      const aS = timeToMinutes(a.startTime), aE = timeToMinutes(a.endTime);
      const bS = timeToMinutes(b.startTime), bE = timeToMinutes(b.endTime);
      if (aS < bE && bS < aE) {
        conflicts.add(a.id);
        conflicts.add(b.id);
      }
    }
  }
  return conflicts;
};

export const CLASS_NAMES = [
  'Creche',
  'Nursery 1', 'Nursery 2',
  'KG 1', 'KG 2',
  'Primary 1', 'Primary 2', 'Primary 3',
  'Primary 4A', 'Primary 4B',
  'Primary 5A', 'Primary 5B',
  'Primary 6A', 'Primary 6B',
  'JHS 1', 'JHS 2', 'JHS 3',
];

export const SUBJECTS = [
  'Mathematics',
  'English Language',
  'Integrated Science',
  'Social Studies',
  'RME',
  'Creative Arts',
  'ICT',
  'French',
  'Physical Education',
  'History',
];

export const TIME_SLOTS = [
  '06:30', '07:00', '07:30', '08:00', '08:30',
  '09:00', '09:15', '09:30', '10:00', '10:30',
  '10:45', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** Returns the day key (Mon..Fri) for today; defaults to Mon for weekends. */
export function getTodayKey(): string {
  const idx = new Date().getDay(); // 0=Sun..6=Sat
  return idx >= 1 && idx <= 5 ? DAYS[idx - 1] : 'Mon';
}

function getNowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export type ScheduleStatus = 'ongoing' | 'upcoming' | 'done';
export function getStatus(start: string, end: string): ScheduleStatus {
  const now = getNowMinutes();
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  if (now >= s && now <= e) return 'ongoing';
  if (now < s) return 'upcoming';
  return 'done';
}

/** Returns the ongoing class (or next upcoming) plus the one after it. */
export function getCurrentAndNext(): { state: 'Now' | 'Up next'; entry: ClassItem }[] {
  const today = getTodayKey();
  const todays = getClasses()
    .filter(c => c.days.includes(today))
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  if (todays.length === 0) return [];

  const ongoingIdx = todays.findIndex(c => getStatus(c.startTime, c.endTime) === 'ongoing');
  let firstIdx: number;
  let firstLabel: 'Now' | 'Up next';

  if (ongoingIdx >= 0) {
    firstIdx = ongoingIdx;
    firstLabel = 'Now';
  } else {
    const upcomingIdx = todays.findIndex(c => getStatus(c.startTime, c.endTime) === 'upcoming');
    if (upcomingIdx === -1) {
      // School day is over — show the last two so the strip is never empty
      return todays.slice(-2).map(entry => ({ state: 'Up next' as const, entry }));
    }
    firstIdx = upcomingIdx;
    firstLabel = 'Up next';
  }

  const result: { state: 'Now' | 'Up next'; entry: ClassItem }[] = [
    { state: firstLabel, entry: todays[firstIdx] },
  ];
  if (todays[firstIdx + 1]) {
    result.push({ state: 'Up next', entry: todays[firstIdx + 1] });
  }
  return result;
}
