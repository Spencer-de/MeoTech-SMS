export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export const FEEDING_DAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const DAILY_FEE = 30; // GH₵

let _paid: Record<DayKey, boolean> = {
  Mon: true, Tue: true, Wed: true, Thu: true, Fri: false,
};

export type Receipt = {
  id: number;
  day: DayKey;
  amount: number;
  method: string;
  reference: string;
  date: string;
};

let _receipts: Receipt[] = [];
let _seq = 1000;

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

export const getPaidDays = (): Record<DayKey, boolean> => _paid;
export const isDayPaid = (day: DayKey): boolean => _paid[day];

export const markDayPaid = (day: DayKey, method: string): Receipt => {
  _paid = { ..._paid, [day]: true };
  const receipt: Receipt = {
    id: _seq++,
    day,
    amount: DAILY_FEE,
    method,
    reference: `FF-${Date.now().toString(36).toUpperCase()}`,
    date: new Date().toISOString(),
  };
  _receipts = [..._receipts, receipt];
  _notify();
  return receipt;
};

export const getReceipts = (): Receipt[] => _receipts;

export const subscribe = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
