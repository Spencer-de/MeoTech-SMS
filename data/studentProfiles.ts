import { CLASS_STUDENTS } from './attendanceStore';

export type StudentProfile = {
  id: number;
  name: string;
  roll: string;
  gender: 'Male' | 'Female';
  classId: string;
  dob: string;               // 'DD/MM/YYYY'
  age: number;
  avatar: string;            // remote portrait URL
  guardianName: string;
  guardianPhone: string;
  guardianRelation: string;  // 'Father' | 'Mother' | 'Uncle' | etc.
  address: string;
  bloodGroup: string;
  religion: string;
  nhisNumber: string;
  admissionYear: string;
};

// Deterministic helper so data is consistent
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const RELIGIONS    = ['Christian', 'Muslim', 'Traditional'];
const RELATIONS    = ['Father', 'Mother', 'Uncle', 'Aunt', 'Guardian'];

const addr = (n: number) => {
  const streets = ['Accra Road', 'Kumasi Highway', 'Tema Motorway', 'Cape Coast Road', 'Takoradi Ave'];
  const towns   = ['Accra', 'Kumasi', 'Tamale', 'Cape Coast', 'Takoradi', 'Sunyani', 'Ho', 'Koforidua'];
  return `No. ${(n * 7) % 99 + 1} ${streets[n % streets.length]}, ${towns[n % towns.length]}`;
};

const guardianNames: Record<string, [string, string]> = {
  'Male':   ['Kofi Asante', 'Kwame Mensah', 'Yaw Boateng', 'Kweku Darko', 'Fiifi Adjei'],
  'Female': ['Ama Owusu',   'Adwoa Agyemang', 'Efua Tetteh', 'Akua Nkrumah', 'Abena Amoah'],
};

const makePhone = (seed: number) =>
  `0${[24, 26, 27, 54, 55, 59][seed % 6]}${String((seed * 397 + 1234567) % 10000000).padStart(7, '0')}`;

const makeDob = (seed: number, grade: string): string => {
  const baseYear = grade.startsWith('JHS') ? 2009 : grade.startsWith('Primary 6') ? 2012 : grade.startsWith('Primary 5') ? 2013 : 2014;
  const day   = (seed * 7 % 28) + 1;
  const month = (seed * 3 % 12) + 1;
  const year  = baseYear + (seed % 2);
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
};

const makeAge = (dob: string): number => {
  const [d, m, y] = dob.split('/').map(Number);
  const now = new Date(2026, 3, 20); // Apr 20 2026
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
  return age;
};

// Build profiles from CLASS_STUDENTS
const _profiles: Record<string, StudentProfile[]> = {};

for (const [classId, students] of Object.entries(CLASS_STUDENTS)) {
  _profiles[classId] = students.map((s, idx) => {
    const seed = s.id * 13 + idx * 7 + classId.charCodeAt(0);
    const guardianGender = s.gender === 'Male' ? 'Male' : 'Female';
    const gNames = guardianNames[guardianGender];
    const dob  = makeDob(seed, classId);
    return {
      id:               s.id,
      name:             s.name,
      roll:             s.roll,
      gender:           s.gender,
      classId,
      dob,
      age:              makeAge(dob),
      avatar:           `https://i.pravatar.cc/300?img=${(Math.abs(seed) % 70) + 1}`,
      guardianName:     gNames[seed % gNames.length],
      guardianPhone:    makePhone(seed),
      guardianRelation: RELATIONS[seed % RELATIONS.length],
      address:          addr(seed),
      bloodGroup:       BLOOD_GROUPS[seed % BLOOD_GROUPS.length],
      religion:         RELIGIONS[seed % RELIGIONS.length],
      nhisNumber:       `GH-${String((seed * 8971 + 10000) % 90000 + 10000)}`,
      admissionYear:    String(2020 + (seed % 5)),
    };
  });
}

export const getProfilesByClass = (classId: string): StudentProfile[] =>
  _profiles[classId] ?? [];

export const getAllProfiles = (): StudentProfile[] =>
  Object.values(_profiles).flat();

export const getProfile = (classId: string, studentId: number): StudentProfile | undefined =>
  _profiles[classId]?.find(p => p.id === studentId);

export const CLASS_LIST = Object.keys(CLASS_STUDENTS);
