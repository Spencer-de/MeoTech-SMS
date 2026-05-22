import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Users, BookOpen, ClipboardList, TrendingUp,
  FileText, UserCheck, BarChart2, Bell,
  Clock, ChevronRight, AlertCircle, Calendar,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const stats = [
  { label: 'Students',  value: '120', icon: Users,         color: '#059669', bg: '#D1FAE5' },
  { label: 'Classes',   value: '4',   icon: BookOpen,      color: '#3B82F6', bg: '#DBEAFE' },
  { label: 'Grading',   value: '8',   icon: ClipboardList, color: '#F59E0B', bg: '#FEF3C7' },
  { label: 'Attendance',value: '92%', icon: TrendingUp,    color: '#8B5CF6', bg: '#EDE9FE' },
];

const quickActions = [
  { icon: FileText,      label: 'Lesson\nNote',     color: '#059669', bg: '#D1FAE5', route: '/(teacher)/lesson-note' },
  { icon: UserCheck,     label: 'Attendance',        color: '#3B82F6', bg: '#DBEAFE', route: '/(teacher)/attendance'  },
  { icon: ClipboardList, label: 'Grade\nWork',       color: '#F59E0B', bg: '#FEF3C7', route: '/(teacher)/gradebook'   },
  { icon: BarChart2,     label: 'Reports',            color: '#8B5CF6', bg: '#EDE9FE', route: '/(teacher)/reports'     },
  { icon: Bell,          label: 'Announce',           color: '#EF4444', bg: '#FEE2E2', route: '/(teacher)/announce'    },
  { icon: BookOpen,      label: 'Resources',          color: '#6366F1', bg: '#E0E7FF', route: '/(teacher)/resources'   },
  { icon: Calendar,      label: 'Schedule',           color: '#0891B2', bg: '#CFFAFE', route: '/(teacher)/schedule'    },
  { icon: Users,         label: 'Students',           color: '#059669', bg: '#D1FAE5', route: '/(teacher)/all-students' },
];

const todaySchedule = [
  { period: 'P1', time: '07:30–09:00', className: 'Primary 4A – Mathematics', room: 'Room 8',  color: '#059669' },
  { period: 'P2', time: '09:15–10:45', className: 'Primary 5A – Mathematics', room: 'Room 9',  color: '#3B82F6' },
  { period: 'P3', time: '11:00–12:30', className: 'JHS 1 – Mathematics',      room: 'Room 12', color: '#8B5CF6' },
  { period: 'P4', time: '13:30–15:00', className: 'JHS 2 – Mathematics',      room: 'Room 14', color: '#F59E0B' },
];

const pendingActions = [
  { label: 'Grade class exercise – Primary 4A', urgent: true  },
  { label: 'Mark attendance – JHS 1',           urgent: true  },
  { label: 'Upload lesson note – Week 17',      urgent: false },
];

const recentActivity = [
  { text: 'Graded number work exercise – Primary 4A', time: '2h ago' },
  { text: 'Marked attendance for JHS 1',               time: '4h ago' },
  { text: 'Submitted lesson note for Week 16',         time: 'Apr 19' },
  { text: 'Posted exercise: Fractions & Decimals',     time: 'Apr 18' },
];

