import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Clock, MapPin, User, BookOpen } from 'lucide-react-native';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const DAY_FULL: Record<string, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday',
};

type ClassEntry = {
  start: string;
  end: string;
  subject: string;
  room: string;
  teacher: string;
  color: string;
  bg: string;
};

const schedule: Record<string, ClassEntry[]> = {
  Mon: [
    { start: '08:00', end: '09:30', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith', color: '#8B5CF6', bg: '#EDE9FE' },
    { start: '10:00', end: '11:30', subject: 'Physics', room: 'Room 203', teacher: 'Ms. Lee', color: '#3B82F6', bg: '#DBEAFE' },
    { start: '13:00', end: '14:30', subject: 'English', room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981', bg: '#D1FAE5' },
  ],
  Tue: [
    { start: '08:00', end: '09:30', subject: 'Chemistry', room: 'Lab 1', teacher: 'Dr. Patel', color: '#EF4444', bg: '#FEE2E2' },
    { start: '10:00', end: '11:30', subject: 'History', room: 'Room 402', teacher: 'Mr. Brown', color: '#F59E0B', bg: '#FEF3C7' },
    { start: '13:00', end: '14:30', subject: 'Biology', room: 'Lab 2', teacher: 'Ms. Green', color: '#6366F1', bg: '#E0E7FF' },
  ],
  Wed: [
    { start: '08:00', end: '09:30', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith', color: '#8B5CF6', bg: '#EDE9FE' },
    { start: '10:00', end: '11:30', subject: 'English', room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981', bg: '#D1FAE5' },
    { start: '13:00', end: '14:30', subject: 'Physics', room: 'Room 203', teacher: 'Ms. Lee', color: '#3B82F6', bg: '#DBEAFE' },
  ],
  Thu: [
    { start: '08:00', end: '09:30', subject: 'Chemistry', room: 'Lab 1', teacher: 'Dr. Patel', color: '#EF4444', bg: '#FEE2E2' },
    { start: '10:00', end: '11:30', subject: 'Biology', room: 'Lab 2', teacher: 'Ms. Green', color: '#6366F1', bg: '#E0E7FF' },
    { start: '13:00', end: '14:30', subject: 'History', room: 'Room 402', teacher: 'Mr. Brown', color: '#F59E0B', bg: '#FEF3C7' },
  ],
  Fri: [
    { start: '08:00', end: '09:30', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith', color: '#8B5CF6', bg: '#EDE9FE' },
    { start: '10:00', end: '11:30', subject: 'English', room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981', bg: '#D1FAE5' },
  ],
};

function getNowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

function timeToMinutes(t: string) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function getStatus(start: string, end: string): 'ongoing' | 'upcoming' | 'done' {
  const now = getNowMinutes();
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  if (now >= s && now <= e) return 'ongoing';
  if (now < s) return 'upcoming';
  return 'done';
}

export default function ScheduleScreen() {
  const todayIndex = new Date().getDay(); // 0=Sun,1=Mon,...
  const defaultDay = todayIndex >= 1 && todayIndex <= 5 ? DAYS[todayIndex - 1] : 'Mon';
  const [activeDay, setActiveDay] = useState(defaultDay);

  const classes = schedule[activeDay] ?? [];

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Gradient Header ── */}
      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <Text style={styles.headerTitle}>My Class Schedule</Text>
        <Text style={styles.headerSub}>Form 3 · Section A</Text>

        {/* Summary pills */}
        <View style={styles.pillRow}>
          <View style={styles.pill}>
            <BookOpen size={wp('3.5%')} color="#FFFFFF" />
            <Text style={styles.pillText}>{classes.length} classes today</Text>
          </View>
          <View style={styles.pill}>
            <Clock size={wp('3.5%')} color="#FFFFFF" />
            <Text style={styles.pillText}>08:00 – 14:30</Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── Day Selector ── */}
      <View style={styles.dayStrip}>
        {DAYS.map(d => (
          <TouchableOpacity
            key={d}
            style={[styles.dayBtn, activeDay === d && styles.dayBtnActive]}
            onPress={() => setActiveDay(d)}
          >
            <Text style={[styles.dayBtnText, activeDay === d && styles.dayBtnTextActive]}>{d}</Text>
            {d === defaultDay && <View style={[styles.todayDot, activeDay === d && { backgroundColor: '#FFFFFF' }]} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Full Day Label ── */}
      <View style={styles.dayLabel}>
        <Text style={styles.dayFull}>{DAY_FULL[activeDay]}</Text>
        {activeDay === defaultDay && (
          <View style={styles.todayTag}><Text style={styles.todayTagText}>Today</Text></View>
        )}
      </View>

      {/* ── Timeline ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.timeline}>
        {classes.length === 0 ? (
          <View style={styles.empty}>
            <BookOpen size={wp('14%')} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No classes scheduled</Text>
            <Text style={styles.emptyText}>Enjoy your free day!</Text>
          </View>
        ) : (
          classes.map((cls, i) => {
            const status = getStatus(cls.start, cls.end);
            return (
              <View key={i} style={styles.timelineRow}>
                {/* Time column */}
                <View style={styles.timeCol}>
                  <Text style={[styles.timeText, { color: cls.color }]}>{cls.start}</Text>
                  <View style={[styles.timeLine, { backgroundColor: i < classes.length - 1 ? '#E5E7EB' : 'transparent' }]} />
                </View>

                {/* Card */}
                <View style={[styles.classCard, { borderLeftColor: cls.color }]}>
                  {/* Status ribbon */}
                  {status === 'ongoing' && (
                    <View style={[styles.ribbon, { backgroundColor: cls.color }]}>
                      <Text style={styles.ribbonText}>Now</Text>
                    </View>
                  )}

                  {/* Subject icon + name */}
                  <View style={styles.classTop}>
                    <View style={[styles.subjectIcon, { backgroundColor: cls.bg }]}>
                      <BookOpen size={wp('4.5%')} color={cls.color} />
                    </View>
                    <View style={styles.classInfo}>
                      <Text style={styles.classSubject}>{cls.subject}</Text>
                      <View style={styles.classDuration}>
                        <Clock size={wp('3%')} color="#9CA3AF" />
                        <Text style={styles.classDurText}>{cls.start} – {cls.end}</Text>
                      </View>
                    </View>
                    <View style={[
                      styles.statusPill,
                      {
                        backgroundColor:
                          status === 'ongoing' ? cls.color :
                            status === 'upcoming' ? '#FEF3C7' : '#F3F4F6',
                      },
                    ]}>
                      <Text style={[
                        styles.statusText,
                        {
                          color:
                            status === 'ongoing' ? '#FFFFFF' :
                              status === 'upcoming' ? '#D97706' : '#9CA3AF',
                        },
                      ]}>
                        {status === 'ongoing' ? 'Ongoing' : status === 'upcoming' ? 'Upcoming' : 'Done'}
                      </Text>
                    </View>
                  </View>

                  {/* Meta row */}
                  <View style={styles.classMeta}>
                    <View style={styles.metaItem}>
                      <MapPin size={wp('3.2%')} color="#9CA3AF" />
                      <Text style={styles.metaText}>{cls.room}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <User size={wp('3.2%')} color="#9CA3AF" />
                      <Text style={styles.metaText}>{cls.teacher}</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          })
        )}
        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTitle: { fontSize: wp('6.5%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('0.3%') },
  headerSub: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.8)', marginBottom: hp('1.5%') },
  pillRow: { flexDirection: 'row', gap: wp('3%') },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.6%'),
    borderRadius: wp('3%'),
  },
  pillText: { fontSize: wp('3.2%'), color: '#FFFFFF', fontWeight: '600' },

  dayStrip: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.2%'),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: wp('2%'),
  },
  dayBtn: {
    flex: 1, alignItems: 'center', paddingVertical: hp('0.8%'),
    borderRadius: wp('3%'), backgroundColor: '#F9FAFB',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  dayBtnActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
  dayBtnText: { fontSize: wp('3.5%'), fontWeight: '700', color: '#6B7280' },
  dayBtnTextActive: { color: '#FFFFFF' },
  todayDot: {
    width: wp('1.2%'), height: wp('1.2%'), borderRadius: wp('0.6%'),
    backgroundColor: '#8B5CF6', marginTop: hp('0.3%'),
  },

  dayLabel: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.5%'),
  },
  dayFull: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937' },
  todayTag: {
    backgroundColor: '#EDE9FE', borderRadius: wp('2%'),
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'),
  },
  todayTagText: { fontSize: wp('3%'), color: '#8B5CF6', fontWeight: '700' },

  timeline: { paddingHorizontal: wp('4%'), paddingTop: hp('1%') },

  timelineRow: { flexDirection: 'row', marginBottom: hp('2%') },

  timeCol: { width: wp('14%'), alignItems: 'center', paddingTop: hp('0.5%') },
  timeText: { fontSize: wp('3%'), fontWeight: '700', marginBottom: hp('0.5%') },
  timeLine: { flex: 1, width: 2, minHeight: hp('8%') },

  classCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    borderLeftWidth: wp('1%'),
    padding: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  ribbon: {
    position: 'absolute', top: 0, right: 0,
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderBottomLeftRadius: wp('2%'),
  },
  ribbonText: { fontSize: wp('2.8%'), color: '#FFFFFF', fontWeight: '700' },

  classTop: { flexDirection: 'row', alignItems: 'center', marginBottom: hp('1.2%') },
  subjectIcon: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('3%'),
    justifyContent: 'center', alignItems: 'center', marginRight: wp('3%'),
  },
  classInfo: { flex: 1 },
  classSubject: { fontSize: wp('4%'), fontWeight: '700', color: '#111827', marginBottom: hp('0.3%') },
  classDuration: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  classDurText: { fontSize: wp('3%'), color: '#9CA3AF' },

  statusPill: {
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('3%'),
  },
  statusText: { fontSize: wp('2.8%'), fontWeight: '700' },

  classMeta: { flexDirection: 'row', gap: wp('4%') },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  metaText: { fontSize: wp('3.2%'), color: '#6B7280' },

  empty: { alignItems: 'center', paddingTop: hp('12%'), gap: hp('1.5%') },
  emptyTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#6B7280' },
  emptyText: { fontSize: wp('3.5%'), color: '#9CA3AF' },
});
