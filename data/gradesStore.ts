import { CLASS_STUDENTS } from './attendanceStore';

export const ASSIGNMENT_TYPES = ['Number Work', 'Mid-Term', 'Class Exercise', 'End of Term'] as const;
export type AssignmentType = typeof ASSIGNMENT_TYPES[number];

export const CURRENT_TERM = 2;

export const SUBJECTS_BY_CLASS: Record<string, string[]> = {
  'Primary 4A': ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'],
  'Primary 5A': ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'],
  'Primary 6A': ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'],
  'JHS 1':      ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT', 'French'],
  'JHS 2':      ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT', 'French'],
  'JHS 3':      ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT', 'French'],
};

export type GradeEntry = { score: string; grade: string };

// Key: `classId::studentId::subject::assignmentType::term`
const makeKey = (
  classId: string, studentId: number, subject: string,
  assignment: string, term: number,
): string => `${classId}::${studentId}::${subject}::${assignment}::${term}`;

// ── Grade calculation ────────────────────────────────────────────────────

export const scoreToGrade = (score: number): string => {
  if (score >= 97) return 'A+';
  if (score >= 93) return 'A';
  if (score >= 90) return 'A-';
  if (score >= 87) return 'B+';
  if (score >= 83) return 'B';
  if (score >= 80) return 'B-';
  if (score >= 77) return 'C+';
  if (score >= 73) return 'C';
  if (score >= 70) return 'C-';
  if (score >= 60) return 'D';
  return 'F';
};

// ── Deterministic mock seed ──────────────────────────────────────────────

const mockScore = (studentId: number, subjectIdx: number, assignmentIdx: number): number => {
  const h = (studentId * 19 + subjectIdx * 11 + assignmentIdx * 7) % 40;
  return 60 + h; // 60–99
};

// ── Mutable store ────────────────────────────────────────────────────────

let _store: Record<string, GradeEntry> = {};

// Pre-populate all classes with mock grades for the current term
const ALL_CLASSES = Object.keys(CLASS_STUDENTS);
for (const cls of ALL_CLASSES) {
  const studs = CLASS_STUDENTS[cls];
  const subjects = SUBJECTS_BY_CLASS[cls] ?? [];
  ASSIGNMENT_TYPES.forEach((asgn, ai) => {
    studs.forEach(s => {
      subjects.forEach((subj, si) => {
        const sc = mockScore(s.id, si, ai);
        const key = makeKey(cls, s.id, subj, asgn, CURRENT_TERM);
        _store[key] = { score: String(sc), grade: scoreToGrade(sc) };
      });
    });
  });
}

const _listeners: Array<() => void> = [];

// ── Public API ───────────────────────────────────────────────────────────

export const getGrade = (
  classId: string, studentId: number, subject: string,
  assignment: string, term: number,
): GradeEntry => {
  const key = makeKey(classId, studentId, subject, assignment, term);
  return _store[key] ?? { score: '', grade: '' };
};

export const setGrade = (
  classId: string, studentId: number, subject: string,
  assignment: string, term: number, score: string,
): void => {
  const sc = parseInt(score);
  const grade = !isNaN(sc) && sc >= 0 && sc <= 100 ? scoreToGrade(sc) : '';
  const key = makeKey(classId, studentId, subject, assignment, term);
  _store[key] = { score, grade };
  _listeners.forEach(fn => fn());
};

export const saveGrades = (
  classId: string, studentId: number, assignment: string, term: number,
  entries: Record<string, string>, // subject -> score
): void => {
  for (const [subject, score] of Object.entries(entries)) {
    setGrade(classId, studentId, subject, assignment, term, score);
  }
};

export const subscribe = (fn: () => void) => {
  _listeners.push(fn);
  return () => {
    const i = _listeners.indexOf(fn);
    if (i > -1) _listeners.splice(i, 1);
  };
};

// ── Class-level summary ──────────────────────────────────────────────────

export type StudentSummary = {
  studentId: number;
  name: string;
  roll: string;
  avgScore: number;
  grade: string;
  submittedCount: number;
  totalSubjects: number;
};

export const getClassSummary = (
  classId: string, assignment: string, term: number,
): StudentSummary[] => {
  const studs = CLASS_STUDENTS[classId] ?? [];
  const subjects = SUBJECTS_BY_CLASS[classId] ?? [];
  return studs.map(s => {
    const scores = subjects
      .map(subj => getGrade(classId, s.id, subj, assignment, term))
      .filter(e => e.score !== '');
    const submitted = scores.length;
    const avg = submitted > 0
      ? Math.round(scores.reduce((sum, e) => sum + parseInt(e.score), 0) / submitted)
      : 0;
    return {
      studentId: s.id,
      name: s.name,
      roll: s.roll,
      avgScore: avg,
      grade: avg > 0 ? scoreToGrade(avg) : 'N/A',
      submittedCount: submitted,
      totalSubjects: subjects.length,
    };
  }).sort((a, b) => b.avgScore - a.avgScore);
};

// ── CSV export ───────────────────────────────────────────────────────────

export const buildCSV = (classId: string, assignment: string, term: number): string => {
  const studs = CLASS_STUDENTS[classId] ?? [];
  const subjects = SUBJECTS_BY_CLASS[classId] ?? [];
  const header = ['Student', 'Roll', ...subjects, 'Average', 'Grade'].join(',');
  const rows = studs.map(s => {
    const scores = subjects.map(subj => getGrade(classId, s.id, subj, assignment, term).score || '');
    const filled = scores.filter(sc => sc !== '');
    const avg = filled.length > 0
      ? Math.round(filled.reduce((sum, sc) => sum + parseInt(sc), 0) / filled.length)
      : 0;
    return [s.name, s.roll, ...scores, avg > 0 ? avg : '', avg > 0 ? scoreToGrade(avg) : ''].join(',');
  });
  return [header, ...rows].join('\n');
};