export default function TeacherDashboard() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
          {/* Top row */}
          <View style={styles.headerTop}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>MJ</Text>
            </View>
            <View style={styles.headerGreeting}>
              <Text style={styles.greeting}>Good morning, Ms. Johnson 👋</Text>
              <Text style={styles.subtitle}>Mathematics · Mon, Apr 20</Text>
            </View>
            <TouchableOpacity style={styles.bellBtn} onPress={() => router.push('/(teacher)/notifications' as any)}>
              <Bell size={wp('5.5%')} color="#FFFFFF" />
              <View style={styles.bellDot} />
            </TouchableOpacity>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {stats.map((s, i) => (
              <View key={i} style={styles.statCard}>
                <View style={[styles.statIconWrap, { backgroundColor: s.bg }]}>
                  <s.icon size={wp('4%')} color={s.color} />
                </View>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* ── Quick Actions ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {quickActions.map((qa, i) => (
              <TouchableOpacity
                key={i}
                style={styles.quickCard}
                activeOpacity={0.8}
                onPress={() => router.push(qa.route as any)}
              >
                <View style={[styles.quickIconWrap, { backgroundColor: qa.bg }]}>
                  <qa.icon size={wp('5.5%')} color={qa.color} />
                </View>
                <Text style={[styles.quickLabel, { color: qa.color }]}>{qa.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Today's Schedule ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Today's Schedule</Text>
            <TouchableOpacity onPress={() => router.push('/(teacher)/schedule' as any)}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <Card style={styles.scheduleContainer}>
            {todaySchedule.map((slot, i) => (
              <TouchableOpacity
                key={i}
                activeOpacity={0.8}
                onPress={() => router.push({
                  pathname: '/(teacher)/classes' as any,
                  params: { highlight: slot.className },
                })}
              >
                <View style={[styles.scheduleItem, i < todaySchedule.length - 1 && styles.scheduleItemBorder]}>
                  {/* Period badge */}
                  <View style={[styles.periodBadge, { backgroundColor: slot.color }]}>
                    <Text style={styles.periodText}>{slot.period}</Text>
                  </View>
                  {/* Info */}
                  <View style={styles.scheduleInfo}>
                    <Text style={styles.scheduleClass} numberOfLines={1}>{slot.className}</Text>
                    <View style={styles.scheduleMetaRow}>
                      <Clock size={wp('3%')} color="#9CA3AF" />
                      <Text style={styles.scheduleMeta}>{slot.time}</Text>
                      <Text style={styles.scheduleMetaDot}>·</Text>
                      <Text style={styles.scheduleMeta}>{slot.room}</Text>
                    </View>
                  </View>
                  <View style={[styles.scheduleColorBar, { backgroundColor: slot.color }]} />
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        </View>

        {/* ── Pending Actions ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Pending Actions</Text>
            <TouchableOpacity onPress={() => router.push('/(teacher)/announce' as any)}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {pendingActions.map((action, i) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.8}
              onPress={() => router.push({
                pathname: '/(teacher)/announce' as any,
                params: { highlight: action.label },
              })}
            >
              <Card style={styles.pendingCard}>
                <View style={[styles.pendingAccent, { backgroundColor: action.urgent ? '#EF4444' : '#D1D5DB' }]} />
                <View style={[styles.pendingIconWrap, { backgroundColor: action.urgent ? '#FEE2E2' : '#F3F4F6' }]}>
                  <AlertCircle size={wp('4.5%')} color={action.urgent ? '#DC2626' : '#9CA3AF'} />
                </View>
                <View style={styles.pendingContent}>
                  {action.urgent && (
                    <Text style={styles.urgentTag}>URGENT</Text>
                  )}
                  <Text style={styles.pendingLabel}>{action.label}</Text>
                </View>
                <ChevronRight size={wp('4%')} color="#D1D5DB" />
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Recent Activity ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Card style={styles.activityCard}>
            {recentActivity.map((item, i) => (
              <View key={i} style={[styles.activityItem, i < recentActivity.length - 1 && styles.activityBorder]}>
                <View style={styles.activityDotWrap}>
                  <View style={styles.activityDot} />
                  {i < recentActivity.length - 1 && <View style={styles.activityLine} />}
                </View>
                <View style={styles.activityBody}>
                  <Text style={styles.activityText}>{item.text}</Text>
                  <Text style={styles.activityTime}>{item.time}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  /* Header */
  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2.5%') },
  avatarCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText:   { fontSize: wp('3.8%'), fontWeight: '800', color: '#FFFFFF' },
  headerGreeting: { flex: 1 },
  greeting:     { fontSize: wp('4.2%'), fontWeight: '700', color: '#FFFFFF', marginBottom: hp('0.3%') },
  subtitle:     { fontSize: wp('3%'), color: 'rgba(255,255,255,0.8)' },
  bellBtn: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  bellDot: {
    position: 'absolute', top: wp('1.5%'), right: wp('1.5%'),
    width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%'),
    backgroundColor: '#EF4444', borderWidth: 1.5, borderColor: '#047857',
  },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: wp('4%'), paddingVertical: hp('1.8%'),
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  statCard:    { flex: 1, alignItems: 'center', gap: hp('0.5%') },
  statIconWrap: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('2%'),
    justifyContent: 'center', alignItems: 'center',
  },
  statValue:   { fontSize: wp('4.5%'), fontWeight: '800', color: '#FFFFFF' },
  statLabel:   { fontSize: wp('2.5%'), color: 'rgba(255,255,255,0.75)' },

  /* Sections */
  section:    { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.2%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },
  seeAll:       { fontSize: wp('3.5%'), color: '#059669', fontWeight: '600' },

  /* Quick Actions — 4-column grid */
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%') },
  quickCard: {
    width: '22%', alignItems: 'center', gap: hp('0.7%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
    paddingVertical: hp('1.8%'),
    shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 1 }, shadowRadius: 4,
    elevation: 1,
  },
  quickIconWrap: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('2.8%'),
    justifyContent: 'center', alignItems: 'center',
  },
  quickLabel: {
    fontSize: wp('2.6%'), fontWeight: '700',
    textAlign: 'center', lineHeight: wp('3.8%'),
  },

  /* Schedule */
  scheduleContainer: { padding: 0, overflow: 'hidden' },
  scheduleItem: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.6%'),
  },
  scheduleItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  periodBadge: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  periodText:   { fontSize: wp('3%'), fontWeight: '800', color: '#FFFFFF' },
  scheduleInfo: { flex: 1 },
  scheduleClass:   { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('0.3%') },
  scheduleMetaRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  scheduleMeta:    { fontSize: wp('3%'), color: '#9CA3AF' },
  scheduleMetaDot: { fontSize: wp('3%'), color: '#D1D5DB' },
  scheduleColorBar: { width: wp('1%'), height: hp('4%'), borderRadius: wp('1%'), flexShrink: 0 },

  /* Pending */
  pendingCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginBottom: hp('1%'), padding: 0, overflow: 'hidden',
    paddingRight: wp('3%'), paddingVertical: hp('1.4%'),
  },
  pendingAccent:   { width: wp('1%'), height: '100%', position: 'absolute', left: 0, top: 0, bottom: 0 },
  pendingIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0, marginLeft: wp('3%'),
  },
  pendingContent: { flex: 1, gap: hp('0.2%') },
  urgentTag: { fontSize: wp('2.5%'), fontWeight: '800', color: '#DC2626', letterSpacing: 0.5 },
  pendingLabel: { fontSize: wp('3.5%'), color: '#374151', fontWeight: '500' },

  /* Activity */
  activityCard: { padding: 0 },
  activityItem: {
    flexDirection: 'row', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
  },
  activityBorder: { borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  activityDotWrap: { alignItems: 'center', width: wp('3%') },
  activityDot: {
    width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%'),
    backgroundColor: '#059669', flexShrink: 0,
  },
  activityLine: { flex: 1, width: 1, backgroundColor: '#E5E7EB', marginTop: hp('0.3%') },
  activityBody: { flex: 1, paddingBottom: hp('0.5%') },
  activityText: { fontSize: wp('3.5%'), color: '#374151', marginBottom: hp('0.3%') },
  activityTime: { fontSize: wp('3%'), color: '#9CA3AF' },
});
