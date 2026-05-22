import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Bell, BookOpen, Calendar,
  AlertCircle, CheckCircle2, Info, Megaphone,
} from 'lucide-react-native';

const FILTERS = ['All', 'Unread', 'Teachers', 'Admin'];

type Notification = {
  id: number;
  title: string;
  body: string;
  sender: string;
  senderRole: 'teacher' | 'admin';
  subject?: string;
  time: string;
  date: string;
  read: boolean;
  type: 'assignment' | 'grade' | 'schedule' | 'announcement' | 'alert' | 'info';
};

const notifications: Notification[] = [
  {
    id: 1,
    title: 'New Assignment Posted',
    body: 'A new assignment "Integration Techniques – Problem Set 5" has been posted. Due date is April 28, 2025.',
    sender: 'Mr. Smith',
    senderRole: 'teacher',
    subject: 'Mathematics',
    time: '9:15 AM',
    date: 'Today',
    read: false,
    type: 'assignment',
  },
  {
    id: 2,
    title: 'Grade Released: Wave Motion Lab',
    body: 'Your grade for Wave Motion Lab Report has been released. You scored 38/40 (95%). Great work!',
    sender: 'Ms. Lee',
    senderRole: 'teacher',
    subject: 'Physics',
    time: '8:00 AM',
    date: 'Today',
    read: false,
    type: 'grade',
  },
  {
    id: 3,
    title: 'School Exam Timetable Published',
    body: 'The end-of-term examination timetable has been published. Please check the schedule and prepare accordingly.',
    sender: 'Admin Office',
    senderRole: 'admin',
    time: 'Yesterday',
    date: 'Apr 19',
    read: false,
    type: 'schedule',
  },
  {
    id: 4,
    title: 'Overdue Assignment Reminder',
    body: '"Organic Chemistry Worksheet" is now overdue. Please submit it as soon as possible to avoid a zero grade.',
    sender: 'Dr. Patel',
    senderRole: 'teacher',
    subject: 'Chemistry',
    time: '3:00 PM',
    date: 'Apr 19',
    read: true,
    type: 'alert',
  },
  {
    id: 5,
    title: 'Class Rescheduled',
    body: 'Thursday\'s Biology class (Lab 2, 1:00 PM) has been moved to Friday at 2:00 PM due to a lab maintenance session.',
    sender: 'Ms. Green',
    senderRole: 'teacher',
    subject: 'Biology',
    time: '11:30 AM',
    date: 'Apr 18',
    read: true,
    type: 'schedule',
  },
  {
    id: 6,
    title: 'Term 2 Progress Report',
    body: 'Your Term 2 progress report is now available. Your overall GPA is 3.8 — you are in the top 10% of your class!',
    sender: 'Admin Office',
    senderRole: 'admin',
    time: '10:00 AM',
    date: 'Apr 17',
    read: true,
    type: 'info',
  },
  {
    id: 7,
    title: 'Essay Feedback Available',
    body: 'Feedback for your "Modern Literature Essay" has been posted. Please review the comments and corrections.',
    sender: 'Mrs. Adams',
    senderRole: 'teacher',
    subject: 'English',
    time: '2:45 PM',
    date: 'Apr 16',
    read: true,
    type: 'grade',
  },
  {
    id: 8,
    title: 'School Sports Day – April 30',
    body: 'All students are invited to participate in Sports Day on April 30. Registration closes April 25. Contact your form teacher.',
    sender: 'Admin Office',
    senderRole: 'admin',
    time: '9:00 AM',
    date: 'Apr 15',
    read: true,
    type: 'announcement',
  },
];

const typeConfig: Record<Notification['type'], { icon: typeof Bell; color: string; bg: string }> = {
  assignment:   { icon: BookOpen,      color: '#8B5CF6', bg: '#EDE9FE' },
  grade:        { icon: CheckCircle2,  color: '#10B981', bg: '#D1FAE5' },
  schedule:     { icon: Calendar,      color: '#3B82F6', bg: '#DBEAFE' },
  announcement: { icon: Megaphone,     color: '#F59E0B', bg: '#FEF3C7' },
  alert:        { icon: AlertCircle,   color: '#EF4444', bg: '#FEE2E2' },
  info:         { icon: Info,          color: '#6366F1', bg: '#E0E7FF' },
};

const roleColor: Record<'teacher' | 'admin', string> = {
  teacher: '#8B5CF6',
  admin:   '#EF4444',
};

