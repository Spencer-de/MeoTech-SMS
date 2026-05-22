import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Bell, Star, CheckCircle2, BookOpen, FileText,
  StickyNote, TrendingUp, Calendar, MessageCircle,
  Clock, ChevronRight, Flame,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';

const todayClasses = [
  { time: '08:00', end: '09:30', subject: 'Mathematics', room: 'Room 101', teacher: 'Mr. Smith', color: '#8B5CF6' },
  { time: '10:00', end: '11:30', subject: 'Physics',     room: 'Room 203', teacher: 'Ms. Lee',   color: '#3B82F6' },
  { time: '13:00', end: '14:30', subject: 'English',     room: 'Room 305', teacher: 'Mrs. Adams', color: '#10B981' },
];

const recentAssignments = [
  { subject: 'Mathematics', title: 'Calculus Problem Set 4', due: 'Apr 22', status: 'Pending',   color: '#8B5CF6' },
  { subject: 'Physics',     title: 'Wave Motion Lab Report', due: 'Apr 23', status: 'Submitted', color: '#3B82F6' },
  { subject: 'English',     title: 'Essay: Modern Literature', due: 'Apr 25', status: 'Pending', color: '#10B981' },
];

const quickActions = [
  { label: 'Notes',    icon: StickyNote,    color: '#8B5CF6', bg: '#EDE9FE', route: '/(student)/notes'     },
  { label: 'Grades',  icon: TrendingUp,    color: '#10B981', bg: '#D1FAE5', route: '/(student)/grades'    },
  { label: 'Schedule',icon: Calendar,      color: '#F59E0B', bg: '#FEF3C7', route: '/(student)/schedule'  },
  { label: 'Messages',icon: MessageCircle, color: '#3B82F6', bg: '#DBEAFE', route: '/(student)/messages'  },
];

