import { useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, User, Phone, MapPin, Heart, BookOpen,
  ClipboardList, Droplet, Calendar, TrendingUp,
} from 'lucide-react-native';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import { getProfile } from '../../data/studentProfiles';
import { getTermSummary } from '../../data/attendanceStore';
import {
  getGrade, scoreToGrade,
  ASSIGNMENT_TYPES, SUBJECTS_BY_CLASS, CURRENT_TERM, subscribe,
} from '../../data/gradesStore';

const gradeConfig: Record<string, { bg: string; text: string }> = {
  'A+': { bg: '#D1FAE5', text: '#059669' }, 'A':  { bg: '#D1FAE5', text: '#059669' },
  'A-': { bg: '#D1FAE5', text: '#059669' }, 'B+': { bg: '#DBEAFE', text: '#2563EB' },
  'B':  { bg: '#DBEAFE', text: '#2563EB' }, 'B-': { bg: '#DBEAFE', text: '#2563EB' },
  'C+': { bg: '#FEF3C7', text: '#D97706' }, 'C':  { bg: '#FEF3C7', text: '#D97706' },
  'C-': { bg: '#FEF3C7', text: '#D97706' }, 'D':  { bg: '#FEE2E2', text: '#EF4444' },
  'F':  { bg: '#FEE2E2', text: '#DC2626' }, 'N/A':{ bg: '#F3F4F6', text: '#9CA3AF' },
};

const TERMS = [1, 2, 3];

