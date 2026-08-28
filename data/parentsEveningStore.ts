// Parents' evening invitations shown to the parent

export type ParentsEvening = {
  id: string;
  childId: string;
  title: string;
  body: string;
  /** 'DD/MM/YYYY' */
  date: string;
  /** 'HH:mm' */
  startAt: string;
  finishAt: string;
};

const ALL: ParentsEvening[] = [
  {
    id: 'pe1',
    childId: 'james',
    title: 'Year 9 Parents Evening',
    body: 'Spring Year 9 Parents Evening, all appointments are for 5 mins. If attending on site rather than remotely via video call please park behind the sports hall.',
    date: '12/02/2027',
    startAt: '17:00',
    finishAt: '19:00',
  },
  {
    id: 'pe2',
    childId: 'emma',
    title: 'Year 11 Parents Evening',
    body: 'Year 11 Parents Evening ahead of the mock examinations. Appointments are 5 minutes each and can be attended on site or by video call.',
    date: '23/10/2026',
    startAt: '16:30',
    finishAt: '19:30',
  },
  {
    id: 'pe3',
    childId: 'emma',
    title: 'Year 11 Options Evening',
    body: 'An evening for parents and students to discuss post-16 options with subject staff and the careers adviser.',
    date: '04/03/2027',
    startAt: '18:00',
    finishAt: '20:00',
  },
];

let _dismissed = new Set<string>();

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getParentsEvenings = (childId: string): ParentsEvening[] =>
  ALL.filter(e => e.childId === childId && !_dismissed.has(e.id));

export const getDismissedCount = (childId: string): number =>
  ALL.filter(e => e.childId === childId && _dismissed.has(e.id)).length;

export const dismissParentsEvening = (id: string) => {
  _dismissed = new Set(_dismissed).add(id);
  _notify();
};

export const restoreParentsEvenings = () => {
  _dismissed = new Set();
  _notify();
};

export const subscribeParentsEvenings = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
