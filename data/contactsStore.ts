// Emergency / guardian contacts the school holds for each child

export type SchoolContact = {
  id: string;
  /** 'Father', 'Mother', 'Grandparent', 'Emergency Contact' … */
  relationship: string;
  name: string;
  parentalResponsibility: boolean;
  address: string;
  phoneNumber: string;
  email: string;
  priority: number;
};

const EMMA: SchoolContact[] = [
  {
    id: 'c1',
    relationship: 'Father',
    name: 'Mr David Abbey',
    parentalResponsibility: true,
    address: '156 High Street Stony Stratford Milton Keynes MK11 1AW United Kingdom',
    phoneNumber: '07911 212212',
    email: 'daddy@abbey.com',
    priority: 1,
  },
  {
    id: 'c2',
    relationship: 'Mother',
    name: 'Mrs Sarah Abbey',
    parentalResponsibility: true,
    address: '156 High Street Stony Stratford Milton Keynes MK11 1AW United Kingdom',
    phoneNumber: '07911 313313',
    email: 'sarah@abbey.com',
    priority: 2,
  },
  {
    id: 'c3',
    relationship: 'Grandparent',
    name: 'Mrs Joan Abbey',
    parentalResponsibility: false,
    address: '4 Willow Close Bedford MK40 3TY United Kingdom',
    phoneNumber: '01234 556677',
    email: 'joan.abbey@example.com',
    priority: 3,
  },
];

const JAMES: SchoolContact[] = [
  {
    id: 'jc1',
    relationship: 'Father',
    name: 'Mr David Abbey',
    parentalResponsibility: true,
    address: '156 High Street Stony Stratford Milton Keynes MK11 1AW United Kingdom',
    phoneNumber: '07911 212212',
    email: 'daddy@abbey.com',
    priority: 1,
  },
  {
    id: 'jc2',
    relationship: 'Mother',
    name: 'Mrs Sarah Abbey',
    parentalResponsibility: true,
    address: '156 High Street Stony Stratford Milton Keynes MK11 1AW United Kingdom',
    phoneNumber: '07911 313313',
    email: 'sarah@abbey.com',
    priority: 2,
  },
  {
    id: 'jc3',
    relationship: 'Emergency Contact',
    name: 'Mr Peter Nolan',
    parentalResponsibility: false,
    address: '12 Oakfield Road Bedford MK41 9PL United Kingdom',
    phoneNumber: '07700 884411',
    email: 'p.nolan@example.com',
    priority: 3,
  },
];

const BY_CHILD: Record<string, SchoolContact[]> = { emma: EMMA, james: JAMES };

/** Highest priority (1) first */
export const getContacts = (childId: string): SchoolContact[] =>
  [...(BY_CHILD[childId] ?? EMMA)].sort((a, b) => a.priority - b.priority);
