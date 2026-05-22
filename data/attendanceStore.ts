export type AttendanceStatus = 'present' | 'absent' | 'late' | null;

export type Student = {
  id: number;
  name: string;
  roll: string;
  gender: 'Male' | 'Female';
};

export const CURRENT_TERM = 2;
export const CURRENT_WEEK = 8;
export const TERM_WEEKS   = 13;
export const DAYS         = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const TERMS        = [1, 2, 3] as const;

export const CLASS_STUDENTS: Record<string, Student[]> = {
  'Primary 4A': [
    { id: 1, name: 'Kwame Asante',    roll: '001', gender: 'Male'   },
    { id: 2, name: 'Abena Mensah',    roll: '002', gender: 'Female' },
    { id: 3, name: 'Kofi Boateng',    roll: '003', gender: 'Male'   },
    { id: 4, name: 'Akosua Darko',    roll: '004', gender: 'Female' },
    { id: 5, name: 'Yaw Adjei',       roll: '005', gender: 'Male'   },
    { id: 6, name: 'Ama Owusu',       roll: '006', gender: 'Female' },
    { id: 7, name: 'Kwesi Agyemang',  roll: '007', gender: 'Male'   },
    { id: 8, name: 'Efua Tetteh',     roll: '008', gender: 'Female' },
  ],
  'Primary 5A': [
    { id: 1, name: 'Nana Boateng',    roll: '001', gender: 'Male'   },
    { id: 2, name: 'Adjoa Asante',    roll: '002', gender: 'Female' },
    { id: 3, name: 'Fiifi Mensah',    roll: '003', gender: 'Male'   },
    { id: 4, name: 'Serwa Darko',     roll: '004', gender: 'Female' },
    { id: 5, name: 'Kojo Acheampong', roll: '005', gender: 'Male'   },
    { id: 6, name: 'Adwoa Osei',      roll: '006', gender: 'Female' },
    { id: 7, name: 'Yaw Tawiah',      roll: '007', gender: 'Male'   },
  ],
  'Primary 6A': [
    { id: 1, name: 'Kwabena Frimpong',roll: '001', gender: 'Male'   },
    { id: 2, name: 'Akua Amponsah',   roll: '002', gender: 'Female' },
    { id: 3, name: 'Yaw Oppong',      roll: '003', gender: 'Male'   },
    { id: 4, name: 'Afia Owusu',      roll: '004', gender: 'Female' },
    { id: 5, name: 'Kofi Asare',      roll: '005', gender: 'Male'   },
    { id: 6, name: 'Efua Mensah',     roll: '006', gender: 'Female' },
  ],
  'JHS 1': [
    { id: 1, name: 'Maame Serwaa',    roll: '001', gender: 'Female' },
    { id: 2, name: 'Kweku Antwi',     roll: '002', gender: 'Male'   },
    { id: 3, name: 'Abena Amoah',     roll: '003', gender: 'Female' },
    { id: 4, name: 'Kofi Ntiamoah',   roll: '004', gender: 'Male'   },
    { id: 5, name: 'Akosua Bonsu',    roll: '005', gender: 'Female' },
    { id: 6, name: 'Yaw Domfeh',      roll: '006', gender: 'Male'   },
    { id: 7, name: 'Ama Gyamfi',      roll: '007', gender: 'Female' },
    { id: 8, name: 'Kwame Agyei',     roll: '008', gender: 'Male'   },
  ],
  'JHS 2': [
    { id: 1, name: 'Kwame Dankwah',   roll: '001', gender: 'Male'   },
    { id: 2, name: 'Adwoa Mensah',    roll: '002', gender: 'Female' },
    { id: 3, name: 'Fiifi Asante',    roll: '003', gender: 'Male'   },
    { id: 4, name: 'Esi Boateng',     roll: '004', gender: 'Female' },
    { id: 5, name: 'Nana Osei',       roll: '005', gender: 'Male'   },
    { id: 6, name: 'Abena Asamoah',   roll: '006', gender: 'Female' },
    { id: 7, name: 'Kojo Frimpong',   roll: '007', gender: 'Male'   },
  ],
  'JHS 3': [
    { id: 1, name: 'Akua Darko',      roll: '001', gender: 'Female' },
    { id: 2, name: 'Kwesi Boateng',   roll: '003', gender: 'Male'   },
    { id: 3, name: 'Efua Appiah',     roll: '003', gender: 'Female' },
    { id: 4, name: 'Yaw Asante',      roll: '004', gender: 'Male'   },
    { id: 5, name: 'Ama Nkrumah',     roll: '005', gender: 'Female' },
    { id: 6, name: 'Kofi Acheampong', roll: '006', gender: 'Male'   },
  ],
};

