// Achievement points shown on the parent Achievements screen

export type AchievementRecord = {
  id: string;
  /** 'DD/MM/YYYY' */
  date: string;
  type: string;
  /** 'Certificate', 'Postcard home' … or '-' when nothing was issued */
  activity: string;
  /** '11y/En1 - Wed:2' or '-' */
  info: string;
  points: number;
  teacher: string;
  comment: string;
};

const EMMA: AchievementRecord[] = [
  { id: 'a1', date: '16/12/2021', type: 'Outstanding Term Effort',  activity: '-',              info: '-',                points: 60, teacher: 'Mrs. Akua Anane',  comment: 'Awarded at the end-of-term assembly for sustained effort across every subject.' },
  { id: 'a2', date: '02/05/2021', type: 'Helping Others',           activity: '-',              info: '-',                points: 10, teacher: 'Mrs. Esi Mensah',  comment: 'Supported a new student settling into the form group.' },
  { id: 'a3', date: '01/04/2021', type: 'Excellent Classwork',      activity: '-',              info: '11y/En1 - Wed:2',  points: 15, teacher: 'Mrs. Adams',       comment: 'Outstanding analytical writing in the poetry unit.' },
  { id: 'a4', date: '17/03/2021', type: 'Performance',              activity: '-',              info: '11y/Mu1 - Tue:4',  points: 10, teacher: 'Mr. Yaw Boateng',  comment: 'Performed a solo piece at the spring concert.' },
  { id: 'a5', date: '17/02/2021', type: 'Exceptional Progress',     activity: '-',              info: '11y/Ma3 - Mon:1',  points: 30, teacher: 'Mr. Smith',        comment: 'Moved up two grade boundaries since the autumn assessment.' },
  { id: 'a6', date: '01/11/2015', type: 'Attendance Award',         activity: '-',              info: '-',                points: 20, teacher: 'Mr. Akwasi Frimpong', comment: '100% attendance for the full autumn term.' },
];

const JAMES: AchievementRecord[] = [
  { id: 'ja1', date: '08/03/2026', type: 'Excellent Classwork',   activity: 'Certificate',    info: '8x/Sc1 - Thu:3', points: 15, teacher: 'Mrs. Kwame',      comment: 'Meticulous write-up of the photosynthesis experiment.' },
  { id: 'ja2', date: '21/02/2026', type: 'Sporting Achievement',  activity: 'Postcard home',  info: '-',              points: 25, teacher: 'Mr. Osei',        comment: 'Represented the school at the district athletics meet.' },
  { id: 'ja3', date: '14/01/2026', type: 'Helping Others',        activity: '-',              info: '8x/En1 - Tue:1', points: 10, teacher: 'Mrs. Adams',      comment: 'Volunteered to lead the group reading task.' },
  { id: 'ja4', date: '09/12/2025', type: 'Attendance Award',      activity: 'Certificate',    info: '-',              points: 20, teacher: 'Mr. Brown',       comment: '100% attendance for the autumn term.' },
];

const BY_CHILD: Record<string, AchievementRecord[]> = { emma: EMMA, james: JAMES };

export const getAchievements = (childId: string): AchievementRecord[] => BY_CHILD[childId] ?? EMMA;

export const totalAchievementPoints = (records: AchievementRecord[]) =>
  records.reduce((sum, r) => sum + r.points, 0);
