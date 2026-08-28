export type QuestionType = 'multiple-choice' | 'essay';
export type AssessmentType = 'Assignment' | 'Quiz' | 'Class Test' | 'Mid-Term Exam' | 'End-of-Term Exam';
export type AssessmentStatus = 'Draft' | 'Active' | 'Closed';

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options: string[];      // 4 items for MCQ, [] for essay
  correctAnswer: string;  // '0'|'1'|'2'|'3' index for MCQ, '' for essay
  marks: number;
}

export interface Submission {
  studentId: string;
  studentName: string;
  answers: Record<string, string>;
  submittedAt: string;
  score: number;
  total: number;
}

export interface Assessment {
  id: string;
  title: string;
  type: AssessmentType;
  subject: string;
  className: string;
  dueDate: string;
  instructions: string;
  questions: Question[];
  status: AssessmentStatus;
  createdAt: string;
  submissions: Submission[];
}

const genId = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const fmtDate = (d: Date): string => {
  const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${M[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

let _assessments: Assessment[] = [
  {
    id: 'a1',
    title: 'Fractions & Decimals',
    type: 'Assignment',
    subject: 'Mathematics',
    className: 'Form 3A',
    dueDate: 'May 8, 2026',
    instructions: 'Answer all questions. Show your working where required.',
    status: 'Active',
    createdAt: 'May 1, 2026',
    submissions: [],
    questions: [
      { id: 'q1', type: 'multiple-choice', text: 'What is ½ + ¼?', options: ['¼', '½', '¾', '1'], correctAnswer: '2', marks: 2 },
      { id: 'q2', type: 'multiple-choice', text: 'Convert 0.75 to a fraction in its simplest form.', options: ['3/5', '3/4', '7/10', '7/5'], correctAnswer: '1', marks: 2 },
      { id: 'q3', type: 'multiple-choice', text: 'Which of these is the largest?', options: ['0.3', '1/4', '0.29', '3/8'], correctAnswer: '3', marks: 2 },
      { id: 'q4', type: 'essay', text: 'A trader sold ⅔ of his goods on Monday and ¼ of the remainder on Tuesday. What fraction of the goods is left? Show all working.', options: [], correctAnswer: '', marks: 4 },
    ],
  },
  {
    id: 'a2',
    title: 'Mid-Term Mathematics Examination',
    type: 'Mid-Term Exam',
    subject: 'Mathematics',
    className: 'Form 3A',
    dueDate: 'May 12, 2026',
    instructions: 'Answer all questions. No calculators allowed.',
    status: 'Active',
    createdAt: 'Apr 28, 2026',
    submissions: [],
    questions: [
      { id: 'q1', type: 'multiple-choice', text: 'Simplify: 3x + 2y − x + 4y', options: ['2x + 6y', '4x + 6y', '2x + 2y', '4x + 2y'], correctAnswer: '0', marks: 3 },
      { id: 'q2', type: 'multiple-choice', text: 'Find the value of x in: 2x − 5 = 11', options: ['3', '6', '8', '13'], correctAnswer: '2', marks: 3 },
      { id: 'q3', type: 'essay', text: 'A rectangle has length (2x + 3) cm and width (x − 1) cm. If the perimeter is 28 cm, find x and hence the area.', options: [], correctAnswer: '', marks: 8 },
      { id: 'q4', type: 'essay', text: 'Draw the graph of y = 2x − 1 for x from −2 to 3. Use it to solve 2x − 1 = 4.', options: [], correctAnswer: '', marks: 10 },
    ],
  },
  {
    id: 'a3',
    title: 'Number Theory Quiz',
    type: 'Quiz',
    subject: 'Mathematics',
    className: 'JHS 1',
    dueDate: 'May 6, 2026',
    instructions: 'Select the best answer for each question.',
    status: 'Active',
    createdAt: 'May 3, 2026',
    submissions: [],
    questions: [
      { id: 'q1', type: 'multiple-choice', text: 'What is the LCM of 4 and 6?', options: ['8', '12', '16', '24'], correctAnswer: '1', marks: 2 },
      { id: 'q2', type: 'multiple-choice', text: 'Which of the following is a prime number?', options: ['9', '15', '17', '21'], correctAnswer: '2', marks: 2 },
      { id: 'q3', type: 'multiple-choice', text: 'What is the HCF of 18 and 24?', options: ['3', '4', '6', '8'], correctAnswer: '2', marks: 2 },
      { id: 'q4', type: 'multiple-choice', text: 'Express 48 as a product of prime factors.', options: ['2³ × 3', '2 × 3²', '2⁴ × 3', '2² × 3²'], correctAnswer: '2', marks: 3 },
    ],
  },
];

let _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getAssessments = (): Assessment[] => [..._assessments];

export const getAssessmentsForClass = (className: string): Assessment[] =>
  _assessments.filter(a => a.className === className && a.status !== 'Draft');

export const addAssessment = (data: Omit<Assessment, 'id' | 'createdAt' | 'submissions'>): void => {
  _assessments = [{ ...data, id: genId(), createdAt: fmtDate(new Date()), submissions: [] }, ..._assessments];
  _notify();
};

export const updateAssessment = (
  id: string,
  patch: Partial<Omit<Assessment, 'id' | 'createdAt' | 'submissions'>>,
): void => {
  _assessments = _assessments.map(a => (a.id === id ? { ...a, ...patch } : a));
  _notify();
};

export const deleteAssessment = (id: string): void => {
  _assessments = _assessments.filter(a => a.id !== id);
  _notify();
};

export const submitAssessment = (
  assessmentId: string,
  studentId: string,
  studentName: string,
  answers: Record<string, string>,
): { score: number; total: number } => {
  const a = _assessments.find(x => x.id === assessmentId);
  if (!a) return { score: 0, total: 0 };

  let score = 0;
  let total = 0;
  a.questions.forEach(q => {
    total += q.marks;
    if (q.type === 'multiple-choice' && answers[q.id] === q.correctAnswer) score += q.marks;
    if (q.type === 'essay') score += q.marks; // essay: full marks awarded; teacher can revise
  });

  const now = new Date();
  const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const submittedAt = `${M[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()} ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

  _assessments = _assessments.map(x =>
    x.id === assessmentId
      ? { ...x, submissions: [...x.submissions, { studentId, studentName, answers, submittedAt, score, total }] }
      : x,
  );
  _notify();
  return { score, total };
};

export const getSubmission = (assessmentId: string, studentId: string): Submission | undefined =>
  _assessments.find(x => x.id === assessmentId)?.submissions.find(s => s.studentId === studentId);

export const subscribe = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
