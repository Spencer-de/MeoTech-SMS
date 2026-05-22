import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Star, CheckCircle, CreditCard, MessageCircle, CalendarDays, FileText, Bell, ChevronRight, BookOpen } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import {
  getChildren, getActiveChild, setActiveChild, subscribe,
  type Child,
} from '../../data/childrenStore';

const recentUpdates = [
  { text: 'Mathematics grade published: A-',            time: '2h ago', color: '#8B5CF6' },
  { text: 'Attendance marked: Present (Apr 20)',        time: '5h ago', color: '#10B981' },
  { text: 'Assignment due: Essay – Modern Literature',  time: '1d ago', color: '#F59E0B' },
  { text: 'Physics lab report submitted',               time: '2d ago', color: '#3B82F6' },
  { text: 'School notice: Annual Sports Day – May 3',   time: '3d ago', color: '#DC2626' },
];

export default function ParentDashboard() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState(getChildren());

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const quickActions = [
    { label: 'Pay Fees',    icon: CreditCard,    color: '#DC2626', bg: '#FEE2E2', onPress: () => router.push('/(parent)/fees' as any) },
    { label: 'Report Card', icon: FileText,      color: '#8B5CF6', bg: '#EDE9FE', onPress: () => router.push('/(parent)/progress' as any) },
    { label: 'Msg Teacher', icon: MessageCircle, color: '#059669', bg: '#D1FAE5', onPress: () => router.push('/(parent)/messages' as any) },
    { label: 'Calendar',    icon: CalendarDays,  color: '#3B82F6', bg: '#DBEAFE', onPress: () => router.push('/(parent)/attendance' as any) },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#DC2626', '#B91C1C'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>Hello, Mrs. Doe</Text>
              <Text style={styles.greetingSub}>Monday, April 21, 2026</Text>
            </View>
            <TouchableOpacity style={styles.bellBtn}>
              <Bell size={wp('5.5%')} color="#FFFFFF" />
              <View style={styles.bellDot} />
            </TouchableOpacity>
          </View>

          {/* ── Child Switcher ── */}
          <View style={styles.switcherRow}>
            {children.map(c => (
              <TouchableOpacity
                key={c.id}
                style={[styles.switcherPill, child.id === c.id && styles.switcherPillActive]}
                onPress={() => setActiveChild(c.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.switcherText, child.id === c.id && styles.switcherTextActive]}>
                  {c.name.split(' ')[0]}
                </Text>
                <Text style={[styles.switcherGrade, child.id === c.id && styles.switcherTextActive]}>
                  {c.grade}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Child Summary Card */}
          <View style={styles.childCard}>
            <View style={styles.childCardLeft}>
              <Avatar name={child.name} size={wp('14%')} backgroundColor="#B91C1C" />
              <View style={styles.childCardInfo}>
                <Text style={styles.childName}>{child.name}</Text>
                <View style={styles.childChip}>
                  <BookOpen size={wp('3%')} color="#DC2626" />
                  <Text style={styles.childChipText}>{child.grade} · ID: {child.studentId}</Text>
                </View>
              </View>
            </View>
            <ChevronRight size={wp('4.5%')} color="#DC2626" />
          </View>
        </LinearGradient>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          {[
            { icon: Star,        value: child.gpa,         label: 'GPA',        color: '#8B5CF6', bg: '#EDE9FE' },
            { icon: CheckCircle, value: child.attendance,  label: 'Attendance', color: '#10B981', bg: '#D1FAE5' },
            { icon: CreditCard,  value: child.feesOutstanding > 0 ? `GHS ${child.feesOutstanding.toLocaleString()}` : 'GHS 0', label: 'Fees Due', color: '#DC2626', bg: '#FEE2E2' },
          ].map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: s.bg }]}>
                <s.icon size={wp('4.5%')} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: s.color }]} numberOfLines={1} adjustsFontSizeToFit>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* ── Quick Actions ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.actionCard, { backgroundColor: action.bg }]}
                onPress={action.onPress}
                activeOpacity={0.8}
              >
                <View style={[styles.actionIconWrap, { backgroundColor: action.color + '22' }]}>
                  <action.icon size={wp('6%')} color={action.color} />
                </View>
                <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Today at School ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today at School</Text>
            <Text style={styles.sectionSub}>April 21</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: wp('4%') }}>
            {child.schedule.map((cls, i) => (
              <Card key={i} style={styles.classCard}>
                <View style={[styles.classAccent, { backgroundColor: cls.color }]} />
                <View style={styles.classContent}>
                  <Text style={[styles.classTime, { color: cls.color }]}>{cls.time}</Text>
                  <Text style={styles.classSubject}>{cls.subject}</Text>
                  <Text style={styles.classMeta}>{cls.room}</Text>
                  <Text style={styles.classMeta}>{cls.teacher}</Text>
                </View>
              </Card>
            ))}
          </ScrollView>
        </View>

        {/* ── Recent Updates ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Updates</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <Card style={styles.updatesCard}>
            {recentUpdates.map((u, i) => (
              <View key={i} style={[styles.updateRow, i < recentUpdates.length - 1 && styles.updateBorder]}>
                <View style={[styles.updateDot, { backgroundColor: u.color }]} />
                <Text style={styles.updateText} numberOfLines={1}>{u.text}</Text>
                <Text style={styles.updateTime}>{u.time}</Text>
              </View>
            ))}
          </Card>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEF2F2' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('1%'), paddingBottom: hp('8%') },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: hp('2%') },
  greeting: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  greetingSub: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.3%') },
  bellBtn: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  bellDot: {
    position: 'absolute', top: wp('1.5%'), right: wp('1.5%'),
    width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%'),
    backgroundColor: '#FCD34D', borderWidth: 1.5, borderColor: '#DC2626',
  },

  switcherRow: { flexDirection: 'row', gap: wp('2%'), marginBottom: hp('2%') },
  switcherPill: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'), backgroundColor: 'rgba(255,255,255,0.2)',
  },
  switcherPillActive: { backgroundColor: '#FFFFFF' },
  switcherText: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.9)', fontWeight: '700' },
  switcherGrade: { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.75)', marginTop: hp('0.1%') },
  switcherTextActive: { color: '#DC2626' },

  childCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'), padding: wp('4%'),
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  childCardLeft: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  childCardInfo: { gap: hp('0.5%') },
  childName: { fontSize: wp('4.5%'), fontWeight: 'bold', color: '#1F2937' },
  childChip: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'), backgroundColor: '#FEE2E2', paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('3%') },
  childChipText: { fontSize: wp('3%'), color: '#DC2626', fontWeight: '600' },

  statsRow: {
    flexDirection: 'row', paddingHorizontal: wp('4%'), gap: wp('3%'),
    marginTop: -hp('5%'), marginBottom: hp('2%'),
  },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: hp('1.8%'), gap: hp('0.3%') },
  statIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'), justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.2%') },
  statValue: { fontSize: wp('3.5%'), fontWeight: 'bold' },
  statLabel: { fontSize: wp('2.8%'), color: '#6B7280' },

  section: { paddingHorizontal: wp('4%'), marginBottom: hp('2%') },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.2%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937' },
  sectionSub: { fontSize: wp('3.2%'), color: '#9CA3AF' },
  seeAll: { fontSize: wp('3.5%'), color: '#DC2626', fontWeight: '600' },

  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%') },
  actionCard: { width: '47%', borderRadius: wp('4%'), paddingVertical: hp('2%'), paddingHorizontal: wp('4%'), flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  actionIconWrap: { width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'), justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontSize: wp('3.5%'), fontWeight: '700' },

  classCard: { width: wp('40%'), marginRight: wp('3%'), padding: 0, overflow: 'hidden', flexDirection: 'row' },
  classAccent: { width: wp('1%') },
  classContent: { flex: 1, padding: hp('1.5%') },
  classTime: { fontSize: wp('3.8%'), fontWeight: '700', marginBottom: hp('0.3%') },
  classSubject: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('0.5%') },
  classMeta: { fontSize: wp('2.8%'), color: '#6B7280' },

  updatesCard: { padding: 0, overflow: 'hidden' },
  updateRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'), gap: wp('3%') },
  updateBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  updateDot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), flexShrink: 0 },
  updateText: { flex: 1, fontSize: wp('3.5%'), color: '#374151' },
  updateTime: { fontSize: wp('3%'), color: '#9CA3AF', flexShrink: 0 },
});
