// Read-only pupil record shown on the parent "My account" screen

export type AccountInfo = {
  address: string;
  postcode: string;
  gender: string;
  year: string;
  formGroup: string;
  formTutor: string;
  dateOfBirth: string;
  phoneNumber: string;
  email: string;
  community: string;
  admissionDate: string;
  ethnicity: string;
  nationalIdentity: string;
  languages: string[];
  admissionNumber: string;
  uln: string;
};

const BY_CHILD: Record<string, AccountInfo> = {
  emma: {
    address: '59 High Street, Bedford, MK40 1RZ, United Kingdom',
    postcode: 'MK40 1RZ',
    gender: 'Female',
    year: 'Year 11',
    formGroup: 'G',
    formTutor: 'Mr Martin Unwin',
    dateOfBirth: '17/04/2009',
    phoneNumber: '01632 111455',
    email: 'emma.doe@example.com',
    community: 'Curie',
    admissionDate: '01/09/2020',
    ethnicity: 'White European',
    nationalIdentity: 'British',
    languages: ['English', 'French'],
    admissionNumber: '003599',
    uln: '5142370030',
  },
  james: {
    address: '59 High Street, Bedford, MK40 1RZ, United Kingdom',
    postcode: 'MK40 1RZ',
    gender: 'Male',
    year: 'Year 9',
    formGroup: 'B',
    formTutor: 'Mrs Helen Carter',
    dateOfBirth: '02/11/2011',
    phoneNumber: '01632 111455',
    email: 'james.doe@example.com',
    community: 'Newton',
    admissionDate: '01/09/2022',
    ethnicity: 'White European',
    nationalIdentity: 'British',
    languages: ['English', 'Turkish'],
    admissionNumber: '004182',
    uln: '5142371144',
  },
};

export const getAccountInfo = (childId: string): AccountInfo => BY_CHILD[childId] ?? BY_CHILD.emma;
