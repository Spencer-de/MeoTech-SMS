import { useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Mail, User, Phone, MapPin, Heart, BookOpen,
  ClipboardList, Droplet, Calendar, TrendingUp, Award,
  ChevronDown, ChevronUp, Check,
} from 'lucide-react-native';
import { Avatar } from '../../components/ui/Avatar';
import { getProfile, getProfilesByClass } from '../../data/studentProfiles';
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
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const unread = 1;

  useEffect(() => subscribe(() => setTick(t => t + 1)), []);

  const profile = getProfile(classId ?? '', Number(studentId));
  const sid = Number(studentId);
  const subjects = SUBJECTS_BY_CLASS[classId ?? ''] ?? [];

  const attendanceSummary = useCallback(() =>
    getTermSummary(classId ?? '', selectedTerm), [classId, selectedTerm]);

  const studentAttendance = attendanceSummary().students.find(
    s => s.student.id === sid,
  );

  const subjectScores = useMemo(() => subjects.map(subj => {
    const entry = getGrade(classId ?? '', sid, subj, selectedAssignment, CURRENT_TERM);
    const n = entry.score !== '' ? parseInt(entry.score) : null;
    const grade = n !== null ? scoreToGrade(n) : null;
    return { subj, score: entry.score, n, grade };
  }), [classId, sid, subjects, selectedAssignment, tick]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const overallAvg = (() => {
    const vals = assignmentOverview.filter(o => o.avg !== null).map(o => o.avg as number);
    return vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  })();

  // Class position based on overall average across all assignments & subjects
  const classPosition = useMemo(() => {
    const classProfiles = getProfilesByClass(classId ?? '');
    const ranked = classProfiles.map(p => {
      let total = 0;
      let count = 0;
      for (const subj of subjects) {
        for (const asgn of ASSIGNMENT_TYPES) {
          const s = getGrade(classId ?? '', p.id, subj, asgn, CURRENT_TERM).score;
          if (s !== '') { total += parseInt(s); count++; }
        }
      }
      return { id: p.id, avg: count > 0 ? total / count : -1 };
    })
      .filter(r => r.avg >= 0)
      .sort((a, b) => b.avg - a.avg);
    const idx = ranked.findIndex(r => r.id === sid);
    return { rank: idx >= 0 ? idx + 1 : null, total: ranked.length };
  }, [classId, sid, subjects, tick]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const ordinal = (n: number) => {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      {/* Header */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => (router.canGoBack() ? router.back() : router.push('/(teacher)' as any))}
          >
            <ArrowLeft size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Student Profile</Text>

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

        {/* Profile card with avatar */}
        <View style={styles.profileCard}>
          <View style={styles.avatarRing}>
            <Avatar
              source={profile.avatar}
              name={profile.name}
              size={wp('28%')}
              backgroundColor="#38BDF8"
            />
          </View>
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileClass}>{profile.classId}</Text>

          <View style={styles.profileMeta}>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>Roll #{profile.roll}</Text>
            </View>
            <View style={[
              styles.metaPill,
              { backgroundColor: profile.gender === 'Male' ? '#DBEAFE' : '#FCE7F3' },
            ]}>
              <Text style={[
                styles.metaPillText,
                { color: profile.gender === 'Male' ? '#2563EB' : '#DB2777' },
              ]}>
                {profile.gender === 'Male' ? '♂' : '♀'} {profile.gender}
              </Text>
            </View>
            {classPosition.rank !== null && (
              <View style={[styles.metaPill, { backgroundColor: '#FEF3C7' }]}>
                <Award size={wp('3.4%')} color="#D97706" />
                <Text style={[styles.metaPillText, { color: '#D97706', marginLeft: wp('1%') }]}>
                  {ordinal(classPosition.rank)} of {classPosition.total}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Stats card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>
              {classPosition.rank !== null ? ordinal(classPosition.rank) : '—'}
            </Text>
            <Text style={styles.statLabel}>Position</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{attendPct}%</Text>
            <Text style={styles.statLabel}>Attendance</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{overallAvg > 0 ? `${overallAvg}%` : '—'}</Text>
            <Text style={styles.statLabel}>Avg Grade</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{profile.age}</Text>
            <Text style={styles.statLabel}>Age</Text>
          </View>
        </View>

        {/* Personal Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.detailCard}>
            <DetailRow icon={<Calendar size={wp('4.5%')} color="#0369A1" />} label="Date of Birth" value={profile.dob} />
            <DetailRow icon={<Droplet size={wp('4.5%')} color="#EF4444" />} label="Blood Group" value={profile.bloodGroup} />
            <DetailRow icon={<BookOpen size={wp('4.5%')} color="#3B82F6" />} label="Religion" value={profile.religion} />
            <DetailRow icon={<Heart size={wp('4.5%')} color="#8B5CF6" />} label="NHIS Number" value={profile.nhisNumber} />
            <DetailRow icon={<User size={wp('4.5%')} color="#F59E0B" />} label="Admission Year" value={profile.admissionYear} last />
          </View>
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Address</Text>
          <View style={styles.detailCard}>
            <View style={styles.addressRow}>
              <MapPin size={wp('4.5%')} color="#0369A1" />
              <Text style={styles.addressText}>{profile.address}</Text>
            </View>
          </View>
        </View>

        {/* Guardian */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guardian / Parent</Text>
          <View style={styles.detailCard}>
            <DetailRow icon={<User size={wp('4.5%')} color="#0369A1" />} label="Name" value={profile.guardianName} />
            <DetailRow icon={<Heart size={wp('4.5%')} color="#8B5CF6" />} label="Relation" value={profile.guardianRelation} />
            <DetailRow icon={<Phone size={wp('4.5%')} color="#3B82F6" />} label="Phone" value={profile.guardianPhone} last />
          </View>
          <TouchableOpacity style={styles.callBtn} onPress={callGuardian} activeOpacity={0.85}>
            <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.callBtnInner}>
              <Phone size={wp('4.5%')} color="#FFFFFF" />
              <Text style={styles.callBtnText}>Call {profile.guardianName}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Attendance */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Attendance</Text>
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
            <View style={styles.attendCard}>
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

              <View style={styles.attendBarWrap}>
                <View style={styles.attendBar}>
                  <View style={[styles.attendFill, { width: `${attendPct}%`, backgroundColor: attendPct >= 80 ? '#059669' : attendPct >= 60 ? '#F59E0B' : '#EF4444' }]} />
                </View>
                <Text style={[
                  styles.attendPct,
                  { color: attendPct >= 80 ? '#059669' : attendPct >= 60 ? '#F59E0B' : '#EF4444' },
                ]}>{attendPct}%</Text>
              </View>
            </View>
          ) : (
            <View style={styles.attendCard}>
              <Text style={styles.noDataText}>No attendance data for Term {selectedTerm}</Text>
            </View>
          )}
        </View>

        {/* Grades */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grades — Term {CURRENT_TERM}</Text>

          {/* Assignment dropdown filter */}
          <FormDropdown
            placeholder="Assignment"
            value={selectedAssignment}
            options={ASSIGNMENT_TYPES as unknown as string[]}
            open={assignmentOpen}
            onToggle={() => setAssignmentOpen(o => !o)}
            onSelect={v => { setSelectedAssignment(v); setAssignmentOpen(false); }}
          />

          <Text style={styles.gradeSubSectionTitle}>{selectedAssignment} Scores</Text>
          {subjectScores.map(({ subj, n, grade }, idx) => {
            const cfg = grade ? (gradeConfig[grade] ?? gradeConfig['N/A']) : gradeConfig['N/A'];
            return (
              <View key={subj} style={styles.subjectRow}>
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
              </View>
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
                  activeOpacity={0.85}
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
            activeOpacity={0.85}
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
            <ClipboardList size={wp('4.5%')} color="#0369A1" />
            <Text style={styles.viewGradesBtnText}>Edit Grades in Gradebook</Text>
          </TouchableOpacity>
        </View>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: hp('1%') },
  errorText: { fontSize: wp('4%'), color: '#6B7280' },
  backLink: { fontSize: wp('3.8%'), color: '#0369A1', fontWeight: '600' },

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

  /* Profile card */
  profileCard: {
    alignItems: 'center',
    marginHorizontal: wp('4%'),
    marginTop: -hp('2%'),
    backgroundColor: '#FFFFFF',
    borderRadius: wp('5%'),
    paddingVertical: hp('2.5%'),
    paddingHorizontal: wp('4%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  avatarRing: {
    borderWidth: 3, borderColor: '#38BDF8',
    borderRadius: wp('16%'),
    padding: wp('1%'),
  },
  profileName: {
    fontSize: wp('5%'), fontWeight: '800', color: '#1F2937',
    marginTop: hp('1.2%'),
  },
  profileClass: { fontSize: wp('3.5%'), color: '#6B7280', marginTop: hp('0.3%') },
  profileMeta: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
    gap: wp('2%'), marginTop: hp('1.2%'),
  },
  metaPill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.5%'),
    borderRadius: wp('3%'),
  },
  metaPillText: { fontSize: wp('3%'), color: '#0369A1', fontWeight: '700' },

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
  statItem: { flex: 1, alignItems: 'center', paddingHorizontal: wp('1%') },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: '#E5E7EB' },
  statNum: { fontSize: wp('4.2%'), fontWeight: '800', color: '#0369A1' },
  statLabel: { fontSize: wp('2.6%'), color: '#6B7280', marginTop: hp('0.3%'), fontWeight: '600' },

  /* Section */
  section: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1%') },
  sectionTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1%') },

  /* Detail card */
  detailCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%') },
  detailRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  detailIcon: { width: wp('8%'), alignItems: 'center' },
  detailLabel: { fontSize: wp('2.8%'), color: '#9CA3AF', marginBottom: hp('0.2%') },
  detailValue: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },

  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%') },
  addressText: { flex: 1, fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500', lineHeight: wp('5.5%') },

  /* Call button */
  callBtn: { marginTop: hp('1.2%'), borderRadius: wp('3%'), overflow: 'hidden' },
  callBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'),
    paddingVertical: hp('1.5%'),
  },
  callBtnText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },

  /* Term tabs */
  termTabs: { flexDirection: 'row', gap: wp('1.5%') },
  termTab: {
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('3%'), backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E0F2FE',
  },
  termTabActive:     { backgroundColor: '#38BDF8', borderColor: '#38BDF8' },
  termTabText:       { fontSize: wp('3.2%'), color: '#374151', fontWeight: '600' },
  termTabTextActive: { color: '#FFFFFF' },

  /* Attendance card */
  attendCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: hp('1.8%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  attendStats: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: hp('1.5%') },
  attendStat:  { alignItems: 'center' },
  attendNum:   { fontSize: wp('5%'), fontWeight: '800' },
  attendLabel: { fontSize: wp('2.8%'), color: '#6B7280', marginTop: hp('0.2%') },
  attendBarWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  attendBar: { flex: 1, height: hp('1%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), overflow: 'hidden' },
  attendFill: { height: '100%', borderRadius: wp('2%') },
  attendPct:  { fontSize: wp('3.5%'), fontWeight: '700', minWidth: wp('10%'), textAlign: 'right' },
  noDataText: { fontSize: wp('3.8%'), color: '#9CA3AF', textAlign: 'center', paddingVertical: hp('1%') },

  /* Dropdown */
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.4%'),
  },
  dropdownText: { fontSize: wp('3.9%'), color: '#1F2937', fontWeight: '600' },
  dropdownPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.5%'), paddingVertical: hp('0.5%'),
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

  gradeSubSectionTitle: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937', marginTop: hp('2%'), marginBottom: hp('1%') },

  /* Subject rows */
  subjectRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginBottom: hp('1%'), padding: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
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
  scoreDisplay: { flexDirection: 'row', alignItems: 'center' },
  scoreValue: {
    width: wp('13%'), height: hp('5%'),
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('2%'),
    textAlign: 'center', textAlignVertical: 'center',
    fontSize: wp('4%'), fontWeight: '700', color: '#9CA3AF',
    backgroundColor: '#F9FAFB',
  },
  scoreValueFilled: { borderColor: '#38BDF8', backgroundColor: '#F0F9FF', color: '#0369A1' },
  scoreMax: { fontSize: wp('3%'), color: '#9CA3AF', marginLeft: wp('1%') },
  gradeBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%'), minWidth: wp('12%'), alignItems: 'center' },
  gradeText:  { fontSize: wp('3.2%'), fontWeight: '800' },

  /* Overview */
  overviewSection: { marginTop: hp('1.5%'), marginBottom: hp('1%') },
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

  viewGradesBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'),
    backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#38BDF8',
    borderRadius: wp('3%'), paddingVertical: hp('1.5%'), marginTop: hp('1.5%'),
  },
  viewGradesBtnText: { fontSize: wp('4%'), fontWeight: '700', color: '#0369A1' },
});