// ── Store: key = `classId::day::week::term` ──────────────────────────────

type AttendanceKey = string;
const makeKey = (classId: string, day: string, week: number, term: number): AttendanceKey =>
  `${classId}::${day}::${week}::${term}`;

// Deterministic mock history for weeks 1 through CURRENT_WEEK-1
const mockStatus = (studentId: number, week: number, dayIdx: number): AttendanceStatus => {
  const h = (studentId * 17 + week * 31 + dayIdx * 7) % 20;
  if (h < 14) return 'present';   // 70%
  if (h < 18) return 'absent';    // 20%
  return 'late';                   // 10%
};

let _store: Record<AttendanceKey, Record<number, AttendanceStatus>> = {};

// Pre-populate historical data for all classes, all days, weeks 1..(CURRENT_WEEK-1), term 2
const ALL_CLASSES = Object.keys(CLASS_STUDENTS);
for (const cls of ALL_CLASSES) {
  const studs = CLASS_STUDENTS[cls];
  for (let w = 1; w < CURRENT_WEEK; w++) {
    for (let di = 0; di < DAYS.length; di++) {
      const key = makeKey(cls, DAYS[di], w, CURRENT_TERM);
      _store[key] = Object.fromEntries(studs.map(s => [s.id, mockStatus(s.id, w, di)]));
    }
  }
}

// ── Public API ───────────────────────────────────────────────────────────

export const getStudents = (classId: string): Student[] =>
  CLASS_STUDENTS[classId] ?? [];

export const getAttendance = (
  classId: string, day: string, week: number, term: number
): Record<number, AttendanceStatus> => {
  const key = makeKey(classId, day, week, term);
  if (_store[key]) return { ..._store[key] };
  // Return null for all students (unsaved)
  return Object.fromEntries(getStudents(classId).map(s => [s.id, null]));
};

export const saveAttendance = (
  classId: string, day: string, week: number, term: number,
  records: Record<number, AttendanceStatus>
): void => {
  _store[makeKey(classId, day, week, term)] = { ...records };
};

// ── Term summary ─────────────────────────────────────────────────────────

export type StudentSummary = {
  student: Student;
  present: number;
  absent: number;
  late: number;
  total: number;   // sessions recorded
  pct: number;     // attendance %
};

export type GenderSummary = {
  gender: 'Male' | 'Female';
  present: number;
  absent: number;
  late: number;
  total: number;
  pct: number;
};

export const getTermSummary = (classId: string, term: number): {
  students: StudentSummary[];
  male: GenderSummary;
  female: GenderSummary;
  totalSessions: number;
} => {
  const studs = getStudents(classId);
  const acc: Record<number, { present: number; absent: number; late: number; total: number }> = {};
  for (const s of studs) acc[s.id] = { present: 0, absent: 0, late: 0, total: 0 };

  // Aggregate all saved records for this class + term
  for (const [key, records] of Object.entries(_store)) {
    const [storedClass, , , storedTerm] = key.split('::');
    if (storedClass !== classId || parseInt(storedTerm) !== term) continue;
    for (const s of studs) {
      const st = records[s.id];
      if (!st) continue;
      acc[s.id].total++;
      if (st === 'present') acc[s.id].present++;
      else if (st === 'absent') acc[s.id].absent++;
      else if (st === 'late') acc[s.id].late++;
    }
  }

  const students: StudentSummary[] = studs.map(s => ({
    student: s,
    ...acc[s.id],
    pct: acc[s.id].total > 0
      ? Math.round(((acc[s.id].present + acc[s.id].late) / acc[s.id].total) * 100)
      : 0,
  }));

  const makGender = (g: 'Male' | 'Female'): GenderSummary => {
    const sub = students.filter(ss => ss.student.gender === g);
    const p = sub.reduce((n, ss) => n + ss.present, 0);
    const a = sub.reduce((n, ss) => n + ss.absent,  0);
    const l = sub.reduce((n, ss) => n + ss.late,    0);
    const t = p + a + l;
    return { gender: g, present: p, absent: a, late: l, total: t, pct: t > 0 ? Math.round(((p + l) / t) * 100) : 0 };
  };

  const totalSessions = students.length > 0 ? students[0].total : 0;

  return { students, male: makGender('Male'), female: makGender('Female'), totalSessions };
};
