import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, BarChart2, TrendingUp, Users, UserCheck, Award } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const TABS = ['Performance', 'Attendance', 'Overview'];

const classPerformance = [
  { class: 'JHS 2',      avg: 91, grade: 'A-', students: 40, color: '#059669', trend: '+3%' },
  { class: 'Primary 4A', avg: 87, grade: 'B+', students: 38, color: '#3B82F6', trend: '+1%' },
  { class: 'JHS 1',      avg: 84, grade: 'B',  students: 42, color: '#8B5CF6', trend: '-2%' },
  { class: 'Primary 5A', avg: 79, grade: 'C+', students: 35, color: '#F59E0B', trend: '+4%' },
  { class: 'Primary 6A', avg: 76, grade: 'C+', students: 33, color: '#EF4444', trend: '0%'  },
];

const attendanceData = [
  { class: 'Primary 4A', rate: 95, present: 36, absent: 2, late: 0 },
  { class: 'Primary 5A', rate: 90, present: 31, absent: 3, late: 1 },
  { class: 'Primary 6A', rate: 92, present: 30, absent: 2, late: 1 },
  { class: 'JHS 1',      rate: 88, present: 37, absent: 4, late: 1 },
  { class: 'JHS 2',      rate: 96, present: 38, absent: 1, late: 1 },
];

const overview = [
  { label: 'Total Students',    value: '144', icon: Users,     color: '#059669', bg: '#D1FAE5' },
  { label: 'Avg Performance',   value: '83%', icon: Award,     color: '#3B82F6', bg: '#DBEAFE' },
  { label: 'Avg Attendance',    value: '92%', icon: UserCheck, color: '#8B5CF6', bg: '#EDE9FE' },
  { label: 'Top Class',         value: 'JHS 2', icon: TrendingUp,color: '#F59E0B', bg: '#FEF3C7' },
];

