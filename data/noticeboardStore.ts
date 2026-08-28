// School noticeboard: rotating notices plus downloadable newsletters

export type Notice = {
  id: string;
  title: string;
  body: string;
};

export type Newsletter = {
  id: string;
  name: string;
  /** 'DD/MM/YYYY' */
  date: string;
  summary: string;
};

export const NOTICES: Notice[] = [
  {
    id: 'n1',
    title: 'Film club pick',
    body: 'The entertainment club has the latest pick of the term. Any students wanting to take part should be there on Tuesday lunch.',
  },
  {
    id: 'n2',
    title: 'West side story tickets',
    body: 'Don’t forget to purchase your tickets for the school production of West Side Story from the student office.',
  },
  {
    id: 'n3',
    title: 'Little athletics',
    body: 'The student council is organising a track field event. Anyone (or staff) wanting to take part should come to the gym at lunchtime.',
  },
  {
    id: 'n4',
    title: 'Winter uniform',
    body: 'From the start of next half term all students should be in full winter uniform. Blazers are to be worn between lessons.',
  },
  {
    id: 'n5',
    title: 'Library opening hours',
    body: 'The library is now open until 5pm every weekday for quiet study and homework support.',
  },
];

export const NEWSLETTERS: Newsletter[] = [
  {
    id: 'nl1',
    name: 'School Newsletter May 2026',
    date: '31/05/2026',
    summary: 'Sports day results, the summer concert programme and a reminder about exam study leave.',
  },
  {
    id: 'nl2',
    name: 'School Newsletter June 2026',
    date: '30/06/2026',
    summary: 'End-of-year prize giving, Year 11 leavers assembly and the summer reading challenge.',
  },
  {
    id: 'nl3',
    name: 'School Newsletter July 2026',
    date: '19/07/2026',
    summary: 'Term dates for the new academic year, uniform suppliers and the summer holiday club.',
  },
  {
    id: 'nl4',
    name: 'School Newsletter September 2026',
    date: '25/09/2026',
    summary: 'Welcome back, new staff introductions, clubs timetable and the autumn parents’ evening dates.',
  },
  {
    id: 'nl5',
    name: 'School Newsletter October 2026',
    date: '23/10/2026',
    summary: 'Harvest appeal totals, half-term arrangements and the Year 11 mock exam timetable.',
  },
];
