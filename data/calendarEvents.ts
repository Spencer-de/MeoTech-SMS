export type CalendarEvent = {
  id: number;
  title: string;
  date: string;        // ISO yyyy-mm-dd
  time: string;        // HH:MM (24h)
  notes: string;
  reminder: boolean;
  notificationId?: string | null;
  color: string;
  /** Set when a parent adds an event for one child; undefined = visible to everyone */
  childId?: string;
};

const EVENT_COLORS = ['#14B8A6', '#8B5CF6', '#F59E0B', '#3B82F6', '#EC4899', '#EF4444'];

let _events: CalendarEvent[] = [];
let _seq = 1;

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getEvents = (): CalendarEvent[] => _events;

export const getEventsForDate = (iso: string): CalendarEvent[] =>
  _events.filter(e => e.date === iso).sort((a, b) => a.time.localeCompare(b.time));

export const addEvent = (e: Omit<CalendarEvent, 'id' | 'color'>): CalendarEvent => {
  const created: CalendarEvent = {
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
