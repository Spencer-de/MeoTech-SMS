export type TeacherCalendarEvent = {
  id: number;
  title: string;
  date: string;        // ISO yyyy-mm-dd
  time: string;        // HH:MM (24h)
  notes: string;
  reminder: boolean;
  notificationId?: string | null;
  color: string;
};

const EVENT_COLORS = ['#38BDF8', '#8B5CF6', '#F59E0B', '#3B82F6', '#EC4899', '#EF4444'];

let _events: TeacherCalendarEvent[] = [];
let _seq = 1;

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getEvents = (): TeacherCalendarEvent[] => _events;

export const getEventsForDate = (iso: string): TeacherCalendarEvent[] =>
  _events.filter(e => e.date === iso).sort((a, b) => a.time.localeCompare(b.time));

export const addEvent = (e: Omit<TeacherCalendarEvent, 'id' | 'color'>): TeacherCalendarEvent => {
  const created: TeacherCalendarEvent = {
    ...e,
    id: _seq++,
    color: EVENT_COLORS[(_events.length) % EVENT_COLORS.length],
  };
  _events = [..._events, created];
  _notify();
  return created;
};

export const removeEvent = (id: number) => {
  _events = _events.filter(e => e.id !== id);
  _notify();
};

export const subscribe = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