const stats = [
  { icon: Star,         label: 'GPA',         value: '3.8',      sub: 'out of 4.0', color: '#8B5CF6', bg: '#EDE9FE' },
  { icon: CheckCircle2, label: 'Attendance',   value: '95%',      sub: 'This term',  color: '#10B981', bg: '#D1FAE5' },
  { icon: BookOpen,     label: 'Assignments',  value: '5 Due',    sub: '3 this week',color: '#F59E0B', bg: '#FEF3C7' },
  { icon: FileText,     label: 'Exams',        value: '2',        sub: 'Upcoming',   color: '#EF4444', bg: '#FEE2E2' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function StudentDashboard() {
  const [notifCount] = useState(3);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>

        {/* ── Header ── */}
        <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
          {/* Top Row */}
          <View style={styles.headerRow}>
            <View style={styles.avatarWrap}>
              <Avatar name="John Doe" size={wp('12%')} backgroundColor="rgba(255,255,255,0.25)" />
              <View style={styles.onlineDot} />
            </View>
            <View style={styles.greetingBlock}>
              <Text style={styles.greetingSmall}>{getGreeting()} 👋</Text>
              <Text style={styles.greetingName}>John Doe</Text>
              <Text style={styles.greetingSub}>Form 3 · Section A</Text>
            </View>
            <TouchableOpacity style={styles.bellWrap} onPress={() => router.push('/(student)/notifications')}>
              <Bell size={wp('5.5%')} color="#FFFFFF" />
              {notifCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{notifCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Streak Banner */}
          <View style={styles.streakBanner}>
            <Flame size={wp('4.5%')} color="#FCD34D" />
            <Text style={styles.streakText}>7-day learning streak! Keep it up 🎉</Text>
          </View>
        </LinearGradient>

        {/* ── Stats 2×2 ── */}
        <View style={styles.statsGrid}>
          {stats.map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: s.bg }]}>
                <s.icon size={wp('5.5%')} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
              <Text style={styles.statSub}>{s.sub}</Text>
            </Card>
          ))}
        </View>

        {/* ── Quick Actions ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            {quickActions.map((a, i) => (
              <TouchableOpacity key={i} style={styles.actionBtn} activeOpacity={0.75} onPress={() => router.push(a.route as any)}>
                <View style={[styles.actionIcon, { backgroundColor: a.bg }]}>
                  <a.icon size={wp('6%')} color={a.color} />
                </View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Today's Classes ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Today's Classes</Text>
            <TouchableOpacity onPress={() => router.push('/(student)/schedule')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.classScroll}>
            {todayClasses.map((cls, i) => (
              <View key={i} style={[styles.classCard, { borderTopColor: cls.color }]}>
                <View style={[styles.classTimePill, { backgroundColor: `${cls.color}18` }]}>
                  <Clock size={wp('3%')} color={cls.color} />
                  <Text style={[styles.classTimeText, { color: cls.color }]}>{cls.time}–{cls.end}</Text>
                </View>
                <Text style={styles.classSubject}>{cls.subject}</Text>
                <Text style={styles.classMeta}>{cls.room}</Text>
                <Text style={styles.classMeta}>{cls.teacher}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ── Recent Assignments ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Recent Assignments</Text>
            <TouchableOpacity onPress={() => router.push('/(student)/assignments')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {recentAssignments.map((a, i) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.8}
              onPress={() => router.push('/(student)/assignments')}
            >
              <Card style={styles.assignCard}>
                <View style={[styles.assignAccent, { backgroundColor: a.color }]} />
                <View style={styles.assignBody}>
                  <View style={styles.assignTop}>
                    <Text style={[styles.assignSubject, { color: a.color }]}>{a.subject}</Text>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: a.status === 'Pending' ? '#FEF3C7' : '#D1FAE5' },
                    ]}>
                      <Text style={[
                        styles.statusText,
                        { color: a.status === 'Pending' ? '#D97706' : '#059669' },
                      ]}>{a.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.assignTitle}>{a.title}</Text>
                  <View style={styles.assignMeta}>
                    <Clock size={wp('3%')} color="#9CA3AF" />
                    <Text style={styles.assignDue}>Due {a.due}</Text>
                  </View>
                </View>
                <ChevronRight size={wp('4.5%')} color="#D1D5DB" />
              </Card>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('1.5%'), paddingBottom: hp('3%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('1.5%') },
  avatarWrap: { position: 'relative' },
  onlineDot: {
    position: 'absolute', bottom: 0, right: 0,
    width: wp('3%'), height: wp('3%'),
    borderRadius: wp('1.5%'), backgroundColor: '#4ADE80', borderWidth: 2, borderColor: '#7C3AED',
  },
  greetingBlock: { flex: 1 },
  greetingSmall: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.8)' },
  greetingName: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF', marginTop: hp('0.2%') },
  greetingSub: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.75)', marginTop: hp('0.2%') },
  bellWrap: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  badge: {
    position: 'absolute', top: -hp('0.5%'), right: -wp('1%'),
    backgroundColor: '#EF4444', borderRadius: wp('3%'),
    minWidth: wp('4.5%'), height: wp('4.5%'),
    justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#7C3AED',
  },
  badgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  streakBanner: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp('3%'), paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.8%'),
  },
  streakText: { fontSize: wp('3.5%'), color: '#FFFFFF', fontWeight: '600' },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingTop: hp('2.5%'),
  },
  statCard: { width: '47%', alignItems: 'center', paddingVertical: hp('2%'), gap: hp('0.4%') },
  statIconWrap: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.5%'),
  },
  statValue: { fontSize: wp('5.5%'), fontWeight: 'bold' },
  statLabel: { fontSize: wp('3.5%'), color: '#374151', fontWeight: '600' },
  statSub: { fontSize: wp('3%'), color: '#9CA3AF' },

  section: { paddingHorizontal: wp('4%'), marginTop: hp('2.5%') },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('1.5%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937' },
  seeAll: { fontSize: wp('3.5%'), color: '#8B5CF6', fontWeight: '600' },

  actionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actionBtn: { alignItems: 'center', width: '23%' },
  actionIcon: {
    width: wp('14%'), height: wp('14%'), borderRadius: wp('4%'),
    justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.8%'),
  },
  actionLabel: { fontSize: wp('3%'), color: '#374151', fontWeight: '500', textAlign: 'center' },

  classScroll: { marginHorizontal: -wp('1%') },
  classCard: {
    width: wp('42%'), marginRight: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: hp('2%'), borderTopWidth: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  classTimePill: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1%'),
    paddingHorizontal: wp('2%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'), alignSelf: 'flex-start', marginBottom: hp('1%'),
  },
  classTimeText: { fontSize: wp('3%'), fontWeight: '700' },
  classSubject: { fontSize: wp('4%'), fontWeight: '700', color: '#111827', marginBottom: hp('0.5%') },
  classMeta: { fontSize: wp('3.2%'), color: '#6B7280' },

  assignCard: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: hp('1.2%'), padding: 0, overflow: 'hidden',
  },
  assignAccent: { width: wp('1.2%'), alignSelf: 'stretch', borderRadius: 0 },
  assignBody: { flex: 1, paddingHorizontal: wp('3%'), paddingVertical: hp('1.5%') },
  assignTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('0.4%') },
  assignSubject: { fontSize: wp('3%'), fontWeight: '700' },
  statusBadge: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%') },
  statusText: { fontSize: wp('2.8%'), fontWeight: '600' },
  assignTitle: { fontSize: wp('3.8%'), fontWeight: '600', color: '#111827', marginBottom: hp('0.4%') },
  assignMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  assignDue: { fontSize: wp('3%'), color: '#9CA3AF' },
});
