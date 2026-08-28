// Editable contact details behind the parent "Update Information" screen

export const LOCATIONS = ['Home', 'Work', 'Mobile', 'Other'] as const;
export type LocationKind = (typeof LOCATIONS)[number];

export type EmailEntry   = { id: string; address: string; location: LocationKind };
export type PhoneEntry   = { id: string; number: string;  location: LocationKind };
export type AddressEntry = { id: string; location: string; lines: string[] };

export type ContactRecord = {
  id: string;
  name: string;
  emails: EmailEntry[];
  phones: PhoneEntry[];
  addresses: AddressEntry[];
};

let _seq = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now()}-${_seq++}`;

let _records: ContactRecord[] = [
  {
    id: 'parent',
    name: 'Parent Demo',
    emails: [
      { id: 'em1', address: 'david@example.com', location: 'Home' },
      { id: 'em2', address: 'd.doe@work.co.uk',  location: 'Work' },
    ],
    phones: [
      { id: 'ph1', number: '01000 100100', location: 'Home' },
      { id: 'ph2', number: '07700 900123', location: 'Mobile' },
    ],
    addresses: [
      { id: 'ad1', location: 'Home', lines: ['20 Crawley Road', 'Cranfield', 'Bedford', 'MK43 0AB'] },
    ],
  },
  {
    id: 'emma',
    name: 'Emma Doe',
    emails: [
      { id: 'em3', address: 'emma.doe@student.school.edu', location: 'Home' },
    ],
    phones: [
      { id: 'ph3', number: '07700 900456', location: 'Mobile' },
    ],
    addresses: [
      { id: 'ad2', location: 'Home', lines: ['20 Crawley Road', 'Cranfield', 'Bedford', 'MK43 0AB'] },
    ],
  },
  {
    id: 'james',
    name: 'James Doe',
    emails: [
      { id: 'em4', address: 'james.doe@student.school.edu', location: 'Home' },
    ],
    phones: [],
    addresses: [
      { id: 'ad3', location: 'Home', lines: ['20 Crawley Road', 'Cranfield', 'Bedford', 'MK43 0AB'] },
    ],
  },
];

const _listeners = new Set<() => void>();
const _notify = () => _listeners.forEach(l => l());

const clone = (r: ContactRecord): ContactRecord => ({
  ...r,
  emails: r.emails.map(e => ({ ...e })),
  phones: r.phones.map(p => ({ ...p })),
  addresses: r.addresses.map(a => ({ ...a, lines: [...a.lines] })),
});

export const listContacts = (): ContactRecord[] => _records;

/** Detached copy, safe to edit in component state */
export const getContact = (id: string): ContactRecord =>
  clone(_records.find(r => r.id === id) ?? _records[0]);

export const saveContact = (record: ContactRecord) => {
  _records = _records.map(r => (r.id === record.id ? clone(record) : r));
  _notify();
};

export const subscribeContacts = (listener: () => void): (() => void) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};
