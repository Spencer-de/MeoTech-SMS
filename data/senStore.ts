// Special Educational Needs record shown on the parent SEN screen

export type SenNeed = {
  id: string;
  rank: number;
  /** 'YYYY-MM-DD' */
  startDate: string;
  needType: string;
  description: string;
};

export type SenAttachment = { id: string; name: string };

export type SenDescription = {
  id: string;
  summary: string;
  type: string;
  comments: string;
  attachments: SenAttachment[];
};

export type SenEvent = {
  id: string;
  type: string;
  /** 'YYYY-MM-DD' */
  date: string;
  comments: string;
};

export type SenStrategy = {
  id: string;
  title: string;
  strategy: string;
};

export type SenRecord = {
  status: string;
  needs: SenNeed[];
  descriptions: SenDescription[];
  events: SenEvent[];
  strategies: SenStrategy[];
};

const EMMA: SenRecord = {
  status: 'K - SEN Support',
  needs: [
    {
      id: 'n1', rank: 1, startDate: '2025-09-06',
      needType: 'Specific Learning Difficulty',
      description: '',
    },
    {
      id: 'n2', rank: 2, startDate: '2025-11-07',
      needType: 'Visual Impairment',
      description: 'Needs glasses',
    },
  ],
  descriptions: [
    {
      id: 'fd1',
      summary: 'Test SEN Document',
      type: 'SEN Document',
      comments: '',
      attachments: [
        { id: 'at1', name: 'EduLinkSimsAgentAccessReport.pdf' },
        { id: 'at2', name: 'EduLinkSimsAgentAccessReport explanations.pdf' },
      ],
    },
    {
      id: 'fd2',
      summary: 'Laptop with large display',
      type: 'SEN Full Description',
      comments: '',
      attachments: [],
    },
  ],
  events: [
    { id: 'ev1', type: 'Meeting 1-1',   date: '2025-12-19', comments: 'Had a team meeting today' },
    { id: 'ev2', type: 'Social Worker', date: '2025-12-19', comments: 'meeting with social worker' },
    { id: 'ev3', type: 'Review',        date: '2026-03-14', comments: 'Termly review with the SENCo and parents' },
  ],
  strategies: [
    { id: 'st1', title: 'Strategy 1', strategy: 'Break down tasks, information, instructions into smaller parts' },
    { id: 'st2', title: 'Strategy 2', strategy: 'Repeat instructions' },
    { id: 'st3', title: 'Strategy 3', strategy: 'Give extra time for completing tasks at home and in class' },
  ],
};

const JAMES: SenRecord = {
  status: 'N - No Special Educational Need',
  needs: [],
  descriptions: [],
  events: [],
  strategies: [],
};

const BY_CHILD: Record<string, SenRecord> = { emma: EMMA, james: JAMES };

export const getSenRecord = (childId: string): SenRecord => BY_CHILD[childId] ?? EMMA;
