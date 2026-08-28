// Store for parent-submitted absence reports

export type AbsenceAttachment = {
  name: string;
  uri: string;
  size?: number;
  mimeType?: string;
};

export type AbsenceStatus = 'Pending' | 'Approved' | 'Declined';

export type AbsenceReport = {
  id: string;
  childId: string;
  childName: string;
  /** 'YYYY-MM-DD' */
  fromDate: string;
  /** 'hh:mm AM' */
  fromTime: string;
  toDate: string;
  toTime: string;
  reason: string;
  attachments: AbsenceAttachment[];
  submittedAt: string;
  status: AbsenceStatus;
};

export type NewAbsenceReport = Omit<AbsenceReport, 'id' | 'submittedAt' | 'status'>;

let _reports: AbsenceReport[] = [];
let _seq = 0;

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getAbsenceReports = (childId?: string): AbsenceReport[] =>
  childId ? _reports.filter(r => r.childId === childId) : _reports;

export const addAbsenceReport = (input: NewAbsenceReport): AbsenceReport => {
  const report: AbsenceReport = {
    ...input,
    id: `abs-${Date.now()}-${_seq++}`,
    submittedAt: new Date().toISOString(),
    status: 'Pending',
  };
  _reports = [report, ..._reports];
  _notify();
  return report;
};

export const subscribeAbsences = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
