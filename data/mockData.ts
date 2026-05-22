import { Student, Teacher, Parent, Admin, Assignment, Exam, Attendance, LessonNote, Schedule, Fee, Notification } from '../types';

export const mockStudents: Student[] = [
  {
    id: '1',
    email: 'john.doe@student.school.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'student',
    studentId: 'STU001',
    class: 'Form 3',
    section: 'A',
    rollNumber: '001',
    parentId: 'parent1',
    dateOfBirth: '2008-05-15',
    address: '123 Main St, City',
    phone: '+1234567890',
    schoolDomain: 'greenwood.edu',
    profileImage: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400'
  },
  {
    id: '2',
    email: 'jane.smith@student.school.com',
    firstName: 'Jane',
    lastName: 'Smith',
    role: 'student',
    studentId: 'STU002',
    class: 'Form 3',
    section: 'A',
    rollNumber: '002',
    parentId: 'parent2',
    dateOfBirth: '2008-08-22',
    address: '456 Oak Ave, City',
    phone: '+1234567891',
    schoolDomain: 'greenwood.edu',
    profileImage: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400'
  }
];

export const mockTeachers: Teacher[] = [
  {
    id: 'teacher1',
    email: 'sarah.johnson@teacher.school.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    role: 'teacher',
    teacherId: 'TCH001',
    subjects: ['Mathematics', 'Physics'],
    classes: ['Form 3', 'SHS 1'],
    department: 'Science',
    qualification: 'M.Sc. Mathematics',
    experience: 8,
    schoolDomain: 'greenwood.edu',
    profileImage: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=400'
  }
];

export const mockParents: Parent[] = [
  {
    id: 'parent1',
    email: 'robert.doe@parent.school.com',
    firstName: 'Robert',
    lastName: 'Doe',
    role: 'parent',
    children: ['1'],
    phone: '+1234567892',
    occupation: 'Engineer',
    address: '123 Main St, City',
    schoolDomain: 'greenwood.edu'
  }
];

export const mockAssignments: Assignment[] = [
  {
    id: 'assign1',
    title: 'Quadratic Equations Practice',
    description: 'Solve the given quadratic equations using different methods',
    subject: 'Mathematics',
    class: 'Form 3',
    teacherId: 'teacher1',
    dueDate: '2024-02-15',
    totalMarks: 50,
    submissions: []
  }
];

export const mockExams: Exam[] = [
  {
    id: 'exam1',
    title: 'Mid-term Mathematics',
    subject: 'Mathematics',
    class: 'Form 3',
    date: '2024-02-20',
    duration: 120,
    totalMarks: 100,
    questions: [
      {
        id: 'q1',
        question: 'What is the value of x in the equation 2x + 5 = 15?',
        type: 'multiple-choice',
        options: ['5', '10', '15', '20'],
        correctAnswer: '5',
        marks: 5
      }
    ],
    results: []
  }
];

export const mockAttendance: Attendance[] = [
  {
    id: 'att1',
    studentId: '1',
    date: '2024-01-15',
    status: 'present',
    subject: 'Mathematics'
  },
  {
    id: 'att2',
    studentId: '1',
    date: '2024-01-16',
    status: 'absent',
    subject: 'Physics',
    remarks: 'Sick leave'
  }
];

export const mockLessonNotes: LessonNote[] = [
  {
    id: 'lesson1',
    teacherId: 'teacher1',
    subject: 'Mathematics',
    class: 'Form 3',
    topic: 'Quadratic Equations',
    objectives: ['Understand quadratic equations', 'Solve using factorization'],
    content: 'Introduction to quadratic equations and their properties...',
    activities: ['Group discussion', 'Practice problems'],
    assessment: 'Quiz on quadratic equations',
    date: '2024-01-15',
    status: 'approved'
  }
];

export const mockSchedule: Schedule[] = [
  {
    id: 'sched1',
    class: 'Form 3',
    subject: 'Mathematics',
    teacherId: 'teacher1',
    day: 'Monday',
    startTime: '09:00',
    endTime: '10:00',
    room: 'Room 101'
  }
];

export const mockFees: Fee[] = [
  {
    id: 'fee1',
    studentId: '1',
    type: 'Tuition Fee',
    amount: 5000,
    dueDate: '2024-02-01',
    status: 'pending'
  }
];

export const mockNotifications: Notification[] = [
  {
    id: 'notif1',
    title: 'Assignment Due',
    message: 'Your Mathematics assignment is due tomorrow',
    type: 'warning',
    recipientId: '1',
    createdAt: '2024-01-14T10:00:00Z',
    read: false
  }
];