// Behaviour data for the parent Behaviour screen (records, lesson A2L, detentions, report cards)

export type BehaviourRecord = {
  id: string;
  /** 'DD/MM/YYYY' */
  date: string;
  type: string;
  /** 'Detention', 'Isolation' … or '-' when no action was taken */
  action: string;
  /** 'Science - 10yz/Sc1 - Mon:4' or '-' */
  info: string;
  points: number;
  teacher: string;
  comment: string;
};

export type LessonSlice = { label: string; percent: number };
export type LessonSubject = { subject: string; slices: LessonSlice[] };

export type Detention = {
  id: string;
  date: string;
  description: string;
  location: string;
  startTime: string;
  endTime: string;
  attended: 'Attended' | 'Not Attended';
};

export type ReportCard = {
  id: string;
  startDate: string;
  endDate: string;
  behaviourType: string;
  comment: string;
  details: string;
};

export type ChildBehaviour = {
  records: BehaviourRecord[];
  lessons: LessonSubject[];
  detentions: Detention[];
  reportCards: ReportCard[];
};

/** Shared A2L legend colours — the same category keeps the same colour on every donut */
export const A2L_COLORS: Record<string, string> = {
  '1 - Present And Outstanding A2L':        '#7C3AED',
  '2 - Present And Good A2L':               '#5B5BE8',
  '3 - Present With Low Level Disruptive A2L': '#0E7490',
  '4 - Present And Disruptive A2L':         '#F59E0B',
  'Did Not Have The Correct Equipment':     '#38BDF8',
  'Absent From Lesson':                     '#EF4444',
};

export const sliceColor = (label: string) => A2L_COLORS[label] ?? '#94A3B8';

const EMMA: ChildBehaviour = {
  records: [
    { id: 'b1', date: '13/03/2024', type: 'Inadequate Work in Class', action: '-',         info: 'Science - 10yz/Sc1 - Mon:4',            points: 5,  teacher: 'Mr. Kweku Asante', comment: 'Produced very little written work during the lesson despite repeated prompts.' },
    { id: 'b2', date: '28/02/2024', type: 'Lunchtime Incident',       action: '-',         info: 'Religious Education - 10X1/Re - Fri:1', points: 3,  teacher: 'Mrs. Esi Mensah',  comment: 'Involved in a dispute in the dining hall queue.' },
    { id: 'b3', date: '28/02/2024', type: 'Missed Detention',         action: 'Detention', info: 'German - 7YEL/Ge - Tue:5',              points: 2,  teacher: 'Ms. Adwoa Nkrumah', comment: 'Did not attend the detention set on 26/02/2024. Re-issued for Thursday.' },
    { id: 'b4', date: '17/02/2024', type: 'Not Equipped for Lesson',  action: '-',         info: '-',                                     points: 3,  teacher: 'Mr. Fiifi Darko',  comment: 'Arrived without a pen, exercise book or planner.' },
    { id: 'b5', date: '14/02/2024', type: 'Illicit Substances',       action: 'Detention', info: '-',                                     points: 10, teacher: 'Mr. Nana Yeboah',  comment: 'Referred to the Discipline Master. Parents contacted the same day.' },
    { id: 'b6', date: '14/02/2024', type: 'Lunchtime Incident',       action: '-',         info: '-',                                     points: 2,  teacher: 'Mrs. Akua Anane',  comment: 'Refused to follow a lunchtime supervisor instruction.' },
    { id: 'b7', date: '14/02/2024', type: 'Fighting',                 action: '-',         info: 'Science - 10yz/Sc1 - Mon:4',            points: 3,  teacher: 'Mr. Kweku Asante', comment: 'Pushing and shoving with another student at the end of the lesson.' },
    { id: 'b8', date: '07/02/2024', type: 'Damage to Property',       action: '-',         info: '-',                                     points: 1,  teacher: 'Mrs. Efua Tetteh', comment: 'Broke a chair leg while leaning back during registration.' },
  ],
  lessons: [
    { subject: 'Art', slices: [
      { label: '1 - Present And Outstanding A2L', percent: 1.9 },
      { label: '3 - Present With Low Level Disruptive A2L', percent: 92.6 },
      { label: 'Did Not Have The Correct Equipment', percent: 5.6 },
    ]},
    { subject: 'Design & Technology', slices: [
      { label: '2 - Present And Good A2L', percent: 88 },
      { label: '3 - Present With Low Level Disruptive A2L', percent: 8 },
      { label: 'Did Not Have The Correct Equipment', percent: 4 },
    ]},
    { subject: 'English', slices: [
      { label: '2 - Present And Good A2L', percent: 86 },
      { label: '1 - Present And Outstanding A2L', percent: 14 },
    ]},
    { subject: 'German', slices: [
      { label: '2 - Present And Good A2L', percent: 72 },
      { label: '3 - Present With Low Level Disruptive A2L', percent: 18 },
      { label: 'Absent From Lesson', percent: 10 },
    ]},
    { subject: 'Mathematics', slices: [
      { label: '1 - Present And Outstanding A2L', percent: 42 },
      { label: '2 - Present And Good A2L', percent: 55 },
      { label: 'Did Not Have The Correct Equipment', percent: 3 },
    ]},
    { subject: 'Science', slices: [
      { label: '2 - Present And Good A2L', percent: 64 },
      { label: '3 - Present With Low Level Disruptive A2L', percent: 28 },
      { label: '4 - Present And Disruptive A2L', percent: 8 },
    ]},
  ],
  detentions: [
    { id: 'd1', date: '06/03/2024', description: 'Creative Faculty Detention', location: 'Art Room 1',   startTime: '09:46:00', endTime: '16:00:00', attended: 'Not Attended' },
    { id: 'd2', date: '02/03/2024', description: 'SLT Detention',              location: 'Room 12',      startTime: '15:15:00', endTime: '16:15:00', attended: 'Attended'     },
    { id: 'd3', date: '26/02/2024', description: 'Languages Faculty Detention', location: 'Room 7',      startTime: '13:00:00', endTime: '13:30:00', attended: 'Not Attended' },
    { id: 'd4', date: '15/02/2024', description: 'Head of Year Detention',      location: 'Main Hall',    startTime: '15:15:00', endTime: '16:00:00', attended: 'Attended'     },
  ],
  reportCards: [
    { id: 'r1', startDate: '04/03/2024', endDate: '04/03/2024', behaviourType: '', comment: 'Angry, so punched door',                  details: 'Placed on a daily report card for one week. Form tutor to review each morning and sign off at the end of the day.' },
    { id: 'r2', startDate: '27/01/2024', endDate: '27/01/2024', behaviourType: '', comment: 'Persistent disrespect to supply teachers', details: 'Head of Year report card. Restorative conversation held with the supply teacher on 29/01/2024.' },
    { id: 'r3', startDate: '11/12/2023', endDate: '15/12/2023', behaviourType: 'Punctuality', comment: 'Repeated late arrivals to period 1', details: 'Punctuality card issued. Attendance officer monitoring morning registration.' },
  ],
};