export default function NotificationsScreen() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [readState, setReadState] = useState<Record<number, boolean>>(
    Object.fromEntries(notifications.map(n => [n.id, n.read]))
  );

  const filtered = notifications.filter(n => {
    if (activeFilter === 'Unread')   return !readState[n.id];
    if (activeFilter === 'Teachers') return n.senderRole === 'teacher';
    if (activeFilter === 'Admin')    return n.senderRole === 'admin';
    return true;
  });

  const unreadCount = notifications.filter(n => !readState[n.id]).length;

  function markRead(id: number) {
    setReadState(prev => ({ ...prev, [id]: true }));
  }

  function markAllRead() {
    const all: Record<number, boolean> = {};
    notifications.forEach(n => { all[n.id] = true; });
    setReadState(all);
  }

  // Group by date label
  const groups: { date: string; items: Notification[] }[] = [];
  filtered.forEach(n => {
    const last = groups[groups.length - 1];
    if (last && last.date === n.date) {
      last.items.push(n);
    } else {
      groups.push({ date: n.date, items: [n] });
    }
  });

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Notifications</Text>
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>{unreadCount} new</Text>
              </View>
            )}
          </View>
          {unreadCount > 0 ? (
            <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: wp('20%') }} />
          )}
        </View>
      </LinearGradient>

      {/* ── Filter Chips ── */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => {
          const count = f === 'All'      ? notifications.length
                      : f === 'Unread'   ? notifications.filter(n => !readState[n.id]).length
                      : f === 'Teachers' ? notifications.filter(n => n.senderRole === 'teacher').length
                      : notifications.filter(n => n.senderRole === 'admin').length;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.chip, activeFilter === f && styles.chipActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>{f}</Text>
              <View style={[styles.chipBadge, activeFilter === f && styles.chipBadgeActive]}>
                <Text style={[styles.chipBadgeText, activeFilter === f && styles.chipBadgeTextActive]}>{count}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Notification List ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Bell size={wp('16%')} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyText}>No notifications in this category.</Text>
          </View>
        ) : (
          groups.map(group => (
            <View key={group.date}>
              {/* Date separator */}
              <View style={styles.dateSep}>
                <View style={styles.dateLine} />
                <Text style={styles.dateLabel}>{group.date}</Text>
                <View style={styles.dateLine} />
              </View>

              {group.items.map(n => {
                const cfg = typeConfig[n.type];
                const IconComp = cfg.icon;
                const isUnread = !readState[n.id];
                return (
                  <TouchableOpacity
                    key={n.id}
                    activeOpacity={0.85}
                    onPress={() => {
                      markRead(n.id);
                      router.push({
                        pathname: '/(student)/notification-detail',
                        params: {
                          id:         String(n.id),
                          title:      n.title,
                          body:       n.body,
                          sender:     n.sender,
                          senderRole: n.senderRole,
                          subject:    n.subject ?? '',
                          time:       n.time,
                          date:       n.date,
                          type:       n.type,
                        },
                      });
                    }}
                  >
                    <View style={[styles.card, isUnread && styles.cardUnread]}>
                      {isUnread && <View style={styles.unreadDot} />}

                      {/* Icon */}
                      <View style={[styles.iconWrap, { backgroundColor: cfg.bg }]}>
                        <IconComp size={wp('5.5%')} color={cfg.color} />
                      </View>

                      {/* Content */}
                      <View style={styles.cardBody}>
                        <View style={styles.cardTop}>
                          <Text style={[styles.cardTitle, isUnread && styles.cardTitleUnread]} numberOfLines={1}>
                            {n.title}
                          </Text>
                          <Text style={styles.cardTime}>{n.time}</Text>
                        </View>

                        <Text style={styles.cardBody2} numberOfLines={2}>{n.body}</Text>

                        {/* Sender tag */}
                        <View style={styles.senderRow}>
                          <View style={[styles.senderTag, { backgroundColor: `${roleColor[n.senderRole]}18` }]}>
                            <Text style={[styles.senderText, { color: roleColor[n.senderRole] }]}>
                              {n.sender}{n.subject ? ` · ${n.subject}` : ''}
                            </Text>
                          </View>
                          {isUnread && (
                            <View style={styles.newPill}>
                              <Text style={styles.newPillText}>NEW</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))
        )}
        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  unreadBadge: {
    backgroundColor: '#EF4444', borderRadius: wp('3%'),
    paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'),
  },
  unreadBadgeText: { fontSize: wp('2.8%'), color: '#FFFFFF', fontWeight: '700' },
  markAllBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.6%'),
    borderRadius: wp('3%'),
  },
  markAllText: { fontSize: wp('3%'), color: '#FFFFFF', fontWeight: '600' },

  filterRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.5%'), gap: wp('2%'),
  },
  chip: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: hp('0.9%'),
    borderRadius: wp('5%'), backgroundColor: '#F9FAFB',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  chipActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
  chipText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF' },
  chipBadge: {
    backgroundColor: '#E5E7EB', borderRadius: wp('3%'),
    paddingHorizontal: wp('1.5%'), minWidth: wp('5%'), alignItems: 'center',
    marginLeft: wp('1.5%'),
  },
  chipBadgeActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  chipBadgeText: { fontSize: wp('3%'), color: '#6B7280', fontWeight: '700' },
  chipBadgeTextActive: { color: '#FFFFFF' },

  list: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%') },

  dateSep: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginVertical: hp('1.5%') },
  dateLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dateLabel: { fontSize: wp('3%'), color: '#9CA3AF', fontWeight: '600' },

  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: hp('1.8%'), marginBottom: hp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
    position: 'relative',
  },
  cardUnread: { backgroundColor: '#FAF5FF', borderWidth: 1, borderColor: '#DDD6FE' },
  unreadDot: {
    position: 'absolute', top: hp('1.8%'), left: wp('1.5%'),
    width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'),
    backgroundColor: '#8B5CF6',
  },

  iconWrap: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3.5%'),
    justifyContent: 'center', alignItems: 'center',
    marginRight: wp('3%'), flexShrink: 0,
  },

  cardBody: { flex: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: hp('0.4%') },
  cardTitle: { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#374151', marginRight: wp('2%') },
  cardTitleUnread: { fontWeight: '700', color: '#111827' },
  cardTime: { fontSize: wp('3%'), color: '#9CA3AF', flexShrink: 0 },
  cardBody2: { fontSize: wp('3.3%'), color: '#6B7280', lineHeight: wp('5%'), marginBottom: hp('0.8%') },

  senderRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  senderTag: {
    paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%'),
  },
  senderText: { fontSize: wp('3%'), fontWeight: '600' },
  newPill: {
    backgroundColor: '#8B5CF6', borderRadius: wp('2%'),
    paddingHorizontal: wp('1.8%'), paddingVertical: hp('0.1%'),
  },
  newPillText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  empty: { alignItems: 'center', paddingTop: hp('14%'), gap: hp('1.5%') },
  emptyTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#6B7280' },
  emptyText: { fontSize: wp('3.5%'), color: '#9CA3AF' },
});
