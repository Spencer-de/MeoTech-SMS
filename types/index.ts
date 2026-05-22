export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'student' | 'teacher' | 'parent' | 'admin';
  profileImage?: string;
  schoolDomain: string;
}

export interface Student extends User {
  role: 'student';
  studentId: string;
  class: string;
  section: string;
  rollNumber: string;
  parentId: string;
  dateOfBirth: string;
  address: string;
  phone: string;
}

export interface Teacher extends User {
  role: 'teacher';
  teacherId: string;
  subjects: string[];
  classes: string[];
  department: string;
  qualification: string;
  experience: number;
}

export interface Parent extends User {
  role: 'parent';
  children: string[]; // Student IDs
  phone: string;
  occupation: string;
  address: string;
}

export interface Admin extends User {
  role: 'admin';
  position: 'headteacher' | 'principal' | 'coordinator';
  permissions: string[];
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subject: string;
  class: string;
  teacherId: string;
  dueDate: string;
  totalMarks: number;
  attachments?: string[];
  submissions: AssignmentSubmission[];
}

export interface AssignmentSubmission {
  id: string;
  studentId: string;
  assignmentId: string;
  submittedAt: string;
  attachments: string[];
  marks?: number;
  feedback?: string;
  status: 'submitted' | 'graded' | 'late';
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  class: string;
  date: string;
  duration: number; // in minutes
  totalMarks: number;
  questions: ExamQuestion[];
  results: ExamResult[];
}

export interface ExamQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'short-answer' | 'essay';
  options?: string[];
  correctAnswer?: string;
  marks: number;
}

export interface ExamResult {
  id: string;
  studentId: string;
  examId: string;
  score: number;
  answers: { [questionId: string]: string };
  submittedAt: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  subject?: string;
  remarks?: string;
}

export interface LessonNote {
  id: string;
  teacherId: string;
  subject: string;
  class: string;
  topic: string;
  objectives: string[];
  content: string;
  activities: string[];
  assessment: string;
  date: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  feedback?: string;
}

export interface Schedule {
  id: string;
  class: string;
  subject: string;
  teacherId: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
}

export interface Fee {
  id: string;
  studentId: string;
  type: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'overdue';
  paymentDate?: string;
  paymentMethod?: 'mobile-money' | 'bank-transfer' | 'cash';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  recipientId: string;
  createdAt: string;
  read: boolean;
}