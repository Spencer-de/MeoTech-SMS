import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { GraduationCap, Users, TrendingUp, CreditCard, UserPlus, FileText, Calendar, DollarSign, Bell, BookOpen } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const kpis = [
  { label: 'Total Students', value: '1,240', icon: GraduationCap, color: '#7C3AED' },
  { label: 'Total Staff',    value: '86',    icon: Users,         color: '#3B82F6' },
  { label: 'Attendance',     value: '94%',   icon: TrendingUp,    color: '#10B981' },
  { label: 'Fee Collection', value: '87%',   icon: CreditCard,    color: '#F59E0B' },
];

const departments = [
  { name: 'Science',  students: 420, avgPerf: 'A-', color: '#3B82F6' },
  { name: 'Arts',     students: 380, avgPerf: 'B+', color: '#8B5CF6' },
  { name: 'Commerce', students: 440, avgPerf: 'B+', color: '#F59E0B' },
];

const announcements = [
  { title: 'Annual Sports Day – May 3', category: 'Event',    time: '2h ago' },
  { title: 'Mid-term exam schedule released', category: 'Academic', time: '1d ago' },
  { title: 'Fee payment deadline: Apr 30',  category: 'Finance',  time: '2d ago' },
];

const quickActions = [
  { label: 'Add Student', icon: UserPlus,    color: '#7C3AED' },
  { label: 'Add Staff',   icon: Users,       color: '#3B82F6' },
  { label: 'Gen Report',  icon: FileText,    color: '#059669' },
  { label: 'Calendar',    icon: Calendar,    color: '#F59E0B' },
  { label: 'Fee Mgmt',    icon: DollarSign,  color: '#DC2626' },
  { label: 'Send Notice', icon: Bell,        color: '#6366F1' },
];

const categoryColors: Record<string, { bg: string; text: string }> = {
  Event:    { bg: '#EDE9FE', text: '#7C3AED' },
  Academic: { bg: '#DBEAFE', text: '#2563EB' },
  Finance:  { bg: '#FEF3C7', text: '#D97706' },
};

export default function AdminDashboard() {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#7C3AED', '#6D28D9'] as const} style={styles.header}>
          <Text style={styles.headerTitle}>School Dashboard</Text>
          <Text style={styles.headerDate}>{today}</Text>
        </LinearGradient>

        {/* KPI 2×2 */}
        <View style={styles.kpiGrid}>
          {kpis.map((k, i) => (
            <Card key={i} style={styles.kpiCard}>
              <k.icon size={wp('6%')} color={k.color} />
              <Text style={[styles.kpiValue, { color: k.color }]}>{k.value}</Text>
              <Text style={styles.kpiLabel}>{k.label}</Text>
            </Card>
          ))}
        </View>

        {/* School Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>School Overview</Text>
          {departments.map((dept, i) => (
            <Card key={i} style={[styles.deptCard, { borderLeftColor: dept.color, borderLeftWidth: wp('1%') }]}>
              <View style={styles.deptRow}>
                <View>
                  <Text style={styles.deptName}>{dept.name}</Text>
                  <Text style={styles.deptStudents}>{dept.students} students</Text>
                </View>
                <View style={[styles.perfChip, { backgroundColor: dept.color + '20' }]}>
                  <Text style={[styles.perfText, { color: dept.color }]}>{dept.avgPerf}</Text>
                </View>
              </View>
            </Card>
          ))}
        </View>

        {/* Announcements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Announcements</Text>
          {announcements.map((a, i) => {
            const cc = categoryColors[a.category] ?? { bg: '#F3F4F6', text: '#374151' };
            return (
              <Card key={i} style={styles.announcementCard}>
                <View style={styles.announcementRow}>
                  <View style={styles.announcementInfo}>
                    <Text style={styles.announcementTitle}>{a.title}</Text>
                    <Text style={styles.announcementTime}>{a.time}</Text>
                  </View>
                  <View style={[styles.catBadge, { backgroundColor: cc.bg }]}>
                    <Text style={[styles.catText, { color: cc.text }]}>{a.category}</Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {quickActions.map((action, i) => (
              <TouchableOpacity key={i} style={styles.quickBtn}>
                <View style={[styles.quickIcon, { backgroundColor: action.color + '20' }]}>
                  <action.icon size={wp('6%')} color={action.color} />
                </View>
                <Text style={styles.quickLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('4%'),
    borderBottomLeftRadius: wp('6%'),
    borderBottomRightRadius: wp('6%'),
  },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('0.5%') },
  headerDate: { fontSize: wp('3.5%'), color: '#FFFFFF', opacity: 0.85 },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2%'),
    gap: wp('3%'),
  },
  kpiCard: { width: '47%', alignItems: 'center', paddingVertical: hp('2%'), gap: hp('0.5%') },
  kpiValue: { fontSize: wp('5.5%'), fontWeight: 'bold' },
  kpiLabel: { fontSize: wp('3.2%'), color: '#6B7280', textAlign: 'center' },
  section: { paddingHorizontal: wp('4%'), marginTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('1.5%') },
  deptCard: { marginBottom: hp('1%'), padding: hp('2%') },
  deptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  deptName: { fontSize: wp('4%'), fontWeight: '600', color: '#1F2937' },
  deptStudents: { fontSize: wp('3.2%'), color: '#6B7280' },
  perfChip: { paddingHorizontal: wp('3%'), paddingVertical: hp('0.5%'), borderRadius: wp('3%') },
  perfText: { fontSize: wp('3.5%'), fontWeight: '700' },
  announcementCard: { marginBottom: hp('1%'), padding: hp('1.5%') },
  announcementRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  announcementInfo: { flex: 1, marginRight: wp('3%') },
  announcementTitle: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('0.3%') },
  announcementTime: { fontSize: wp('3%'), color: '#9CA3AF' },
  catBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'), borderRadius: wp('2%') },
  catText: { fontSize: wp('3%'), fontWeight: '600' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%') },
  quickBtn: { width: '30%', alignItems: 'center' },
  quickIcon: { width: wp('15%'), height: wp('15%'), borderRadius: wp('3%'), justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.8%') },
  quickLabel: { fontSize: wp('3%'), color: '#374151', textAlign: 'center' },
});
