import { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, ClipboardList, BookOpen, ChevronRight, TrendingUp } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { CLASS_STUDENTS } from '../../data/attendanceStore';
import {
  getGrade, subscribe,
  ASSIGNMENT_TYPES, SUBJECTS_BY_CLASS, CURRENT_TERM,
  scoreToGrade,
} from '../../data/gradesStore';

const CLASSES = Object.keys(CLASS_STUDENTS);

const gradeConfig: Record<string, { bg: string; text: string }> = {
  'A+': { bg: '#D1FAE5', text: '#059669' }, 'A':  { bg: '#D1FAE5', text: '#059669' },
  'A-': { bg: '#D1FAE5', text: '#059669' }, 'B+': { bg: '#DBEAFE', text: '#2563EB' },
  'B':  { bg: '#DBEAFE', text: '#2563EB' }, 'B-': { bg: '#DBEAFE', text: '#2563EB' },
  'C+': { bg: '#FEF3C7', text: '#D97706' }, 'C':  { bg: '#FEF3C7', text: '#D97706' },
  'C-': { bg: '#FEF3C7', text: '#D97706' }, 'D':  { bg: '#FEE2E2', text: '#EF4444' },
  'F':  { bg: '#FEE2E2', text: '#DC2626' }, 'N/A':{ bg: '#F3F4F6', text: '#9CA3AF' },
};

function getSubjectStats(classId: string, subject: string) {
  const students = CLASS_STUDENTS[classId] ?? [];
  let totalPct = 0;
  let graded = 0;
  for (const s of students) {
    const vals = ASSIGNMENT_TYPES
      .map(t => getGrade(classId, s.id, subject, t, CURRENT_TERM))
      .filter(e => e.score !== '');
    if (vals.length > 0) {
      totalPct += vals.reduce((sum, e) => sum + parseInt(e.score), 0) / vals.length;
      graded++;
    }
  }
  return {
    avg: graded > 0 ? Math.round(totalPct / graded) : 0,
    graded,
    total: students.length,
  };
}