export default function StudentProfileScreen() {
  const { classId, studentId } = useLocalSearchParams<{ classId: string; studentId: string }>();
  const [selectedTerm, setSelectedTerm] = useState(CURRENT_TERM);
  const [selectedAssignment, setSelectedAssignment] = useState<string>(ASSIGNMENT_TYPES[0]);
  const [tick, setTick] = useState(0);

  useEffect(() => subscribe(() => setTick(t => t + 1)), []);

  const profile = getProfile(classId, Number(studentId));
  const sid = Number(studentId);
  const subjects = SUBJECTS_BY_CLASS[classId ?? ''] ?? [];

  const attendanceSummary = useCallback(() =>
    getTermSummary(classId, selectedTerm), [classId, selectedTerm]);

  const studentAttendance = attendanceSummary().students.find(
    s => s.student.id === sid,
  );

  // Per-subject scores for the active assignment tab — tick as dep re-runs when grades are saved
  const subjectScores = useMemo(() => subjects.map(subj => {
    const entry = getGrade(classId ?? '', sid, subj, selectedAssignment, CURRENT_TERM);
    const n = entry.score !== '' ? parseInt(entry.score) : null;
    const grade = n !== null ? scoreToGrade(n) : null;
    return { subj, score: entry.score, n, grade };
  }), [classId, sid, subjects, selectedAssignment, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  // All-assignment overview
  const assignmentOverview = useMemo(() => ASSIGNMENT_TYPES.map(asgn => {
    const asgnScores = subjects
      .map(subj => getGrade(classId ?? '', sid, subj, asgn, CURRENT_TERM).score)
      .filter(s => s !== '')
      .map(s => parseInt(s));
    const avg = asgnScores.length > 0
      ? Math.round(asgnScores.reduce((a, b) => a + b, 0) / asgnScores.length)
      : null;
    const grade = avg !== null ? scoreToGrade(avg) : 'N/A';
    return { asgn, avg, grade };
  }), [classId, sid, subjects, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  // Header overall avg (across all assignments)
  const overallAvg = (() => {
    const vals = assignmentOverview.filter(o => o.avg !== null).map(o => o.avg as number);
    return vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  })();

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.errorText}>Student not found.</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const attendPct = studentAttendance
    ? Math.round((studentAttendance.present / Math.max(studentAttendance.total, 1)) * 100)
    : 0;

  const callGuardian = () => {
    Linking.openURL(`tel:${profile.guardianPhone}`).catch(() =>
      Alert.alert('Error', 'Could not open phone dialer.'),
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <ArrowLeft size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Student Profile</Text>
              <Text style={styles.headerSub}>{profile.classId}</Text>
            </View>
          </View>

          {/* Avatar + name */}
          <View style={styles.avatarSection}>
            <Avatar name={profile.name} size={wp('20%')} />
            <Text style={styles.profileName}>{profile.name}</Text>
            <View style={styles.profileMeta}>
              <View style={styles.metaPill}>
                <Text style={styles.metaPillText}>Roll #{profile.roll}</Text>
              </View>
              <View style={[styles.metaPill, { backgroundColor: profile.gender === 'Male' ? 'rgba(59,130,246,0.3)' : 'rgba(236,72,153,0.3)' }]}>
                <Text style={styles.metaPillText}>
                  {profile.gender === 'Male' ? '♂' : '♀'} {profile.gender}
                </Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNum}>{attendPct}%</Text>
                <Text style={styles.statLabel}>Attendance</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCard}>
                <Text style={styles.statNum}>{overallAvg > 0 ? `${overallAvg}%` : '—'}</Text>
                <Text style={styles.statLabel}>Avg Grade</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCard}>
                <Text style={styles.statNum}>{profile.age}</Text>
                <Text style={styles.statLabel}>Age</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* ── Personal Details ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Card style={styles.detailCard}>
            <DetailRow icon={<Calendar size={wp('4.5%')} color="#059669" />} label="Date of Birth" value={profile.dob} />
            <DetailRow icon={<Droplet size={wp('4.5%')} color="#EF4444" />} label="Blood Group" value={profile.bloodGroup} />
            <DetailRow icon={<BookOpen size={wp('4.5%')} color="#3B82F6" />} label="Religion" value={profile.religion} />
            <DetailRow icon={<Heart size={wp('4.5%')} color="#8B5CF6" />} label="NHIS Number" value={profile.nhisNumber} />
            <DetailRow icon={<User size={wp('4.5%')} color="#F59E0B" />} label="Admission Year" value={profile.admissionYear} last />
          </Card>
        </View>

        {/* ── Address ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Address</Text>
          <Card style={styles.detailCard}>
            <View style={styles.addressRow}>
              <MapPin size={wp('4.5%')} color="#059669" />
              <Text style={styles.addressText}>{profile.address}</Text>
            </View>
          </Card>
        </View>

        {/* ── Guardian ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guardian / Parent</Text>
          <Card style={styles.detailCard}>
            <DetailRow icon={<User size={wp('4.5%')} color="#059669" />} label="Name" value={profile.guardianName} />
            <DetailRow icon={<Heart size={wp('4.5%')} color="#8B5CF6" />} label="Relation" value={profile.guardianRelation} />
            <DetailRow icon={<Phone size={wp('4.5%')} color="#3B82F6" />} label="Phone" value={profile.guardianPhone} last />
          </Card>
          <TouchableOpacity style={styles.callBtn} onPress={callGuardian}>
            <Phone size={wp('4.5%')} color="#FFFFFF" />
            <Text style={styles.callBtnText}>Call {profile.guardianName}</Text>
          </TouchableOpacity>
        </View>

        {/* ── Attendance Summary ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Attendance</Text>
            <View style={styles.termTabs}>
              {TERMS.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.termTab, selectedTerm === t && styles.termTabActive]}
                  onPress={() => setSelectedTerm(t)}
                >
                  <Text style={[styles.termTabText, selectedTerm === t && styles.termTabTextActive]}>
                    T{t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {studentAttendance ? (
            <Card style={styles.attendCard}>
              <View style={styles.attendStats}>
                <View style={styles.attendStat}>
                  <Text style={[styles.attendNum, { color: '#059669' }]}>{studentAttendance.present}</Text>
                  <Text style={styles.attendLabel}>Present</Text>
                </View>
                <View style={styles.attendStat}>
                  <Text style={[styles.attendNum, { color: '#EF4444' }]}>{studentAttendance.absent}</Text>
                  <Text style={styles.attendLabel}>Absent</Text>
                </View>
                <View style={styles.attendStat}>
                  <Text style={[styles.attendNum, { color: '#F59E0B' }]}>{studentAttendance.late}</Text>
                  <Text style={styles.attendLabel}>Late</Text>
                </View>
                <View style={styles.attendStat}>
                  <Text style={[styles.attendNum, { color: '#1F2937' }]}>{studentAttendance.total}</Text>
                  <Text style={styles.attendLabel}>Total</Text>
                </View>
              </View>

              {/* Progress bar */}
              <View style={styles.attendBarWrap}>
                <View style={styles.attendBar}>
                  <View style={[styles.attendFill, { width: `${attendPct}%`, backgroundColor: attendPct >= 80 ? '#059669' : attendPct >= 60 ? '#F59E0B' : '#EF4444' }]} />
                </View>
                <Text style={[
                  styles.attendPct,
                  { color: attendPct >= 80 ? '#059669' : attendPct >= 60 ? '#F59E0B' : '#EF4444' },
                ]}>{attendPct}%</Text>
              </View>
            </Card>
          ) : (
            <Card style={styles.attendCard}>
              <Text style={styles.noDataText}>No attendance data for Term {selectedTerm}</Text>
            </Card>
          )}
        </View>

        {/* ── Grades ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grades — Term {CURRENT_TERM}</Text>

          {/* Assignment type tabs */}
          <View style={styles.gradeTabBar}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gradeTabScroll}>
              {ASSIGNMENT_TYPES.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.gradeTab, selectedAssignment === t && styles.gradeTabActive]}
                  onPress={() => setSelectedAssignment(t)}
                >
                  <Text style={[styles.gradeTabText, selectedAssignment === t && styles.gradeTabTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Per-subject rows for selected assignment */}
          <Text style={styles.gradeSubSectionTitle}>{selectedAssignment} Scores</Text>
          {subjectScores.map(({ subj, score, n, grade }, idx) => {
            const cfg = grade ? (gradeConfig[grade] ?? gradeConfig['N/A']) : gradeConfig['N/A'];
            return (
              <Card key={subj} style={styles.subjectRow}>
                <View style={styles.subjectNum}>
                  <Text style={styles.subjectNumText}>{idx + 1}</Text>
                </View>
                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectName}>{subj}</Text>
                  {n !== null && (
                    <View style={styles.progressBar}>
                      <View style={[
                        styles.progressFill,
                        { width: `${Math.min(n, 100)}%`, backgroundColor: n >= 80 ? '#059669' : n >= 60 ? '#F59E0B' : '#EF4444' },
                      ]} />
                    </View>
                  )}
                </View>
                <View style={styles.scoreDisplay}>
                  <Text style={[styles.scoreValue, n !== null && styles.scoreValueFilled]}>
                    {n !== null ? String(n) : '—'}
                  </Text>
                  <Text style={styles.scoreMax}>/100</Text>
                </View>
                <View style={[styles.gradeBadge, { backgroundColor: cfg.bg }]}>
                  <Text style={[styles.gradeText, { color: cfg.text }]}>{grade ?? '—'}</Text>
                </View>
              </Card>
            );
          })}

          {/* All Assignments Overview */}
          <View style={styles.overviewSection}>
            <Text style={styles.gradeSubSectionTitle}>All Assignments Overview</Text>
            {assignmentOverview.map(({ asgn, avg, grade }) => {
              const acfg = gradeConfig[grade] ?? gradeConfig['N/A'];
              return (
                <TouchableOpacity
                  key={asgn}
                  onPress={() => setSelectedAssignment(asgn)}
                  style={[styles.overviewRow, selectedAssignment === asgn && styles.overviewRowActive]}
                >
                  <View style={styles.overviewDot} />
                  <Text style={styles.overviewLabel}>{asgn}</Text>
                  <View style={styles.overviewRight}>
                    {avg !== null && <Text style={styles.overviewScore}>{avg}%</Text>}
                    <View style={[styles.overviewBadge, { backgroundColor: acfg.bg }]}>
                      <Text style={[styles.overviewBadgeText, { color: acfg.text }]}>{grade}</Text>
                    </View>
                    <TrendingUp size={wp('3.5%')} color="#9CA3AF" />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.viewGradesBtn}
            onPress={() => router.push({
              pathname: '/(teacher)/student-grades' as any,
              params: {
                classId:        profile.classId,
                studentId:      String(profile.id),
                studentName:    profile.name,
                roll:           String(profile.roll),
                backAssignment: selectedAssignment,
              },
            })}
          >
            <ClipboardList size={wp('4.5%')} color="#059669" />
            <Text style={styles.viewGradesBtnText}>Edit Grades in Gradebook</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  icon, label, value, last = false,
}: { icon: React.ReactNode; label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.detailRow, !last && styles.detailRowBorder]}>
      <View style={styles.detailIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: hp('1%') },
  errorText: { fontSize: wp('4%'), color: '#6B7280' },
  backLink: { fontSize: wp('3.8%'), color: '#059669', fontWeight: '600' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%') },

  avatarSection: { alignItems: 'center', gap: hp('1%') },
  profileName:   { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF', marginTop: hp('0.5%') },
  profileMeta:   { flexDirection: 'row', gap: wp('2%') },
  metaPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.3%'), borderRadius: wp('3%'),
  },
  metaPillText: { fontSize: wp('3%'), color: '#FFFFFF', fontWeight: '600' },

  statsRow: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: wp('3%'),
    paddingVertical: hp('1.5%'), marginTop: hp('1%'),
  },
  statCard:    { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: 'rgba(255,255,255,0.3)' },
  statNum:     { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel:   { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  section:      { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  sectionRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1%') },
  sectionTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1%') },

  detailCard: { padding: 0 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%') },
  detailRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F0FDF4' },
  detailIcon: { width: wp('8%'), alignItems: 'center' },
  detailLabel: { fontSize: wp('2.8%'), color: '#9CA3AF', marginBottom: hp('0.2%') },
  detailValue: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },

  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%') },
  addressText: { flex: 1, fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500', lineHeight: wp('5.5%') },

  callBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'),
    backgroundColor: '#059669', borderRadius: wp('3%'),
    paddingVertical: hp('1.5%'), marginTop: hp('1%'),
  },
  callBtnText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },

  termTabs: { flexDirection: 'row', gap: wp('1.5%') },
  termTab: {
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('3%'), backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  termTabActive:     { backgroundColor: '#059669', borderColor: '#059669' },
  termTabText:       { fontSize: wp('3.2%'), color: '#374151', fontWeight: '600' },
  termTabTextActive: { color: '#FFFFFF' },

  attendCard: { padding: hp('2%') },
  attendStats: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: hp('1.5%') },
  attendStat:  { alignItems: 'center' },
  attendNum:   { fontSize: wp('5%'), fontWeight: 'bold' },
  attendLabel: { fontSize: wp('2.8%'), color: '#6B7280', marginTop: hp('0.2%') },
  attendBarWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  attendBar: { flex: 1, height: hp('1%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), overflow: 'hidden' },
  attendFill: { height: '100%', borderRadius: wp('2%') },
  attendPct:  { fontSize: wp('3.5%'), fontWeight: '700', minWidth: wp('10%'), textAlign: 'right' },
  noDataText: { fontSize: wp('3.8%'), color: '#9CA3AF', textAlign: 'center', paddingVertical: hp('1%') },

  /* Grade tabs */
  gradeTabBar: { backgroundColor: '#FFFFFF', borderRadius: wp('3%'), marginBottom: hp('1.5%'), borderWidth: 1, borderColor: '#E5E7EB' },
  gradeTabScroll: { flexDirection: 'row', paddingHorizontal: wp('2%'), gap: wp('1%') },
  gradeTab: {
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1.3%'),
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  gradeTabActive:     { borderBottomColor: '#059669' },
  gradeTabText:       { fontSize: wp('3.3%'), color: '#6B7280', fontWeight: '500' },
  gradeTabTextActive: { color: '#059669', fontWeight: '700' },
  gradeSubSectionTitle: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1%') },

  /* Subject rows */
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
  scoreDisplay: { flexDirection: 'row', alignItems: 'center' },
  scoreValue: {
    width: wp('13%'), height: hp('5%'),
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('2%'),
    textAlign: 'center', textAlignVertical: 'center',
    fontSize: wp('4%'), fontWeight: '700', color: '#9CA3AF',
    backgroundColor: '#F9FAFB',
  },
  scoreValueFilled: { borderColor: '#059669', backgroundColor: '#F0FDF4', color: '#1F2937' },
  scoreMax: { fontSize: wp('3%'), color: '#9CA3AF', marginLeft: wp('1%') },
  gradeBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%'), minWidth: wp('12%'), alignItems: 'center' },
  gradeText:  { fontSize: wp('3.2%'), fontWeight: '800' },

  /* Overview */
  overviewSection: { marginTop: hp('2%'), marginBottom: hp('1%') },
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

  viewGradesBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'),
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#059669',
    borderRadius: wp('3%'), paddingVertical: hp('1.5%'), marginTop: hp('1%'),
  },
  viewGradesBtnText: { fontSize: wp('4%'), fontWeight: '700', color: '#059669' },
});
