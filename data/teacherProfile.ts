export type TeacherProfile = {
  name: string;
  email: string;
  phone: string;
  role: string;
  employeeId: string;
  department: string;
  address: string;
  joinDate: string;
  dateOfBirth: string;
  qualification: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  avatar: string;
};

let _profile: TeacherProfile = {
  name: 'Ms. Sarah Johnson',
  email: 'sarah.johnson@school.com',
  phone: '+233 24 567 8901',
  role: 'Teacher',
  employeeId: 'TCH042',
  department: 'Mathematics',
  address: 'Accra, Greater Accra Region',
  joinDate: 'August 15, 2018',
  dateOfBirth: 'March 12, 1989',
  qualification: 'B.Ed Mathematics, M.Ed Curriculum',
  emergencyContactName: 'David Johnson',
  emergencyContactPhone: '+233 20 555 0101',
  avatar: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=300',
};

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getProfile = (): TeacherProfile => _profile;

export const updateProfile = (changes: Partial<TeacherProfile>) => {
  _profile = { ..._profile, ...changes };
  _notify();
};

export const subscribe = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
