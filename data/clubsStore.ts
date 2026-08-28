export type Club = {
  id: string;
  name: string;
  location: string;
  capacity: number;
  enrolled: number;
  nextSession: string;
  members: string[];      // student keys "<classId>-<id>"
  leaders: string[];      // one or more teacher names
  description: string;
  avatar: string;
  mine: boolean;          // true if created by current teacher
};

let _clubs: Club[] = [
  {
    id: 'c1',
    name: 'Chess Club',
    location: 'Room 2',
    capacity: 0,           // 0 = unlimited
    enrolled: 12,
    nextSession: '13:10 pm Thursday, 21 February',
    members: [],
    leaders: ['Mr. Adjei'],
    description: 'Strategy and tactics for chess enthusiasts of all skill levels.',
    avatar: 'https://i.pravatar.cc/300?img=11',
    mine: false,
  },
  {
    id: 'c2',
    name: 'Science Revision',
    location: 'S4',
    capacity: 35,
    enrolled: 5,
    nextSession: '15:10 pm Thursday, 21 February',
    members: [],
    leaders: ['Mrs. Owusu'],
    description: 'Weekly revision sessions across Biology, Chemistry and Physics.',
    avatar: 'https://i.pravatar.cc/300?img=12',
    mine: false,
  },
  {
    id: 'c3',
    name: 'Year 10 Reward Trip',
    location: 'Kettering Cinema',
    capacity: 32,
    enrolled: 30,
    nextSession: '09:00 am Friday, 22 February',
    members: [],
    leaders: ['Mrs. Mensah'],
    description: 'Year 10 end-of-term reward trip planning meet-up.',
    avatar: 'https://i.pravatar.cc/300?img=13',
    mine: false,
  },
];

let _seq = 4;
const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getClubs = (): Club[] => [..._clubs];
export const getMyClubs = (): Club[] => _clubs.filter(c => c.mine);

export const addClub = (data: Omit<Club, 'id' | 'mine'>): Club => {
  const created: Club = { ...data, id: 'c' + _seq++, mine: true };
  _clubs = [created, ..._clubs];
  _notify();
  return created;
};

export const subscribe = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};

/* ── Per-child enrolment (parent Clubs screen) ── */

let _enrolments: Record<string, string[]> = {
  emma:  ['c1', 'c2'],
  james: ['c1'],
};

/** 0 capacity means unlimited */
export const isFull = (club: Club) => club.capacity > 0 && club.enrolled >= club.capacity;

export const capacityLabel = (club: Club) =>
  `${club.enrolled}/${club.capacity === 0 ? 'Unlimited' : club.capacity}`;

export const getChildClubs = (childId: string): Club[] => {
  const ids = _enrolments[childId] ?? [];
  return _clubs.filter(c => ids.includes(c.id));
};

export const isEnrolled = (childId: string, clubId: string) =>
  (_enrolments[childId] ?? []).includes(clubId);

export const joinClub = (childId: string, clubId: string) => {
  if (isEnrolled(childId, clubId)) return;
  _enrolments = { ..._enrolments, [childId]: [...(_enrolments[childId] ?? []), clubId] };
  _clubs = _clubs.map(c => (c.id === clubId ? { ...c, enrolled: c.enrolled + 1 } : c));
  _notify();
};

export const leaveClub = (childId: string, clubId: string) => {
  if (!isEnrolled(childId, clubId)) return;
  _enrolments = {
    ..._enrolments,
    [childId]: (_enrolments[childId] ?? []).filter(id => id !== clubId),
  };
  _clubs = _clubs.map(c => (c.id === clubId ? { ...c, enrolled: Math.max(0, c.enrolled - 1) } : c));
  _notify();
};
