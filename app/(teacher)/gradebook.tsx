import { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, BookOpen, ChevronRight, TrendingUp,
  ChevronDown, ChevronUp, Check,
} from 'lucide-react-native';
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
  const [tick, setTick] = useState(0);
  const [classOpen, setClassOpen] = useState(false);
  const unread = 1;

  const refresh = useCallback(() => setTick(t => t + 1), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const subjects = SUBJECTS_BY_CLASS[selectedClass] ?? [];
  const students = CLASS_STUDENTS[selectedClass]    ?? [];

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
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)' as any)}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Gradebook</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)/notifications' as any)}
          >
            <Mail size={wp('6%')} color="#FFFFFF" />
            {unread > 0 && (
              <View style={styles.mailBadge}>
                <Text style={styles.mailBadgeText}>{unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('5%') }}>

        {/* Select Class dropdown */}
        <View style={styles.filterRow}>
          <View style={{ flex: 1 }}>
            <FormDropdown
              placeholder="Select Class"
              value={selectedClass}
              options={CLASSES}
              open={classOpen}
              onToggle={() => setClassOpen(o => !o)}
              onSelect={v => { setSelectedClass(v); setClassOpen(false); }}
            />
          </View>
        </View>

        {/* Term + class summary chip */}
        <View style={styles.termRow}>
          <Text style={styles.termText}>
            {selectedClass}  ·  Term {CURRENT_TERM}
          </Text>
        </View>

        {/* Stats card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{students.length}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{subjects.length}</Text>
            <Text style={styles.statLabel}>Subjects</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{totalGraded}</Text>
            <Text style={styles.statLabel}>Graded</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{overallAvg > 0 ? `${overallAvg}%` : '—'}</Text>
            <Text style={styles.statLabel}>Avg</Text>
          </View>
        </View>

        {/* Subjects */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subjects</Text>
          <Text style={styles.sectionHint}>Tap a subject to enter grades</Text>

          {subjectStats.map(({ subj, avg, graded, total }, idx) => {
            const pct   = total > 0 ? Math.round((graded / total) * 100) : 0;
            const gc    = gradeConfig[avg > 0 ? scoreToGrade(avg) : 'N/A'] ?? gradeConfig['N/A'];
            const grade = avg > 0 ? scoreToGrade(avg) : 'N/A';
            const color = SUBJECT_COLORS[idx % SUBJECT_COLORS.length];

            return (
              <TouchableOpacity
                key={subj}
                activeOpacity={0.85}
                style={styles.subjectCard}
                onPress={() => router.push({
                  pathname: '/(teacher)/subject-grades' as any,
                  params: { classId: selectedClass, subject: subj },
                })}
              >
                <View style={[styles.subjectIcon, { backgroundColor: color.bg }]}>
                  <BookOpen size={wp('5%')} color={color.icon} />
                </View>

                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectName}>{subj}</Text>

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

                <View style={[styles.gradeBadge, { backgroundColor: gc.bg }]}>
                  <Text style={[styles.gradeText, { color: gc.text }]}>{grade}</Text>
                </View>

                <ChevronRight size={wp('4.5%')} color="#9CA3AF" />
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Sub-components ── */

function FormDropdown({ placeholder, value, options, open, onToggle, onSelect }: {
  placeholder: string;
  value: string;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onSelect: (v: string) => void;
}) {
  return (
    <View>
      <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.8} onPress={onToggle}>
        <Text style={[styles.dropdownText, !value && styles.dropdownPlaceholder]}>
          {value || placeholder}
        </Text>
        {open
          ? <ChevronUp   size={wp('4.5%')} color="#6B7280" />
          : <ChevronDown size={wp('4.5%')} color="#6B7280" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map(opt => {
            const selected = opt === value;
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.dropdownItem, selected && styles.dropdownItemActive]}
                onPress={() => onSelect(opt)}
              >
                <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextActive]}>
                  {opt}
                </Text>
                {selected && <Check size={wp('4%')} color="#38BDF8" />}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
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
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  /* Filter row */
  filterRow: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },

  /* Dropdown */
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.4%'),
  },
  dropdownText: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '600' },
  dropdownPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.6%'), paddingVertical: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
  },
  dropdownItemActive: { backgroundColor: '#E0F2FE' },
  dropdownItemText: { fontSize: wp('3.7%'), color: '#1F2937' },
  dropdownItemTextActive: { color: '#0369A1', fontWeight: '700' },

  /* Term row */
  termRow: { paddingHorizontal: wp('5%'), paddingTop: hp('1.5%') },
  termText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },

  /* Stats card */
  statsCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: wp('4%'), marginTop: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingVertical: hp('1.8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: '#E5E7EB' },
  statNum: { fontSize: wp('5%'), fontWeight: '800', color: '#0369A1' },
  statLabel: { fontSize: wp('2.8%'), color: '#6B7280', marginTop: hp('0.3%'), fontWeight: '600' },

  /* Section */
  section: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  sectionHint: { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.3%'), marginBottom: hp('1.5%') },

  /* Subject card */
  subjectCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: hp('1.6%'),
    marginBottom: hp('1.2%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  subjectIcon: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  subjectInfo: { flex: 1 },
  subjectName: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('0.5%') },
  progressBarWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.4%') },
  progressBar: {
    flex: 1, height: hp('0.7%'), backgroundColor: '#E5E7EB',
    borderRadius: wp('2%'), overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: wp('2%') },
  progressText: { fontSize: wp('2.8%'), color: '#6B7280', minWidth: wp('8%') },
  subjectMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  subjectMetaText: { fontSize: wp('3%'), color: '#6B7280' },

  gradeBadge: {
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'), minWidth: wp('12%'), alignItems: 'center', flexShrink: 0,
  },
  gradeText: { fontSize: wp('3.2%'), fontWeight: '800' },
});
