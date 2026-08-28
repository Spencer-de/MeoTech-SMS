export type NotifType = 'admin' | 'parent' | 'teacher';

export type NotifReply = { from: string; text: string; time: string };

export type Notification = {
  id: number;
  type: NotifType;
  senderName: string;
  senderRole: string;
  subject: string;
  message: string;
  time: string;
  read: boolean;
  replies: NotifReply[];
  studentName?: string;
};

let notifications: Notification[] = [
  {
    id: 1,
    type: 'admin',
    senderName: 'Mr. Adjei (Headmaster)',
    senderRole: 'Admin',
    subject: 'Mid-Term Exam Schedule Released',
    message: 'Dear staff, the mid-term examination schedule for Term 2 has been finalised and uploaded to the school portal. All teachers are expected to review their assigned invigilation duties. Please confirm attendance by Thursday, April 24.',
    time: '9:10 AM · Today',
    read: false,
    replies: [],
  },
  {
    id: 2,
    type: 'parent',
    senderName: 'Mrs. Mensah',
    senderRole: 'Parent of Kofi Mensah · Primary 4A',
    studentName: 'Kofi Mensah',
    subject: 'Concern about Maths performance',
    message: 'Good morning, Ms. Johnson. I noticed Kofi scored 12/20 on the last class exercise. He has been struggling with fractions at home too. Could we arrange a brief meeting or get some extra practice materials to help him?',
    time: '8:45 AM · Today',
    read: false,
    replies: [],
  },
  {
    id: 3,
    type: 'admin',
    senderName: 'Mr. Adjei (Headmaster)',
    senderRole: 'Admin',
    subject: 'Staff Meeting – Friday 2 PM',
    message: 'A mandatory staff meeting is scheduled for this Friday at 2:00 PM in the Conference Room. Agenda: curriculum review, end-of-term assessment planning, and student welfare updates. Please come prepared with your class performance data.',
    time: 'Yesterday',
    read: true,
    replies: [
      { from: 'You', text: 'Noted, I will be there. Thank you.', time: 'Yesterday' },
    ],
  },
  {
    id: 4,
    type: 'parent',
    senderName: 'Mr. Asante',
    senderRole: 'Parent of Ama Asante · JHS 1',
    studentName: 'Ama Asante',
    subject: 'Ama absent tomorrow',
    message: "Ms. Johnson, please be informed that Ama will be absent tomorrow, Tuesday, due to a medical appointment. She will bring a medical report on Wednesday. Kindly excuse her absence.",
    time: 'Yesterday',
    read: true,
    replies: [
      { from: 'You', text: "Thank you for informing me, Mr. Asante. Ama's absence has been noted. Please ensure she catches up on any missed work.", time: 'Yesterday' },
    ],
  },
  {
    id: 5,
    type: 'admin',
    senderName: 'School Office',
    senderRole: 'Admin',
    subject: 'Lesson Note Submission Reminder',
    message: 'This is a reminder that Week 17 lesson notes are due by end of day Friday. Teachers who have not submitted Week 16 notes are also required to do so immediately. Late submissions attract a caution from the academic director.',
    time: 'Apr 19',
    read: true,
    replies: [],
  },
  {
    id: 6,
    type: 'parent',
    senderName: 'Mrs. Ofori',
    senderRole: 'Parent of Kwame Ofori · Primary 5A',
    studentName: 'Kwame Ofori',
    subject: 'Thank you for extra support',
    message: 'Good day, Ms. Johnson. I just wanted to say thank you for the extra attention you have been giving Kwame in class. His confidence in Maths has improved significantly this term and he now enjoys doing his homework. We really appreciate it!',
    time: 'Apr 18',
    read: true,
    replies: [
      { from: 'You', text: 'Thank you so much, Mrs. Ofori! Kwame is a wonderful student and has been working very hard. Keep encouraging him at home!', time: 'Apr 18' },
    ],
  },
  {
    id: 7,
    type: 'teacher',
    senderName: 'Mr. Darko',
    senderRole: 'English Language Teacher',
    subject: 'Covering my class tomorrow?',
    message: "Hi Ms. Johnson, I have a sudden doctor's appointment tomorrow morning and won't be able to take JHS 2 English at 9:15 AM. Would you be able to cover the class for me? I'll leave reading comprehension notes on my desk. Please let me know.",
    time: '11:30 AM · Today',
    read: false,
    replies: [],
  },
  {
    id: 8,
    type: 'teacher',
    senderName: 'Ms. Boateng',
    senderRole: 'Science Teacher',
    subject: 'Shared lab timetable – Week 17',
    message: 'Hi team, I have updated the science lab timetable for Week 17. Primary 6A is scheduled for Wednesday at 10 AM, JHS 1 on Thursday at 11 AM. Please make sure students come with their practical notebooks. Let me know if there are any clashes.',
    time: '10:05 AM · Today',
    read: false,
    replies: [],
  },
  {
    id: 9,
    type: 'teacher',
    senderName: 'Mr. Darko',
    senderRole: 'English Language Teacher',
    subject: 'Cross-curricular project idea',
    message: "Ms. Johnson, I was thinking we could run a cross-curricular project combining Maths and English for JHS 1 – students write a report interpreting data from their Maths graphs. It would count as both subjects' continuous assessment. Are you interested in collaborating?",
    time: 'Apr 19',
    read: true,
    replies: [
      { from: 'You', text: 'That sounds like a brilliant idea, Mr. Darko! I love the cross-curricular angle. Let us meet during break on Wednesday to plan it out.', time: 'Apr 19' },
    ],
  },
];

export type SentMessage = {
  id: number;
  recipientType: 'admin' | 'parent' | 'teacher';
  recipients: { name: string; email: string }[];
  subject: string;
  message: string;
  time: string;
};

let sentMessages: SentMessage[] = [];
let _sentSeq = 1;

const listeners = new Set<() => void>();

export function getNotifications(): Notification[] {
  return notifications;
}

export function getSentMessages(): SentMessage[] {
  return sentMessages;
}

export function addSentMessage(data: Omit<SentMessage, 'id' | 'time'>): SentMessage {
  const now = new Date();
  const time = `${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · Today`;
  const created: SentMessage = { ...data, id: _sentSeq++, time };
  sentMessages = [created, ...sentMessages];
  listeners.forEach(l => l());
  return created;
}

export function getSentMessageById(id: number): SentMessage | undefined {
  return sentMessages.find(m => m.id === id);
}

export function updateSentMessage(
  id: number,
  patch: Partial<Omit<SentMessage, 'id' | 'time'>>,
): void {
  sentMessages = sentMessages.map(m => (m.id === id ? { ...m, ...patch } : m));
  listeners.forEach(l => l());
}

export function deleteSentMessage(id: number): void {
  sentMessages = sentMessages.filter(m => m.id !== id);
  listeners.forEach(l => l());
}

export function getNotificationById(id: number): Notification | undefined {
  return notifications.find(n => n.id === id);
}

export function markAsRead(id: number): void {
  notifications = notifications.map(n => n.id === id ? { ...n, read: true } : n);
  listeners.forEach(l => l());
}

export function markAllRead(): void {
  notifications = notifications.map(n => ({ ...n, read: true }));
  listeners.forEach(l => l());
}

export function addReply(id: number, text: string): void {
  const reply: NotifReply = { from: 'You', text, time: 'Just now' };
  notifications = notifications.map(n =>
    n.id === id ? { ...n, replies: [...n.replies, reply] } : n,
  );
  listeners.forEach(l => l());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
