import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, TrendingUp, TrendingDown, Minus, Award, BookOpen, ChevronRight, Trophy, MessageSquare } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const TERMS = ['Term 1', 'Term 2', 'Term 3'];

const subjects = [
  { name: 'Mathematics', grade: 'A+', percentage: 97, color: '#8B5CF6', bg: '#EDE9FE', teacher: 'Mr. Smith',  trend: 'up',   prevPct: 91, position: 1,  totalStudents: 32, remark: 'Outstanding performance. John consistently excels in complex problem-solving and shows exceptional analytical skills.' },
  { name: 'Physics',     grade: 'B+', percentage: 88, color: '#3B82F6', bg: '#DBEAFE', teacher: 'Ms. Lee',    trend: 'down', prevPct: 92, position: 5,  totalStudents: 32, remark: 'Good understanding of concepts, but needs to improve accuracy in calculations. Participation in class is commendable.' },
  { name: 'Chemistry',   grade: 'A',  percentage: 93, color: '#EF4444', bg: '#FEE2E2', teacher: 'Dr. Patel',  trend: 'up',   prevPct: 89, position: 3,  totalStudents: 32, remark: 'Excellent lab work and strong theoretical understanding. Keep up the great effort and attention to detail.' },
  { name: 'English',     grade: 'A-', percentage: 91, color: '#10B981', bg: '#D1FAE5', teacher: 'Mrs. Adams', trend: 'same', prevPct: 91, position: 4,  totalStudents: 32, remark: 'Good written expression and grammar. Focus on expanding vocabulary and creative writing to push to the next level.' },
  { name: 'Biology',     grade: 'B',  percentage: 85, color: '#6366F1', bg: '#E0E7FF', teacher: 'Ms. Green',  trend: 'up',   prevPct: 80, position: 8,  totalStudents: 32, remark: 'Showing steady improvement. Lab reports are well-structured. Spend more time on memorizing biological terminologies.' },
  { name: 'History',     grade: 'A',  percentage: 94, color: '#F59E0B', bg: '#FEF3C7', teacher: 'Mr. Brown',  trend: 'up',   prevPct: 88, position: 2,  totalStudents: 32, remark: 'Impressive depth of historical knowledge and excellent essay writing. A joy to teach — keep this momentum going!' },
];

const gradeDistribution = [
  { grade: 'A+', count: 1, color: '#8B5CF6' },
  { grade: 'A',  count: 2, color: '#10B981' },
  { grade: 'A-', count: 1, color: '#3B82F6' },
  { grade: 'B+', count: 1, color: '#F59E0B' },
  { grade: 'B',  count: 1, color: '#EF4444' },
];

function ordinal(n: number) {
  if (n === 1) return 'st';
  if (n === 2) return 'nd';
  if (n === 3) return 'rd';
  return 'th';
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === 'up')   return <TrendingUp   size={wp('3.5%')} color="#10B981" />;
  if (trend === 'down') return <TrendingDown size={wp('3.5%')} color="#EF4444" />;
  return <Minus size={wp('3.5%')} color="#9CA3AF" />;
}