export default function GradebookScreen() {
  const { className } = useLocalSearchParams<{ className: string }>();

  const [selectedClass, setSelectedClass] = useState(() => {
    if (className) {
      const match = CLASSES.find(c => className.startsWith(c));
      return match ?? CLASSES[0];
    }
    return CLASSES[0];
  });
  const [tick, setTick] = useState(0); // force re-render on store change

  const refresh = useCallback(() => setTick(t => t + 1), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const subjects  = SUBJECTS_BY_CLASS[selectedClass] ?? [];
  const students  = CLASS_STUDENTS[selectedClass]    ?? [];
  const backRoute = className ? '/(teacher)/classes' : '/(teacher)/';

  // Re-computed whenever a grade is saved (tick increments via subscribe)
  const subjectStats = useMemo(
    () => subjects.map(subj => ({ subj, ...getSubjectStats(selectedClass, subj) })),
    [selectedClass, tick, subjects], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const totalGraded = subjectStats.reduce((n, s) => n + s.graded, 0);
  const overallAvg  = (() => {
    const filled = subjectStats.map(s => s.avg).filter(v => v > 0);
    return filled.length > 0 ? Math.round(filled.reduce((a, v) => a + v, 0) / filled.length) : 0;
  })();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.push(backRoute as any)}>
              <ArrowLeft size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerIconWrap}>
              <ClipboardList size={wp('6%')} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Gradebook</Text>
              <Text style={styles.headerSub}>{selectedClass} · Term {CURRENT_TERM}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{students.length}</Text>
              <Text style={styles.statLabel}>Students</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{subjects.length}</Text>
              <Text style={styles.statLabel}>Subjects</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{totalGraded}</Text>
              <Text style={styles.statLabel}>Graded</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{overallAvg > 0 ? `${overallAvg}%` : '—'}</Text>
              <Text style={styles.statLabel}>Avg</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Class Selector ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Class</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {CLASSES.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, selectedClass === c && styles.chipActive]}
                onPress={() => setSelectedClass(c)}
              >
                <Text style={[styles.chipText, selectedClass === c && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Subject Cards ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Subject to Enter Grades</Text>
          <Text style={styles.sectionHint}>Tap a subject to open the full grade entry sheet</Text>

          {subjectStats.map(({ subj, avg, graded, total }, idx) => {
            const pct  = total > 0 ? Math.round((graded / total) * 100) : 0;
            const gc   = gradeConfig[avg > 0 ? scoreToGrade(avg) : 'N/A'] ?? gradeConfig['N/A'];
            const grade = avg > 0 ? scoreToGrade(avg) : 'N/A';

            return (
              <TouchableOpacity
                key={subj}
                activeOpacity={0.8}
                onPress={() => router.push({
                  pathname: '/(teacher)/subject-grades' as any,
                  params: { classId: selectedClass, subject: subj },
                })}
              >
                <Card style={styles.subjectCard}>
                  {/* Icon + subject name */}
                  <View style={[styles.subjectIcon, { backgroundColor: SUBJECT_COLORS[idx % SUBJECT_COLORS.length].bg }]}>
                    <BookOpen size={wp('5%')} color={SUBJECT_COLORS[idx % SUBJECT_COLORS.length].icon} />
                  </View>

                  <View style={styles.subjectInfo}>
                    <Text style={styles.subjectName}>{subj}</Text>

                    {/* Progress bar */}
                    <View style={styles.progressBarWrap}>
                      <View style={styles.progressBar}>
                        <View style={[
                          styles.progressFill,
                          {
                            width: `${pct}%`,
                            backgroundColor: avg >= 80 ? '#059669' : avg >= 60 ? '#F59E0B' : avg > 0 ? '#EF4444' : '#D1D5DB',
                          },
                        ]} />
                      </View>
                      <Text style={styles.progressText}>{graded}/{total}</Text>
                    </View>

                    <View style={styles.subjectMeta}>
                      <TrendingUp size={wp('3%')} color="#6B7280" />
                      <Text style={styles.subjectMetaText}>
                        Avg: {avg > 0 ? `${avg}%` : 'No data'}
                      </Text>
                    </View>
                  </View>

                  {/* Grade badge */}
                  <View style={[styles.gradeBadge, { backgroundColor: gc.bg }]}>
                    <Text style={[styles.gradeText, { color: gc.text }]}>{grade}</Text>
                  </View>

                  <ChevronRight size={wp('4.5%')} color="#9CA3AF" />
                </Card>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const SUBJECT_COLORS = [
  { bg: '#D1FAE5', icon: '#059669' },
  { bg: '#DBEAFE', icon: '#2563EB' },
  { bg: '#EDE9FE', icon: '#7C3AED' },
  { bg: '#FEF3C7', icon: '#D97706' },
  { bg: '#FCE7F3', icon: '#DB2777' },
  { bg: '#CFFAFE', icon: '#0891B2' },
  { bg: '#FEE2E2', icon: '#EF4444' },
  { bg: '#F0FDF4', icon: '#059669' },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2.5%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerIconWrap: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%') },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: wp('3%'), paddingVertical: hp('1.5%'),
  },
  statCard:    { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: 'rgba(255,255,255,0.3)' },
  statNum:     { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel:   { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  section:      { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  sectionTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('0.5%') },
  sectionHint:  { fontSize: wp('3.2%'), color: '#6B7280', marginBottom: hp('1.2%') },
  chipRow:      { flexDirection: 'row', gap: wp('2%'), flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'), backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  chipActive:     { backgroundColor: '#059669', borderColor: '#059669' },
  chipText:       { fontSize: wp('3.5%'), color: '#374151', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  subjectCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginBottom: hp('1.2%'), padding: hp('1.8%'), borderRadius: wp('4%'),
  },
  subjectIcon: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  subjectInfo:  { flex: 1 },
  subjectName:  { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('0.5%') },
  progressBarWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.4%') },
  progressBar: {
    flex: 1, height: hp('0.7%'), backgroundColor: '#E5E7EB',
    borderRadius: wp('2%'), overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: wp('2%') },
  progressText: { fontSize: wp('2.8%'), color: '#6B7280', minWidth: wp('8%') },
  subjectMeta:     { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  subjectMetaText: { fontSize: wp('3%'), color: '#6B7280' },

  gradeBadge: {
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'), minWidth: wp('12%'), alignItems: 'center', flexShrink: 0,
  },
  gradeText: { fontSize: wp('3.2%'), fontWeight: '800' },
});
