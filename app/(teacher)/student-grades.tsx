import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, BookOpen, Save, TrendingUp } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import {
  getGrade, setGrade, saveGrades, scoreToGrade,
  SUBJECTS_BY_CLASS, ASSIGNMENT_TYPES, CURRENT_TERM,
} from '../../data/gradesStore';

const gradeConfig: Record<string, { bg: string; text: string }> = {
  'A+': { bg: '#D1FAE5', text: '#059669' }, 'A':  { bg: '#D1FAE5', text: '#059669' },
  'A-': { bg: '#D1FAE5', text: '#059669' }, 'B+': { bg: '#DBEAFE', text: '#2563EB' },
  'B':  { bg: '#DBEAFE', text: '#2563EB' }, 'B-': { bg: '#DBEAFE', text: '#2563EB' },
  'C+': { bg: '#FEF3C7', text: '#D97706' }, 'C':  { bg: '#FEF3C7', text: '#D97706' },
  'C-': { bg: '#FEF3C7', text: '#D97706' }, 'D':  { bg: '#FEE2E2', text: '#EF4444' },
  'F':  { bg: '#FEE2E2', text: '#DC2626' }, 'N/A':{ bg: '#F3F4F6', text: '#9CA3AF' },
};

export default function StudentGradesScreen() {
  const { classId, studentId, studentName, roll, backAssignment } =
    useLocalSearchParams<{
      classId: string; studentId: string; studentName: string;
      roll: string; backAssignment: string;
    }>();

  const sid = parseInt(studentId ?? '0');
  const subjects = SUBJECTS_BY_CLASS[classId ?? ''] ?? [];

  const [activeAssignment, setActiveAssignment] = useState(
    backAssignment ?? ASSIGNMENT_TYPES[0]
  );

  // scores: subject -> current input value
  const [scores, setScores] = useState<Record<string, string>>({});
  const [dirty,  setDirty]  = useState(false);

  // Load saved grades whenever assignment changes
  useEffect(() => {
    const loaded: Record<string, string> = {};
    for (const subj of subjects) {
      loaded[subj] = getGrade(classId ?? '', sid, subj, activeAssignment, CURRENT_TERM).score;
    }
    setScores(loaded);
    setDirty(false);
  }, [classId, sid, activeAssignment]);

  const updateScore = (subject: string, value: string) => {
    setScores(prev => ({ ...prev, [subject]: value }));
    setDirty(true);
  };

  const handleSave = () => {
    // Validate: all provided scores must be 0-100
    for (const [subj, sc] of Object.entries(scores)) {
      if (sc === '') continue;
      const n = parseInt(sc);
      if (isNaN(n) || n < 0 || n > 100) {
        Alert.alert('Invalid Score', `Score for ${subj} must be between 0 and 100.`);
        return;
      }
    }
    saveGrades(classId ?? '', sid, activeAssignment, CURRENT_TERM, scores);
    setDirty(false);
    Alert.alert('Saved', `Grades for ${studentName} (${activeAssignment}) saved.`);
  };

  // Compute live averages
  const filledScores = Object.values(scores).filter(s => s !== '').map(s => parseInt(s));
  const avg = filledScores.length > 0
    ? Math.round(filledScores.reduce((a, b) => a + b, 0) / filledScores.length)
    : null;
  const avgGrade = avg !== null ? scoreToGrade(avg) : 'N/A';
  const gc = gradeConfig[avgGrade] ?? gradeConfig['N/A'];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/gradebook' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <BookOpen size={wp('5%')} color="#FFFFFF" />
            <View>
              <Text style={styles.headerTitle}>{studentName}</Text>
              <Text style={styles.headerSub}>Roll #{roll} · {classId}</Text>
            </View>
          </View>
          {dirty && (
            <TouchableOpacity style={styles.saveHeaderBtn} onPress={handleSave}>
              <Text style={styles.saveHeaderText}>Save</Text>
            </TouchableOpacity>
          )}
          {!dirty && <View style={{ width: wp('14%') }} />}
        </View>

        {/* Live stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{subjects.length}</Text>
            <Text style={styles.statLabel}>Subjects</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{avg !== null ? `${avg}%` : '—'}</Text>
            <Text style={styles.statLabel}>Average</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={[styles.statCard]}>
            <Text style={[styles.statNum, { color: gc.text === '#059669' ? '#86EFAC' : gc.text === '#2563EB' ? '#93C5FD' : '#FCA5A5' }]}>
              {avgGrade}
            </Text>
            <Text style={styles.statLabel}>Grade</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Assignment Tabs */}
      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {ASSIGNMENT_TYPES.map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, activeAssignment === t && styles.tabActive]}
              onPress={() => {
                if (dirty) {
                  Alert.alert('Unsaved Changes', 'Save before switching?', [
                    { text: 'Discard', style: 'destructive', onPress: () => setActiveAssignment(t) },
                    { text: 'Save First', onPress: () => { handleSave(); setActiveAssignment(t); } },
                  ]);
                } else {
                  setActiveAssignment(t);
                }
              }}
            >
              <Text style={[styles.tabText, activeAssignment === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">

        <Text style={styles.sectionTitle}>{activeAssignment} Scores</Text>

        {subjects.map((subj, idx) => {
          const sc = scores[subj] ?? '';
          const n = parseInt(sc);
          const grade = !isNaN(n) && sc !== '' ? scoreToGrade(n) : null;
          const cfg = grade ? (gradeConfig[grade] ?? gradeConfig['N/A']) : null;

          return (
            <Card key={subj} style={styles.subjectRow}>
              {/* Subject number */}
              <View style={styles.subjectNum}>
                <Text style={styles.subjectNumText}>{idx + 1}</Text>
              </View>

              {/* Subject name */}
              <View style={styles.subjectInfo}>
                <Text style={styles.subjectName}>{subj}</Text>
                {sc !== '' && grade && (
                  <View style={styles.progressBar}>
                    <View style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(n, 100)}%`,
                        backgroundColor: n >= 80 ? '#059669' : n >= 60 ? '#F59E0B' : '#EF4444',
                      },
                    ]} />
                  </View>
                )}
              </View>

              {/* Score input */}
              <View style={styles.scoreWrap}>
                <TextInput
                  style={[styles.scoreInput, sc !== '' && styles.scoreInputFilled]}
                  value={sc}
                  onChangeText={v => updateScore(subj, v)}
                  keyboardType="numeric"
                  maxLength={3}
                  placeholder="—"
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.scoreMax}>/100</Text>
              </View>

              {/* Grade badge */}
              {cfg && grade ? (
                <View style={[styles.gradeBadge, { backgroundColor: cfg.bg }]}>
                  <Text style={[styles.gradeText, { color: cfg.text }]}>{grade}</Text>
                </View>
              ) : (
                <View style={[styles.gradeBadge, { backgroundColor: '#F3F4F6' }]}>
                  <Text style={[styles.gradeText, { color: '#9CA3AF' }]}>—</Text>
                </View>
              )}
            </Card>
          );
        })}

        {/* All-assignment overview */}
        <View style={styles.overviewSection}>
          <Text style={styles.sectionTitle}>All Assignments Overview</Text>
          {ASSIGNMENT_TYPES.map(asgn => {
            const asgnScores = subjects
              .map(subj => getGrade(classId ?? '', sid, subj, asgn, CURRENT_TERM).score)
              .filter(s => s !== '')
              .map(s => parseInt(s));
            const asgnAvg = asgnScores.length > 0
              ? Math.round(asgnScores.reduce((a, b) => a + b, 0) / asgnScores.length)
              : null;
            const asgnGrade = asgnAvg !== null ? scoreToGrade(asgnAvg) : 'N/A';
            const acfg = gradeConfig[asgnGrade] ?? gradeConfig['N/A'];
            return (
              <TouchableOpacity
                key={asgn}
                onPress={() => setActiveAssignment(asgn)}
                style={[styles.overviewRow, activeAssignment === asgn && styles.overviewRowActive]}
              >
                <View style={styles.overviewDot} />
                <Text style={styles.overviewLabel}>{asgn}</Text>
                <View style={styles.overviewRight}>
                  {asgnAvg !== null && (
                    <Text style={styles.overviewScore}>{asgnAvg}%</Text>
                  )}
                  <View style={[styles.overviewBadge, { backgroundColor: acfg.bg }]}>
                    <Text style={[styles.overviewBadgeText, { color: acfg.text }]}>{asgnGrade}</Text>
                  </View>
                  <TrendingUp size={wp('3.5%')} color="#9CA3AF" />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Save button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
          <LinearGradient colors={['#059669', '#047857']} style={styles.saveBtnInner}>
            <Save size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Save Grades</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  headerTitle:  { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:    { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.85)' },
  saveHeaderBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.6%'), borderRadius: wp('3%'),
  },
  saveHeaderText: { fontSize: wp('3.5%'), fontWeight: '700', color: '#FFFFFF' },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: wp('3%'), paddingVertical: hp('1.5%'),
  },
  statCard: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: 'rgba(255,255,255,0.3)' },
  statNum:   { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  tabBar: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tabScroll: { flexDirection: 'row', paddingHorizontal: wp('3%'), gap: wp('1%') },
  tab: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive:     { borderBottomColor: '#059669' },
  tabText:       { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  tabTextActive: { color: '#059669', fontWeight: '700' },

  content: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },

  subjectRow: { flexDirection: 'row', alignItems: 'center', marginBottom: hp('1%'), padding: hp('1.5%'), gap: wp('3%') },
  subjectNum: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  subjectNumText: { fontSize: wp('3.5%'), fontWeight: '800', color: '#059669' },
  subjectInfo: { flex: 1 },
  subjectName: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('0.4%') },
  progressBar: { height: hp('0.5%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: wp('2%') },

  scoreWrap: { flexDirection: 'row', alignItems: 'center' },
  scoreInput: {
    width: wp('13%'), height: hp('5%'),
    borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: wp('2%'), textAlign: 'center',
    fontSize: wp('4%'), fontWeight: '700', color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  scoreInputFilled: { borderColor: '#059669', backgroundColor: '#F0FDF4' },
  scoreMax: { fontSize: wp('3%'), color: '#9CA3AF', marginLeft: wp('1%') },
  gradeBadge: {
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'), minWidth: wp('11%'), alignItems: 'center',
  },
  gradeText: { fontSize: wp('3.2%'), fontWeight: '800' },

  /* Overview */
  overviewSection: { marginTop: hp('3%'), marginBottom: hp('2%') },
  overviewRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    padding: hp('1.4%'), marginBottom: hp('0.8%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  overviewRowActive: { borderColor: '#059669', backgroundColor: '#F0FDF4' },
  overviewDot: { width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%'), backgroundColor: '#059669' },
  overviewLabel: { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#374151' },
  overviewRight: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  overviewScore: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937' },
  overviewBadge: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%') },
  overviewBadgeText: { fontSize: wp('3%'), fontWeight: '800' },

  saveBtn: { borderRadius: wp('4%'), overflow: 'hidden' },
  saveBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2.5%'), paddingVertical: hp('2%'),
  },
  saveBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },
});