export default function GradesScreen() {
  const [activeTerm, setActiveTerm] = useState('Term 2');

  const avg = Math.round(subjects.reduce((s, x) => s + x.percentage, 0) / subjects.length);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Grades</Text>
          <Text style={styles.headerSub}>Academic performance overview</Text>

          {/* GPA Ring-like Block */}
          <View style={styles.gpaBlock}>
            <View style={styles.gpaCircle}>
              <Text style={styles.gpaValue}>3.8</Text>
              <Text style={styles.gpaLabel}>GPA</Text>
            </View>
            <View style={styles.gpaMeta}>
              <View style={styles.gpaMetaRow}>
                <Award size={wp('4%')} color="#FCD34D" />
                <Text style={styles.gpaMetaText}>Top 10% of class</Text>
              </View>
              <View style={styles.gpaMetaRow}>
                <BookOpen size={wp('4%')} color="rgba(255,255,255,0.8)" />
                <Text style={styles.gpaMetaText}>{subjects.length} subjects · {avg}% avg</Text>
              </View>
              <View style={styles.gpaMetaRow}>
                <TrendingUp size={wp('4%')} color="#4ADE80" />
                <Text style={styles.gpaMetaText}>↑ 0.2 from last term</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* ── Term Selector ── */}
        <View style={styles.termRow}>
          {TERMS.map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.termChip, activeTerm === t && styles.termChipActive]}
              onPress={() => setActiveTerm(t)}
            >
              <Text style={[styles.termChipText, activeTerm === t && styles.termChipTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Grade Distribution ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grade Distribution</Text>
          <Card style={styles.distCard}>
            <View style={styles.distRow}>
              {gradeDistribution.map((g, i) => (
                <View key={i} style={styles.distItem}>
                  <View style={styles.distBarWrap}>
                    <View style={[styles.distBar, { height: hp(g.count * 3 + '%'), backgroundColor: g.color }]} />
                  </View>
                  <Text style={[styles.distGrade, { color: g.color }]}>{g.grade}</Text>
                  <Text style={styles.distCount}>{g.count}</Text>
                </View>
              ))}
            </View>
          </Card>
        </View>

        {/* ── Subject Grades ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subject Breakdown</Text>
          {subjects.map((s, i) => (
            <TouchableOpacity key={i} activeOpacity={0.85}>
              <Card style={styles.subjectCard}>
                {/* Left accent */}
                <View style={[styles.subjectAccent, { backgroundColor: s.color }]} />

                <View style={styles.subjectBody}>
                  {/* Top row */}
                  <View style={styles.subjectTop}>
                    <View style={[styles.subjectIconWrap, { backgroundColor: s.bg }]}>
                      <BookOpen size={wp('4%')} color={s.color} />
                    </View>
                    <View style={styles.subjectInfo}>
                      <Text style={styles.subjectName}>{s.name}</Text>
                      <Text style={styles.subjectTeacher}>{s.teacher}</Text>
                    </View>
                    <View style={styles.subjectRight}>
                      <Text style={[styles.gradeText, { color: s.color }]}>{s.grade}</Text>
                      <View style={styles.trendRow}>
                        <TrendIcon trend={s.trend} />
                        <Text style={[
                          styles.trendText,
                          { color: s.trend === 'up' ? '#10B981' : s.trend === 'down' ? '#EF4444' : '#9CA3AF' },
                        ]}>
                          {s.trend === 'up' ? `+${s.percentage - s.prevPct}%` : s.trend === 'down' ? `-${s.prevPct - s.percentage}%` : '0%'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Progress bar */}
                  <View style={styles.progressBg}>
                    <View style={[styles.progressFill, { width: `${s.percentage}%` as any, backgroundColor: s.color }]} />
                  </View>
                  <View style={styles.progressLabels}>
                    <Text style={styles.progressLabel}>Score</Text>
                    <Text style={[styles.progressPct, { color: s.color }]}>{s.percentage}%</Text>
                  </View>

                  {/* Position badge */}
                  <View style={styles.positionRow}>
                    <Trophy size={wp('3.5%')} color="#F59E0B" />
                    <Text style={styles.positionText}>
                      <Text style={styles.positionNum}>{s.position}{ordinal(s.position)}</Text>
                      <Text style={styles.positionOf}> out of {s.totalStudents} students</Text>
                    </Text>
                  </View>

                  {/* Teacher remark */}
                  <View style={styles.remarkBox}>
                    <View style={styles.remarkHeader}>
                      <MessageSquare size={wp('3.5%')} color={s.color} />
                      <Text style={[styles.remarkLabel, { color: s.color }]}>{s.teacher}'s Remark</Text>
                    </View>
                    <Text style={styles.remarkText}>{s.remark}</Text>
                  </View>
                </View>

                <ChevronRight size={wp('4%')} color="#D1D5DB" />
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

  backBtn: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('1.5%'),
  },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3.5%') },
  headerTitle: { fontSize: wp('6.5%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('0.3%') },
  headerSub: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.8)', marginBottom: hp('2.5%') },

  gpaBlock: { flexDirection: 'row', alignItems: 'center', gap: wp('5%') },
  gpaCircle: {
    width: wp('28%'), height: wp('28%'), borderRadius: wp('14%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  gpaValue: { fontSize: wp('8%'), fontWeight: 'bold', color: '#FFFFFF' },
  gpaLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  gpaMeta: { flex: 1, gap: hp('1%') },
  gpaMetaRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  gpaMetaText: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.9)' },

  termRow: {
    flexDirection: 'row', gap: wp('2%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  termChip: {
    flex: 1, paddingVertical: hp('1%'), borderRadius: wp('3%'),
    backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  termChipActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
  termChipText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '600' },
  termChipTextActive: { color: '#FFFFFF' },

  section: { paddingHorizontal: wp('4%'), marginTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.5%') },

  distCard: { padding: hp('2.5%') },
  distRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: hp('12%') },
  distItem: { alignItems: 'center', gap: hp('0.5%') },
  distBarWrap: { height: hp('9%'), justifyContent: 'flex-end' },
  distBar: { width: wp('8%'), borderRadius: wp('1.5%') },
  distGrade: { fontSize: wp('3.2%'), fontWeight: '700' },
  distCount: { fontSize: wp('2.8%'), color: '#9CA3AF' },

  subjectCard: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: hp('1.2%'), padding: 0, overflow: 'hidden',
  },
  subjectAccent: { width: wp('1.2%'), alignSelf: 'stretch', borderRadius: 0 },
  subjectBody: { flex: 1, paddingHorizontal: wp('3%'), paddingVertical: hp('1.8%') },
  subjectTop: { flexDirection: 'row', alignItems: 'center', marginBottom: hp('1.2%') },
  subjectIconWrap: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center', marginRight: wp('3%'),
  },
  subjectInfo: { flex: 1 },
  subjectName: { fontSize: wp('4%'), fontWeight: '700', color: '#111827' },
  subjectTeacher: { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.2%') },
  subjectRight: { alignItems: 'flex-end', gap: hp('0.3%') },
  gradeText: { fontSize: wp('5.5%'), fontWeight: 'bold' },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: wp('0.5%') },
  trendText: { fontSize: wp('3%'), fontWeight: '600' },
  progressBg: { height: hp('0.8%'), backgroundColor: '#F3F4F6', borderRadius: wp('2%'), overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: wp('2%') },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: hp('0.4%') },
  progressLabel: { fontSize: wp('3%'), color: '#9CA3AF' },
  progressPct: { fontSize: wp('3%'), fontWeight: '700' },

  positionRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'), marginTop: hp('1.2%') },
  positionText: { fontSize: wp('3.2%') },
  positionNum: { fontWeight: '700', color: '#F59E0B' },
  positionOf: { color: '#9CA3AF' },

  remarkBox: {
    marginTop: hp('1.2%'), backgroundColor: '#F9FAFB',
    borderRadius: wp('2.5%'), padding: hp('1.2%'),
  },
  remarkHeader: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'), marginBottom: hp('0.5%') },
  remarkLabel: { fontSize: wp('3%'), fontWeight: '700' },
  remarkText: { fontSize: wp('3.2%'), color: '#374151', lineHeight: wp('4.8%') },
});
