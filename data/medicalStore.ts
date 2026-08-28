// Medical record shown on the parent "My medical info" screen

export type MedicalAttachment = { id: string; name: string };

export type MedicalCondition = {
  id: string;
  /** Only the first entry of a condition carries a description */
  description?: string;
  summary: string;
  attachments: MedicalAttachment[];
};

export type MedicalNote = {
  id: string;
  summary: string;
  /** 'YYYY-MM-DD' */
  lastUpdate: string;
  attachments: MedicalAttachment[];
};

export type MedicalPractice = {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
};

export type MedicalEvent = {
  id: string;
  type: string;
  /** 'YYYY-MM-DD' */
  date: string;
  description: string;
};

export type MedicalRecord = {
  emergencyConsent: boolean;
  dietaryNeeds: string;
  conditions: MedicalCondition[];
  notes: MedicalNote[];
  practices: MedicalPractice[];
  events: MedicalEvent[];
};

const EMMA: MedicalRecord = {
  emergencyConsent: true,
  dietaryNeeds: 'No nuts of any type/quantity',
  conditions: [
    {
      id: 'mc1',
      description: 'Anaphylaxis',
      summary: 'list of allergies',
      attachments: [
        { id: 'mca1', name: 'Allergy list.pdf' },
        { id: 'mca2', name: 'Allergy list (extended).pdf' },
      ],
    },
    {
      id: 'mc2',
      summary: 'Epi-Pen Carrier',
      attachments: [],
    },
  ],
  notes: [
    {
      id: 'mn1',
      summary: 'Scan of Epi-pen user guide',
      lastUpdate: '2025-09-21',
      attachments: [
        { id: 'mna1', name: 'Epi-pen Guide.pdf' },
        { id: 'mna2', name: 'Epi-pen Guide (color).pdf' },
      ],
    },
    {
      id: 'mn2',
      summary: 'Epi-Pen location',
      lastUpdate: '2025-09-21',
      attachments: [],
    },
  ],
  practices: [
    {
      id: 'mp1',
      name: 'Abbey Surgery',
      phone: '01101 961991',
      email: '',
      address: 'Medical Practice, Treadington Lane, West Park, Barset, Eastshire, United Kingdom',
    },
  ],
  events: [
    { id: 'me1', type: 'Hospital Appointment', date: '2025-10-01', description: 'Appointment with Dental Surgeon' },
    { id: 'me2', type: 'Illness',              date: '2025-11-19', description: 'General Illness' },
    { id: 'me3', type: 'Vaccination',          date: '2026-02-04', description: 'Routine booster given in school' },
  ],
};

const JAMES: MedicalRecord = {
  emergencyConsent: true,
  dietaryNeeds: 'Vegetarian — no fish or gelatine',
  conditions: [
    {
      id: 'jmc1',
      description: 'Asthma',
      summary: 'Blue inhaler kept in the school office',
      attachments: [{ id: 'jmca1', name: 'Asthma care plan.pdf' }],
    },
  ],
  notes: [
    {
      id: 'jmn1',
      summary: 'Inhaler technique reminder',
      lastUpdate: '2026-01-12',
      attachments: [],
    },
  ],
  practices: [
    {
      id: 'jmp1',
      name: 'Abbey Surgery',
      phone: '01101 961991',
      email: 'reception@abbeysurgery.example',
      address: 'Medical Practice, Treadington Lane, West Park, Barset, Eastshire, United Kingdom',
    },
  ],
  events: [
    { id: 'jme1', type: 'Illness', date: '2026-01-09', description: 'Chest infection — three days off school' },
  ],
};

const BY_CHILD: Record<string, MedicalRecord> = { emma: EMMA, james: JAMES };

export const getMedicalRecord = (childId: string): MedicalRecord => BY_CHILD[childId] ?? EMMA;