const JAMES: ChildBehaviour = {
  records: [
    { id: 'jb1', date: '11/03/2024', type: 'Talking in Class',        action: '-',         info: 'Mathematics - 7B/Ma1 - Wed:2', points: 2, teacher: 'Mr. Kofi Adjei',   comment: 'Chatting through the starter activity after two warnings.' },
    { id: 'jb2', date: '04/03/2024', type: 'Homework Not Submitted',  action: 'Detention', info: 'English - 7B/En1 - Thu:3',     points: 3, teacher: 'Mrs. Esi Mensah',  comment: 'Second missed deadline this half term.' },
    { id: 'jb3', date: '21/02/2024', type: 'Not Equipped for Lesson', action: '-',         info: '-',                            points: 1, teacher: 'Mrs. Efua Tetteh', comment: 'No calculator for the ICT numeracy task.' },
    { id: 'jb4', date: '09/02/2024', type: 'Corridor Behaviour',      action: '-',         info: '-',                            points: 2, teacher: 'Mr. Yaw Sarpong',  comment: 'Running in the science corridor between lessons.' },
  ],
  lessons: [
    { subject: 'English', slices: [
      { label: '2 - Present And Good A2L', percent: 78 },
      { label: '3 - Present With Low Level Disruptive A2L', percent: 16 },
      { label: 'Did Not Have The Correct Equipment', percent: 6 },
    ]},
    { subject: 'ICT', slices: [
      { label: '1 - Present And Outstanding A2L', percent: 61 },
      { label: '2 - Present And Good A2L', percent: 39 },
    ]},
    { subject: 'Mathematics', slices: [
      { label: '2 - Present And Good A2L', percent: 70 },
      { label: '3 - Present With Low Level Disruptive A2L', percent: 24 },
      { label: '4 - Present And Disruptive A2L', percent: 6 },
    ]},
    { subject: 'Science', slices: [
      { label: '2 - Present And Good A2L', percent: 84 },
      { label: 'Absent From Lesson', percent: 16 },
    ]},
  ],
  detentions: [
    { id: 'jd1', date: '05/03/2024', description: 'English Faculty Detention', location: 'Room 21', startTime: '13:05:00', endTime: '13:35:00', attended: 'Attended' },
    { id: 'jd2', date: '12/02/2024', description: 'Form Tutor Detention',      location: 'Room 4',  startTime: '15:15:00', endTime: '15:45:00', attended: 'Attended' },
  ],
  reportCards: [
    { id: 'jr1', startDate: '05/02/2024', endDate: '09/02/2024', behaviourType: 'Focus', comment: 'Struggling to settle in period 1', details: 'Form tutor report card for one week, reviewed each Friday.' },
  ],
};

const BY_CHILD: Record<string, ChildBehaviour> = { emma: EMMA, james: JAMES };

export const getBehaviour = (childId: string): ChildBehaviour => BY_CHILD[childId] ?? EMMA;

export const totalNegativePoints = (records: BehaviourRecord[]) =>
  records.reduce((sum, r) => sum + r.points, 0);

/** 'DD/MM/YYYY' → sortable timestamp */
export const parseDate = (d: string) => {
  const [day, month, year] = d.split('/').map(Number);
  return new Date(year, month - 1, day).getTime();
};