export default function ReportsScreen() {
  const [activeTab, setActiveTab] = useState('Performance');

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <BarChart2 size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.headerTitle}>Reports</Text>
          </View>
          <View style={{ width: wp('9%') }} />
        </View>

        {/* Overview stats */}
        <View style={styles.overviewRow}>
          {overview.map((o, i) => (
            <View key={i} style={styles.overviewCard}>
              <Text style={styles.overviewValue}>{o.value}</Text>
              <Text style={styles.overviewLabel}>{o.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {TABS.map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, activeTab === t && styles.tabActive]}
            onPress={() => setActiveTab(t)}
          >
            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {activeTab === 'Performance' && (
          <>
            <Text style={styles.sectionTitle}>Class Performance</Text>
            {classPerformance.map((c, i) => (
              <Card key={i} style={[styles.perfCard, { borderLeftColor: c.color, borderLeftWidth: wp('1%') }]}>
                <View style={styles.perfRow}>
                  <View style={styles.perfInfo}>
                    <Text style={styles.perfClass}>{c.class}</Text>
                    <Text style={styles.perfStudents}>{c.students} students</Text>
                  </View>
                  <View style={styles.perfRight}>
                    <View style={styles.barWrap}>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${c.avg}%`, backgroundColor: c.color }]} />
                      </View>
                      <Text style={[styles.avgText, { color: c.color }]}>{c.avg}%</Text>
                    </View>
                    <View style={styles.gradeRow}>
                      <View style={[styles.gradeBadge, { backgroundColor: `${c.color}18` }]}>
                        <Text style={[styles.gradeText, { color: c.color }]}>{c.grade}</Text>
                      </View>
                      <Text style={[styles.trendText, {
                        color: c.trend.startsWith('+') ? '#059669' : c.trend === '0%' ? '#9CA3AF' : '#EF4444',
                      }]}>{c.trend}</Text>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}

        {activeTab === 'Attendance' && (
          <>
            <Text style={styles.sectionTitle}>Attendance by Class</Text>
            {attendanceData.map((a, i) => (
              <Card key={i} style={styles.attCard}>
                <View style={styles.attHeader}>
                  <Text style={styles.attClass}>{a.class}</Text>
                  <Text style={[styles.attRate, { color: a.rate >= 90 ? '#059669' : '#F59E0B' }]}>{a.rate}%</Text>
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, {
                    width: `${a.rate}%`,
                    backgroundColor: a.rate >= 90 ? '#059669' : '#F59E0B',
                  }]} />
                </View>
                <View style={styles.attStats}>
                  <View style={styles.attStat}>
                    <View style={[styles.attDot, { backgroundColor: '#059669' }]} />
                    <Text style={styles.attStatText}>Present: {a.present}</Text>
                  </View>
                  <View style={styles.attStat}>
                    <View style={[styles.attDot, { backgroundColor: '#EF4444' }]} />
                    <Text style={styles.attStatText}>Absent: {a.absent}</Text>
                  </View>
                  <View style={styles.attStat}>
                    <View style={[styles.attDot, { backgroundColor: '#F59E0B' }]} />
                    <Text style={styles.attStatText}>Late: {a.late}</Text>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}

        {activeTab === 'Overview' && (
          <>
            <Text style={styles.sectionTitle}>Summary Overview</Text>
            <View style={styles.overviewGrid}>
              {overview.map((o, i) => (
                <View key={i} style={[styles.overviewBigCard, { backgroundColor: o.bg }]}>
                  <View style={[styles.overviewIconWrap, { backgroundColor: o.color }]}>
                    <o.icon size={wp('6%')} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.overviewBigValue, { color: o.color }]}>{o.value}</Text>
                  <Text style={[styles.overviewBigLabel, { color: o.color }]}>{o.label}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: hp('2%') }]}>Top Performing Students</Text>
            {[
              { name: 'Yaw Adjei',    class: 'Primary 4A', score: '97%', grade: 'A+' },
              { name: 'Kwame Asante', class: 'Primary 4A', score: '94%', grade: 'A'  },
              { name: 'Ama Owusu',    class: 'JHS 1',      score: '92%', grade: 'A-' },
            ].map((s, i) => (
              <Card key={i} style={styles.topCard}>
                <View style={styles.topRow}>
                  <View style={styles.rankBubble}>
                    <Text style={styles.rankText}>{i + 1}</Text>
                  </View>
                  <View style={styles.topInfo}>
                    <Text style={styles.topName}>{s.name}</Text>
                    <Text style={styles.topClass}>{s.class}</Text>
                  </View>
                  <View style={styles.topScoreWrap}>
                    <Text style={styles.topScore}>{s.score}</Text>
                    <View style={styles.gradePill}>
                      <Text style={styles.gradePillText}>{s.grade}</Text>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  overviewRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp('3%'), paddingVertical: hp('1.5%'),
  },
  overviewCard: { flex: 1, alignItems: 'center' },
  overviewValue: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  overviewLabel: { fontSize: wp('2.5%'), color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginTop: hp('0.2%') },

  tabBar: {
    flexDirection: 'row', backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#E5E7EB',
  },
  tab: { flex: 1, paddingVertical: hp('1.5%'), alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#059669' },
  tabText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  tabTextActive: { color: '#059669', fontWeight: '700' },

  content: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.5%') },

  perfCard: { marginBottom: hp('1.2%'), padding: hp('1.5%') },
  perfRow: { flexDirection: 'row', alignItems: 'center' },
  perfInfo: { flex: 1 },
  perfClass: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  perfStudents: { fontSize: wp('3%'), color: '#6B7280', marginTop: hp('0.2%') },
  perfRight: { flex: 1.5 },
  barWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.5%') },
  barTrack: { flex: 1, height: hp('0.8%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: wp('2%') },
  avgText: { fontSize: wp('3.5%'), fontWeight: '700', width: wp('9%') },
  gradeRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  gradeBadge: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%') },
  gradeText: { fontSize: wp('3%'), fontWeight: '700' },
  trendText: { fontSize: wp('3%'), fontWeight: '600' },

  attCard: { marginBottom: hp('1.2%'), padding: hp('1.5%') },
  attHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('0.8%') },
  attClass: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  attRate: { fontSize: wp('4%'), fontWeight: '800' },
  attStats: { flexDirection: 'row', gap: wp('4%'), marginTop: hp('0.8%') },
  attStat: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  attDot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%') },
  attStatText: { fontSize: wp('3%'), color: '#6B7280' },

  overviewGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%') },
  overviewBigCard: { width: '47%', borderRadius: wp('4%'), padding: hp('2%'), alignItems: 'center', gap: hp('0.5%') },
  overviewIconWrap: { width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'), justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.5%') },
  overviewBigValue: { fontSize: wp('6%'), fontWeight: 'bold' },
  overviewBigLabel: { fontSize: wp('3%'), fontWeight: '600', textAlign: 'center' },

  topCard: { marginBottom: hp('1.2%'), padding: hp('1.5%') },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  rankBubble: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center' },
  rankText: { fontSize: wp('3.8%'), fontWeight: '800', color: '#059669' },
  topInfo: { flex: 1 },
  topName: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  topClass: { fontSize: wp('3%'), color: '#6B7280' },
  topScoreWrap: { alignItems: 'flex-end', gap: hp('0.3%') },
  topScore: { fontSize: wp('4%'), fontWeight: '800', color: '#059669' },
  gradePill: { backgroundColor: '#D1FAE5', paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('2%') },
  gradePillText: { fontSize: wp('2.8%'), fontWeight: '700', color: '#059669' },
});
