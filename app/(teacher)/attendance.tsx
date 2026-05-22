import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  UserCheck, CheckCircle2, XCircle, Clock, Save,
  ChevronLeft, ChevronRight,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import {
  AttendanceStatus, Student,
  getStudents, getAttendance, saveAttendance, getTermSummary,
  DAYS, TERMS, CURRENT_TERM, CURRENT_WEEK, TERM_WEEKS,
  CLASS_STUDENTS,
} from '../../data/attendanceStore';

const CLASSES = Object.keys(CLASS_STUDENTS);

const statusConfig = {
  present: { label: 'P', color: '#059669', bg: '#D1FAE5', border: '#059669', icon: CheckCircle2 },
  absent:  { label: 'A', color: '#DC2626', bg: '#FEE2E2', border: '#DC2626', icon: XCircle     },
  late:    { label: 'L', color: '#D97706', bg: '#FEF3C7', border: '#D97706', icon: Clock        },
};

export default function AttendanceScreen() {
  const [activeTab,      setActiveTab]      = useState<'mark' | 'summary'>('mark');
  const [selectedDay,    setSelectedDay]    = useState('Mon');
  const [selectedClass,  setSelectedClass]  = useState('Primary 4A');
  const [selectedTerm,   setSelectedTerm]   = useState(CURRENT_TERM);
  const [week,           setWeek]           = useState(CURRENT_WEEK);
  const [attendance,     setAttendance]     = useState<Record<number, AttendanceStatus>>({});
  const [students,       setStudents]       = useState<Student[]>([]);

  // Reload students & attendance whenever class/day/week/term changes
  useEffect(() => {
    const studs = getStudents(selectedClass);
    setStudents(studs);
    setAttendance(getAttendance(selectedClass, selectedDay, week, CURRENT_TERM));
  }, [selectedClass, selectedDay, week]);

  const setStatus = (id: number, status: AttendanceStatus) =>
    setAttendance(prev => ({ ...prev, [id]: status }));

  const counts = {
    present: Object.values(attendance).filter(v => v === 'present').length,
    absent:  Object.values(attendance).filter(v => v === 'absent').length,
    late:    Object.values(attendance).filter(v => v === 'late').length,
  };

  const handleSave = () => {
    const unmarked = students.filter(s => !attendance[s.id]);
    if (unmarked.length > 0) {
      Alert.alert(
        'Unmarked Students',
        `${unmarked.length} student(s) have no status. Mark them before saving.`,
        [
          { text: 'Mark All Present', onPress: () => {
            const filled = { ...attendance };
            unmarked.forEach(s => { filled[s.id] = 'present'; });
            setAttendance(filled);
            saveAttendance(selectedClass, selectedDay, week, CURRENT_TERM, filled);
            Alert.alert('Saved', `Attendance for ${selectedClass} – ${selectedDay}, Week ${week} saved.`);
          }},
          { text: 'Review', style: 'cancel' },
        ]
      );
      return;
    }
    saveAttendance(selectedClass, selectedDay, week, CURRENT_TERM, attendance);
    Alert.alert('Saved', `Attendance for ${selectedClass} – ${selectedDay}, Week ${week} saved.`);
  };

  // ── Term summary data ────────────────────────────────────────────────
  const summary = getTermSummary(selectedClass, selectedTerm);

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerIconWrap}>
            <UserCheck size={wp('6%')} color="#FFFFFF" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Attendance</Text>
            <Text style={styles.headerSub}>{selectedClass} · {selectedDay} · Week {week}</Text>
          </View>
        </View>

        {/* Stats */}
        {activeTab === 'mark' ? (
          <View style={styles.summaryRow}>
            {(['present', 'absent', 'late'] as const).map(s => (
              <View key={s} style={styles.summaryCard}>
                <Text style={styles.summaryNum}>{counts[s]}</Text>
                <Text style={styles.summaryLabel}>{s.charAt(0).toUpperCase() + s.slice(1)}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryNum}>{summary.totalSessions}</Text>
              <Text style={styles.summaryLabel}>Sessions</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryNum}>{summary.male.pct}%</Text>
              <Text style={styles.summaryLabel}>Male Att.</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryNum}>{summary.female.pct}%</Text>
              <Text style={styles.summaryLabel}>Female Att.</Text>
            </View>
          </View>
        )}
      </LinearGradient>

      {/* ── Tab bar ── */}
      <View style={styles.tabBar}>
        {(['mark', 'summary'] as const).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, activeTab === t && styles.tabActive]}
            onPress={() => setActiveTab(t)}
          >
            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
              {t === 'mark' ? 'Mark Attendance' : 'Term Summary'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ════════ MARK TAB ════════ */}
        {activeTab === 'mark' && (
          <>
            {/* Day Selector */}
            <View style={styles.selectorSection}>
              <Text style={styles.sectionTitle}>Select Day</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {DAYS.map(d => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.chip, selectedDay === d && styles.chipActive]}
                    onPress={() => setSelectedDay(d)}
                  >
                    <Text style={[styles.chipText, selectedDay === d && styles.chipTextActive]}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Class Selector */}
            <View style={styles.selectorSection}>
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

            {/* Week Navigator */}
            <View style={styles.selectorSection}>
              <View style={styles.weekRow}>
                <TouchableOpacity
                  style={[styles.weekArrow, week <= 1 && styles.weekArrowDisabled]}
                  onPress={() => setWeek(w => Math.max(1, w - 1))}
                  disabled={week <= 1}
                >
                  <ChevronLeft size={wp('5%')} color={week <= 1 ? '#D1D5DB' : '#059669'} />
                </TouchableOpacity>
                <View style={styles.weekLabel}>
                  <Text style={styles.weekLabelText}>Week {week} · Term {CURRENT_TERM}</Text>
                  <Text style={styles.weekSubText}>{week < CURRENT_WEEK ? 'Past' : week === CURRENT_WEEK ? 'Current' : 'Future'}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.weekArrow, week >= TERM_WEEKS && styles.weekArrowDisabled]}
                  onPress={() => setWeek(w => Math.min(TERM_WEEKS, w + 1))}
                  disabled={week >= TERM_WEEKS}
                >
                  <ChevronRight size={wp('5%')} color={week >= TERM_WEEKS ? '#D1D5DB' : '#059669'} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Student List */}
            <View style={styles.listSection}>
              <Text style={styles.sectionTitle}>Students ({students.length})</Text>
              {students.map(s => {
                const status = attendance[s.id] ?? null;
                return (
                  <Card key={s.id} style={[
                    styles.studentCard,
                    status === 'present' && styles.cardPresent,
                    status === 'absent'  && styles.cardAbsent,
                    status === 'late'    && styles.cardLate,
                  ]}>
                    <View style={styles.studentRow}>
                      <Avatar name={s.name} size={wp('11%')} backgroundColor="#059669" />
                      <View style={styles.studentMeta}>
                        <View style={styles.nameRow}>
                          <Text style={styles.studentName}>{s.name}</Text>
                          <View style={[
                            styles.genderPill,
                            { backgroundColor: s.gender === 'Male' ? '#DBEAFE' : '#FEE2E2' },
                          ]}>
                            <Text style={[
                              styles.genderText,
                              { color: s.gender === 'Male' ? '#2563EB' : '#DC2626' },
                            ]}>
                              {s.gender === 'Male' ? '♂' : '♀'}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.rollRow}>
                          <Text style={styles.studentRoll}>Roll #{s.roll}</Text>
                          {status && (
                            <View style={[styles.statusPill, { backgroundColor: statusConfig[status].bg }]}>
                              <Text style={[styles.statusPillText, { color: statusConfig[status].color }]}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                      <View style={styles.toggleGroup}>
                        {(['present', 'absent', 'late'] as const).map(st => {
                          const active = attendance[s.id] === st;
                          return (
                            <TouchableOpacity
                              key={st}
                              style={[
                                styles.toggleBtn,
                                active && { backgroundColor: statusConfig[st].bg, borderColor: statusConfig[st].border },
                              ]}
                              onPress={() => setStatus(s.id, st)}
                            >
                              <Text style={[styles.toggleText, active && { color: statusConfig[st].color }]}>
                                {statusConfig[st].label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.saveBtn} activeOpacity={0.85} onPress={handleSave}>
              <LinearGradient colors={['#059669', '#047857']} style={styles.saveBtnInner}>
                <Save size={wp('5%')} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save Attendance</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        )}

        {/* ════════ SUMMARY TAB ════════ */}
        {activeTab === 'summary' && (
          <>
            {/* Class Selector */}
            <View style={styles.selectorSection}>
              <Text style={styles.sectionTitle}>Class</Text>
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

            {/* Term Selector */}
            <View style={styles.selectorSection}>
              <Text style={styles.sectionTitle}>Term</Text>
              <View style={styles.chipRow}>
                {TERMS.map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.chip, selectedTerm === t && styles.chipActive]}
                    onPress={() => setSelectedTerm(t)}
                  >
                    <Text style={[styles.chipText, selectedTerm === t && styles.chipTextActive]}>Term {t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Gender Breakdown */}
            <View style={styles.selectorSection}>
              <Text style={styles.sectionTitle}>Gender Breakdown</Text>
              <View style={styles.genderCards}>
                {/* Male */}
                <Card style={[styles.genderCard, { borderTopColor: '#2563EB', borderTopWidth: wp('1%') }]}>
                  <View style={styles.genderCardHeader}>
                    <View style={[styles.genderIcon, { backgroundColor: '#DBEAFE' }]}>
                      <Text style={[styles.genderIconText, { color: '#2563EB' }]}>♂</Text>
                    </View>
                    <View>
                      <Text style={styles.genderCardTitle}>Male</Text>
                      <Text style={[styles.genderPct, { color: '#2563EB' }]}>{summary.male.pct}%</Text>
                    </View>
                  </View>
                  <View style={styles.genderStats}>
                    <View style={styles.genderStat}>
                      <Text style={[styles.genderStatNum, { color: '#059669' }]}>{summary.male.present}</Text>
                      <Text style={styles.genderStatLabel}>Present</Text>
                    </View>
                    <View style={styles.genderStat}>
                      <Text style={[styles.genderStatNum, { color: '#DC2626' }]}>{summary.male.absent}</Text>
                      <Text style={styles.genderStatLabel}>Absent</Text>
                    </View>
                    <View style={styles.genderStat}>
                      <Text style={[styles.genderStatNum, { color: '#D97706' }]}>{summary.male.late}</Text>
                      <Text style={styles.genderStatLabel}>Late</Text>
                    </View>
                  </View>
                  {/* Attendance bar */}
                  <View style={styles.attBar}>
                    <View style={[styles.attBarFill, { width: `${summary.male.pct}%`, backgroundColor: '#2563EB' }]} />
                  </View>
                </Card>

                {/* Female */}
                <Card style={[styles.genderCard, { borderTopColor: '#DC2626', borderTopWidth: wp('1%') }]}>
                  <View style={styles.genderCardHeader}>
                    <View style={[styles.genderIcon, { backgroundColor: '#FEE2E2' }]}>
                      <Text style={[styles.genderIconText, { color: '#DC2626' }]}>♀</Text>
                    </View>
                    <View>
                      <Text style={styles.genderCardTitle}>Female</Text>
                      <Text style={[styles.genderPct, { color: '#DC2626' }]}>{summary.female.pct}%</Text>
                    </View>
                  </View>
                  <View style={styles.genderStats}>
                    <View style={styles.genderStat}>
                      <Text style={[styles.genderStatNum, { color: '#059669' }]}>{summary.female.present}</Text>
                      <Text style={styles.genderStatLabel}>Present</Text>
                    </View>
                    <View style={styles.genderStat}>
                      <Text style={[styles.genderStatNum, { color: '#DC2626' }]}>{summary.female.absent}</Text>
                      <Text style={styles.genderStatLabel}>Absent</Text>
                    </View>
                    <View style={styles.genderStat}>
                      <Text style={[styles.genderStatNum, { color: '#D97706' }]}>{summary.female.late}</Text>
                      <Text style={styles.genderStatLabel}>Late</Text>
                    </View>
                  </View>
                  <View style={styles.attBar}>
                    <View style={[styles.attBarFill, { width: `${summary.female.pct}%`, backgroundColor: '#DC2626' }]} />
                  </View>
                </Card>
              </View>
            </View>

            {/* Per-student table */}
            <View style={styles.listSection}>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.sectionTitle, { flex: 1 }]}>
                  Student Records · Term {selectedTerm}
                </Text>
                <View style={styles.tableLegend}>
                  <View style={[styles.legendDot, { backgroundColor: '#059669' }]} />
                  <Text style={styles.legendText}>P</Text>
                  <View style={[styles.legendDot, { backgroundColor: '#DC2626' }]} />
                  <Text style={styles.legendText}>A</Text>
                  <View style={[styles.legendDot, { backgroundColor: '#D97706' }]} />
                  <Text style={styles.legendText}>L</Text>
                </View>
              </View>

              {summary.students
                .slice()
                .sort((a, b) => b.pct - a.pct)
                .map((ss, idx) => (
                  <Card key={ss.student.id} style={styles.summaryStudentCard}>
                    <View style={styles.summaryStudentRow}>
                      {/* Rank */}
                      <View style={styles.rankBubble}>
                        <Text style={styles.rankText}>{idx + 1}</Text>
                      </View>

                      {/* Name + gender */}
                      <View style={styles.summaryStudentInfo}>
                        <View style={styles.nameRow}>
                          <Text style={styles.studentName}>{ss.student.name}</Text>
                          <View style={[
                            styles.genderPill,
                            { backgroundColor: ss.student.gender === 'Male' ? '#DBEAFE' : '#FEE2E2' },
                          ]}>
                            <Text style={[
                              styles.genderText,
                              { color: ss.student.gender === 'Male' ? '#2563EB' : '#DC2626' },
                            ]}>
                              {ss.student.gender === 'Male' ? '♂' : '♀'}
                            </Text>
                          </View>
                        </View>
                        {/* Mini bar */}
                        {ss.total > 0 && (
                          <View style={styles.miniBar}>
                            <View style={[styles.miniBarSeg, { flex: ss.present, backgroundColor: '#059669' }]} />
                            <View style={[styles.miniBarSeg, { flex: ss.absent,  backgroundColor: '#EF4444' }]} />
                            <View style={[styles.miniBarSeg, { flex: ss.late,    backgroundColor: '#F59E0B' }]} />
                          </View>
                        )}
                      </View>

                      {/* Counts */}
                      <View style={styles.countGroup}>
                        <Text style={[styles.countNum, { color: '#059669' }]}>{ss.present}</Text>
                        <Text style={[styles.countNum, { color: '#DC2626' }]}>{ss.absent}</Text>
                        <Text style={[styles.countNum, { color: '#D97706' }]}>{ss.late}</Text>
                      </View>

                      {/* % badge */}
                      <View style={[
                        styles.pctBadge,
                        { backgroundColor: ss.pct >= 80 ? '#D1FAE5' : ss.pct >= 60 ? '#FEF3C7' : '#FEE2E2' },
                      ]}>
                        <Text style={[
                          styles.pctText,
                          { color: ss.pct >= 80 ? '#059669' : ss.pct >= 60 ? '#D97706' : '#DC2626' },
                        ]}>
                          {ss.pct}%
                        </Text>
                      </View>
                    </View>
                  </Card>
                ))
              }
            </View>
          </>
        )}

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  /* Header */
  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2.5%') },
  headerIconWrap: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTextWrap: { flex: 1 },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%') },
  summaryRow: { flexDirection: 'row', gap: wp('3%') },
  summaryCard: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: wp('3%'), paddingVertical: hp('1.2%'), alignItems: 'center',
  },
  summaryNum:   { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  summaryLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  /* Tab bar */
  tabBar: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tab:           { flex: 1, alignItems: 'center', paddingVertical: hp('1.5%'), borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive:     { borderBottomColor: '#059669' },
  tabText:       { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  tabTextActive: { color: '#059669', fontWeight: '700' },

  /* Selectors */
  selectorSection: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  sectionTitle:    { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1%') },
  chipRow:         { flexDirection: 'row', gap: wp('2%'), flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'), backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  chipActive:     { backgroundColor: '#059669', borderColor: '#059669' },
  chipText:       { fontSize: wp('3.5%'), color: '#374151', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  /* Week navigator */
  weekRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    borderWidth: 1, borderColor: '#D1FAE5', paddingVertical: hp('1%'),
  },
  weekArrow:         { flex: 1, alignItems: 'center', paddingVertical: hp('0.5%') },
  weekArrowDisabled: { opacity: 0.4 },
  weekLabel:         { flex: 2, alignItems: 'center' },
  weekLabelText:     { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  weekSubText:       { fontSize: wp('3%'), color: '#6B7280', marginTop: hp('0.2%') },

  /* Student list */
  listSection: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  studentCard: {
    marginTop: hp('1.2%'), padding: hp('1.6%'),
    borderRadius: wp('4%'), borderLeftWidth: wp('1%'), borderLeftColor: '#E5E7EB',
  },
  cardPresent: { borderLeftColor: '#059669' },
  cardAbsent:  { borderLeftColor: '#DC2626' },
  cardLate:    { borderLeftColor: '#D97706' },
  studentRow:  { flexDirection: 'row', alignItems: 'center' },
  studentMeta: { flex: 1, marginLeft: wp('3%') },
  nameRow:     { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  studentName: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  genderPill:  { paddingHorizontal: wp('1.5%'), paddingVertical: hp('0.1%'), borderRadius: wp('1.5%') },
  genderText:  { fontSize: wp('3.2%'), fontWeight: '700' },
  rollRow:     { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginTop: hp('0.3%') },
  studentRoll: { fontSize: wp('3.2%'), color: '#6B7280' },
  statusPill:  { paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('2%') },
  statusPillText: { fontSize: wp('2.8%'), fontWeight: '700' },
  toggleGroup: { flexDirection: 'row', gap: wp('1.5%') },
  toggleBtn: {
    width: wp('8.5%'), height: wp('8.5%'), borderRadius: wp('2.5%'),
    backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  toggleText: { fontSize: wp('3.2%'), fontWeight: '800', color: '#9CA3AF' },

  /* Save */
  saveBtn: { marginHorizontal: wp('4%'), marginTop: hp('3%'), borderRadius: wp('4%'), overflow: 'hidden' },
  saveBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2.5%'), paddingVertical: hp('2%'),
  },
  saveBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },

  /* Gender cards */
  genderCards: { flexDirection: 'row', gap: wp('3%') },
  genderCard:  { flex: 1, padding: hp('1.5%'), borderRadius: wp('4%') },
  genderCardHeader: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'), marginBottom: hp('1%') },
  genderIcon: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  genderIconText: { fontSize: wp('5%'), fontWeight: '800' },
  genderCardTitle: { fontSize: wp('3.5%'), fontWeight: '700', color: '#1F2937' },
  genderPct: { fontSize: wp('5%'), fontWeight: '800' },
  genderStats: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: hp('1%') },
  genderStat:  { alignItems: 'center' },
  genderStatNum:   { fontSize: wp('4.5%'), fontWeight: '800' },
  genderStatLabel: { fontSize: wp('2.8%'), color: '#6B7280', marginTop: hp('0.2%') },
  attBar: {
    height: hp('0.8%'), backgroundColor: '#E5E7EB',
    borderRadius: wp('2%'), overflow: 'hidden',
  },
  attBarFill: { height: '100%', borderRadius: wp('2%') },

  /* Summary table */
  tableHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: hp('0.5%') },
  tableLegend:    { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  legendDot:      { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%') },
  legendText:     { fontSize: wp('3%'), color: '#6B7280', fontWeight: '600' },

  summaryStudentCard: { marginTop: hp('1%'), padding: hp('1.3%'), borderRadius: wp('3.5%') },
  summaryStudentRow:  { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  rankBubble: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  rankText:    { fontSize: wp('3%'), fontWeight: '800', color: '#059669' },
  summaryStudentInfo: { flex: 1 },
  miniBar: { flexDirection: 'row', height: hp('0.6%'), borderRadius: wp('1%'), overflow: 'hidden', marginTop: hp('0.4%') },
  miniBarSeg: { height: '100%' },

  countGroup: { flexDirection: 'row', gap: wp('2%') },
  countNum:   { fontSize: wp('3.2%'), fontWeight: '800', width: wp('6%'), textAlign: 'center' },
  pctBadge:   { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'), borderRadius: wp('2%'), minWidth: wp('13%'), alignItems: 'center' },
  pctText:    { fontSize: wp('3.2%'), fontWeight: '800' },
});
