// Documents the school has shared with the parent

export type SchoolDocument = {
  id: string;
  /** Shown next to the file icon — the extension drives which icon is used */
  fileName: string;
  type: string;
  /** 'DD/MM/YYYY' */
  date: string;
  /** Documents without a body are listed but cannot be downloaded */
  body?: string;
  downloadable: boolean;
};

const EMMA: SchoolDocument[] = [
  {
    id: 'd1',
    fileName: 'School Report Spring - Demo Student',
    type: 'General Document',
    date: '10/07/2024',
    downloadable: false,
  },
  {
    id: 'd2',
    fileName: 'Absent list.doc',
    type: 'Attendance letters',
    date: '12/12/2024',
    downloadable: true,
    body:
      'This letter confirms the sessions recorded as absent for your child during the autumn term. ' +
      'Please contact the attendance office if any of these records are incorrect.',
  },
  {
    id: 'd3',
    fileName: 'Individual Behaviour Report.pdf',
    type: 'Behaviour',
    date: '05/03/2025',
    downloadable: true,
    body:
      'A summary of behaviour points recorded this academic year, including the incident type, ' +
      'the member of staff who logged it and any action taken.',
  },
  {
    id: 'd4',
    fileName: 'Consent form - Science Museum.pdf',
    type: 'Trips & Visits',
    date: '18/04/2025',
    downloadable: true,
    body:
      'Consent form for the Year 11 Science Museum visit. Please read the itinerary, sign and return ' +
      'to the school office before the closing date.',
  },
  {
    id: 'd5',
    fileName: 'Exam timetable.xls',
    type: 'Examinations',
    date: '02/05/2025',
    downloadable: true,
    body:
      'The provisional summer examination timetable, listing each paper with its date, start time, ' +
      'room and seat number.',
  },
];

const JAMES: SchoolDocument[] = [
  {
    id: 'jd1',
    fileName: 'Welcome pack - Year 9',
    type: 'General Document',
    date: '02/09/2024',
    downloadable: false,
  },
  {
    id: 'jd2',
    fileName: 'Autumn Progress Report.pdf',
    type: 'Reports',
    date: '13/12/2024',
    downloadable: true,
    body:
      'Autumn term progress report covering attainment, effort grades and the form tutor’s comments ' +
      'for each subject.',
  },
  {
    id: 'jd3',
    fileName: 'Reading list.doc',
    type: 'General Document',
    date: '20/01/2025',
    downloadable: true,
    body: 'The recommended reading list for Year 9 English, grouped by genre and reading level.',
  },
];

const BY_CHILD: Record<string, SchoolDocument[]> = { emma: EMMA, james: JAMES };

export const getDocuments = (childId: string): SchoolDocument[] => BY_CHILD[childId] ?? EMMA;

export type FileKind = 'pdf' | 'doc' | 'xls' | 'generic';

export const fileKind = (fileName: string): FileKind => {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'doc' || ext === 'docx') return 'doc';
  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'xls';
  return 'generic';
};
