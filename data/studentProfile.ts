export type StudentProfile = {
  name: string;
  email: string;
  phone: string;
  role: string;
  studentId: string;
  class: string;
  rollNumber: string;
  address: string;
  dateOfBirth: string;
  joinDate: string;
  guardianName: string;
  guardianPhone: string;
  avatar: string;
};

let _profile: StudentProfile = {
  name: 'John Doe',
  email: 'john.doe@student.school.com',
  phone: '+233 24 123 4567',
  role: 'Student',
  studentId: 'STU-2025-001',
  class: 'Form 3 · Section A',
  rollNumber: '001',
  address: '123 Main Street, Anytown',
  dateOfBirth: 'May 15, 2008',
  joinDate: 'Sept 2022',
  guardianName: 'Jane Doe',
  guardianPhone: '+233 20 555 0199',
  avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400',
};

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getProfile = (): StudentProfile => _profile;

export const updateProfile = (changes: Partial<StudentProfile>) => {
  _profile = { ..._profile, ...changes };
  _notify();
};

export const subscribe = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
