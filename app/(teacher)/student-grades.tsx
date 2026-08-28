//app//(teacher)/student-grades.tsx

import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Mail, Save, TrendingUp } from 'lucide-react-native';
import {
  getGrade, saveGrades, scoreToGrade,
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
  const unread = 1;

  const [activeAssignment, setActiveAssignment] = useState(
    backAssignment ?? ASSIGNMENT_TYPES[0]
  );

  const [scores, setScores] = useState<Record<string, string>>({});
  const [dirty,  setDirty]  = useState(false);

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

  const filledScores = Object.values(scores).filter(s => s !== '').map(s => parseInt(s));
  const avg = filledScores.length > 0
    ? Math.round(filledScores.reduce((a, b) => a + b, 0) / filledScores.length)
    : null;
  const avgGrade = avg !== null ? scoreToGrade(avg) : 'N/A';
  const gc = gradeConfig[avgGrade] ?? gradeConfig['N/A'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => (router.canGoBack() ? router.back() : router.push('/(teacher)/gradebook' as any))}
          >
            <ArrowLeft size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Student Grades</Text>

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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp('5%') }}
        keyboardShouldPersistTaps="handled"
      >

        {/* Student card */}
        <View style={styles.studentCard}>
          <View style={styles.studentAvatar}>
            <Text style={styles.studentAvatarText}>
              {(studentName ?? '?').split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.studentName}>{studentName}</Text>
            <Text style={styles.studentSub}>Roll #{roll}  ·  {classId}  ·  Term {CURRENT_TERM}</Text>
          </View>
          {dirty && (
            <TouchableOpacity style={styles.saveChip} onPress={handleSave} activeOpacity={0.85}>
              <Text style={styles.saveChipText}>Save</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Stats card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{subjects.length}</Text>
            <Text style={styles.statLabel}>Subjects</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{avg !== null ? `${avg}%` : '—'}</Text>
            <Text style={styles.statLabel}>Average</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: gc.text }]}>{avgGrade}</Text>
            <Text style={styles.statLabel}>Grade</Text>
          </View>
        </View>

        {/* Assignment tabs */}
        <View style={styles.tabSection}>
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

        {/* Subject scores */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{activeAssignment} Scores</Text>

          {subjects.map((subj, idx) => {
            const sc = scores[subj] ?? '';
            const n = parseInt(sc);
            const grade = !isNaN(n) && sc !== '' ? scoreToGrade(n) : null;
            const cfg = grade ? (gradeConfig[grade] ?? gradeConfig['N/A']) : null;

            return (
              <View key={subj} style={styles.subjectRow}>
                <View style={styles.subjectNum}>
                  <Text style={styles.subjectNumText}>{idx + 1}</Text>
                </View>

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

                {cfg && grade ? (
                  <View style={[styles.gradeBadge, { backgroundColor: cfg.bg }]}>
                    <Text style={[styles.gradeText, { color: cfg.text }]}>{grade}</Text>
                  </View>
                ) : (
                  <View style={[styles.gradeBadge, { backgroundColor: '#F3F4F6' }]}>
                    <Text style={[styles.gradeText, { color: '#9CA3AF' }]}>—</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* All assignments overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Assignments</Text>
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
                activeOpacity={0.85}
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
        <View style={{ paddingHorizontal: wp('4%'), paddingTop: hp('1.5%') }}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
            <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.saveBtnInner}>
              <Save size={wp('5%')} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Save Grades</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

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

  /* Student card */
  studentCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginHorizontal: wp('4%'), marginTop: hp('2%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: wp('3.5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  studentAvatar: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('6%'),
    backgroundColor: '#E0F2FE',
    justifyContent: 'center', alignItems: 'center',
  },
  studentAvatarText: { fontSize: wp('4%'), fontWeight: '800', color: '#0369A1' },
  studentName: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  studentSub: { fontSize: wp('3.1%'), color: '#6B7280', marginTop: hp('0.3%') },
  saveChip: {
    backgroundColor: '#38BDF8',
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('3%'),
  },
  saveChipText: { fontSize: wp('3.6%'), fontWeight: '700', color: '#FFFFFF' },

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

  /* Tabs */
  tabSection: {
    marginTop: hp('2%'),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#E5E7EB',
  },
  tabScroll: { flexDirection: 'row', paddingHorizontal: wp('3%'), gap: wp('1%') },
  tab: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: '#38BDF8' },
  tabText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  tabTextActive: { color: '#0369A1', fontWeight: '700' },

  /* Section */
  section: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },

  /* Subject row */
  subjectRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
    padding: hp('1.5%'),
    marginBottom: hp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  subjectNum: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  subjectNumText: { fontSize: wp('3.5%'), fontWeight: '800', color: '#0369A1' },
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
  scoreInputFilled: { borderColor: '#38BDF8', backgroundColor: '#F0F9FF' },
  scoreMax: { fontSize: wp('3%'), color: '#9CA3AF', marginLeft: wp('1%') },

  gradeBadge: {
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'), minWidth: wp('11%'), alignItems: 'center',
  },
  gradeText: { fontSize: wp('3.2%'), fontWeight: '800' },

  /* Overview */
  overviewRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    padding: hp('1.4%'), marginBottom: hp('0.8%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  overviewRowActive: { borderColor: '#38BDF8', backgroundColor: '#F0F9FF' },
  overviewDot: { width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%'), backgroundColor: '#38BDF8' },
  overviewLabel: { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#374151' },
  overviewRight: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  overviewScore: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937' },
  overviewBadge: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%') },
  overviewBadgeText: { fontSize: wp('3%'), fontWeight: '800' },

  /* Save button */
  saveBtn: { borderRadius: wp('4%'), overflow: 'hidden' },
  saveBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2.5%'), paddingVertical: hp('2%'),
  },
  saveBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },
});
