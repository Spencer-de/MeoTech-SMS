import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, Save, ChevronLeft, ChevronRight,
  ChevronDown, ChevronUp, Check,
} from 'lucide-react-native';
import { Avatar } from '../../components/ui/Avatar';
import {
  AttendanceStatus, Student,
  getStudents, getAttendance, saveAttendance, getTermSummary,
  DAYS, TERMS, CURRENT_TERM, CURRENT_WEEK, TERM_WEEKS,
  CLASS_STUDENTS,
} from '../../data/attendanceStore';

const CLASSES = Object.keys(CLASS_STUDENTS);
const WEEKS = Array.from({ length: TERM_WEEKS }, (_, i) => i + 1);

const statusConfig = {
  present: { label: 'P', color: '#059669', bg: '#D1FAE5', border: '#059669' },
  absent:  { label: 'A', color: '#DC2626', bg: '#FEE2E2', border: '#DC2626' },
  late:    { label: 'L', color: '#D97706', bg: '#FEF3C7', border: '#D97706' },
};

export default function AttendanceScreen() {
  const [activeTab,      setActiveTab]      = useState<'mark' | 'summary'>('mark');
  const [selectedDay,    setSelectedDay]    = useState('Mon');
  const [selectedClass,  setSelectedClass]  = useState('Primary 4A');
  const [selectedTerm,   setSelectedTerm]   = useState(CURRENT_TERM);
  const [week,           setWeek]           = useState(CURRENT_WEEK);
  const [attendance,     setAttendance]     = useState<Record<number, AttendanceStatus>>({});
  const [students,       setStudents]       = useState<Student[]>([]);
  const [openDropdown,   setOpenDropdown]   = useState<null | 'class' | 'week' | 'term'>(null);
  const unread = 1;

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

  const dayIdx = DAYS.indexOf(selectedDay);
  const goPrevDay = () => setSelectedDay(DAYS[(dayIdx - 1 + DAYS.length) % DAYS.length]);
  const goNextDay = () => setSelectedDay(DAYS[(dayIdx + 1) % DAYS.length]);

  const weekState = week < CURRENT_WEEK ? 'Previous' : week === CURRENT_WEEK ? 'Current' : 'Future';

  const summary = getTermSummary(selectedClass, selectedTerm);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      {/* ── Header ── */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)' as any)}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Attendance</Text>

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

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {(['mark', 'summary'] as const).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, activeTab === t && styles.tabActive]}
            onPress={() => { setActiveTab(t); setOpenDropdown(null); }}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
              {t === 'mark' ? 'Mark Attendance' : 'Term Summary'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('5%') }}>

        {/* ════════ MARK TAB ════════ */}
        {activeTab === 'mark' && (
          <>
            {/* Filter dropdowns */}
            <View style={styles.filterGrid}>
              <View style={styles.dropdownWrap}>
                <FormDropdown
                  placeholder="Class"
                  value={selectedClass}
                  options={CLASSES}
                  open={openDropdown === 'class'}
                  onToggle={() => setOpenDropdown(openDropdown === 'class' ? null : 'class')}
                  onSelect={v => { setSelectedClass(v); setOpenDropdown(null); }}
                />
              </View>
              <View style={styles.dropdownWrap}>
                <FormDropdown
                  placeholder="Week"
                  value={`Week ${week}`}
                  options={WEEKS.map(w => `Week ${w}`)}
                  open={openDropdown === 'week'}
                  onToggle={() => setOpenDropdown(openDropdown === 'week' ? null : 'week')}
                  onSelect={v => { setWeek(parseInt(v.replace('Week ', ''))); setOpenDropdown(null); }}
                />
              </View>
            </View>

            {/* Current/Previous pill */}
            <View style={styles.statusRow}>
              <TouchableOpacity
                style={styles.statusPill}
                activeOpacity={0.8}
                onPress={() => setWeek(CURRENT_WEEK)}
              >
                <Text style={styles.statusText}>{weekState}</Text>
              </TouchableOpacity>
            </View>

            {/* Day pager */}
            <View style={styles.pagerRow}>
              <TouchableOpacity style={styles.arrowBtn} onPress={goPrevDay} activeOpacity={0.7}>
                <ChevronLeft size={wp('6%')} color="#6B7280" />
              </TouchableOpacity>
              <View style={styles.pagerCenter}>
                <Text style={styles.pagerDay}>{selectedDay}</Text>
                <View style={styles.dotsRow}>
                  {DAYS.map((_, i) => (
                    <View key={i} style={[styles.dot, i === dayIdx && styles.dotActive]} />
                  ))}
                </View>
              </View>
              <TouchableOpacity style={styles.arrowBtn} onPress={goNextDay} activeOpacity={0.7}>
                <ChevronRight size={wp('6%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Stats card */}
            <View style={styles.statsCard}>
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: '#059669' }]}>{counts.present}</Text>
                <Text style={styles.statLabel}>Present</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: '#DC2626' }]}>{counts.absent}</Text>
                <Text style={styles.statLabel}>Absent</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: '#D97706' }]}>{counts.late}</Text>
                <Text style={styles.statLabel}>Late</Text>
              </View>
            </View>

            {/* Student list */}
            <View style={styles.listSection}>
              <Text style={styles.sectionTitle}>Students ({students.length})</Text>
              {students.map(s => {
                const status = attendance[s.id] ?? null;
                return (
                  <View key={s.id} style={[
                    styles.studentCard,
                    status === 'present' && styles.cardPresent,
                    status === 'absent'  && styles.cardAbsent,
                    status === 'late'    && styles.cardLate,
                  ]}>
                    <View style={styles.studentRow}>
                      <Avatar name={s.name} size={wp('11%')} backgroundColor="#38BDF8" />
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
                            <View style={[styles.statusBadge, { backgroundColor: statusConfig[status].bg }]}>
                              <Text style={[styles.statusBadgeText, { color: statusConfig[status].color }]}>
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
                  </View>
                );
              })}
            </View>

            {/* Save Button */}
            <View style={{ paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') }}>
              <TouchableOpacity style={styles.saveBtn} activeOpacity={0.85} onPress={handleSave}>
                <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.saveBtnInner}>
                  <Save size={wp('5%')} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Save Attendance</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* ════════ SUMMARY TAB ════════ */}
        {activeTab === 'summary' && (
          <>
            {/* Filter dropdowns */}
            <View style={styles.filterGrid}>
              <View style={styles.dropdownWrap}>
                <FormDropdown
                  placeholder="Class"
                  value={selectedClass}
                  options={CLASSES}
                  open={openDropdown === 'class'}
                  onToggle={() => setOpenDropdown(openDropdown === 'class' ? null : 'class')}
                  onSelect={v => { setSelectedClass(v); setOpenDropdown(null); }}
                />
              </View>
              <View style={styles.dropdownWrap}>
                <FormDropdown
                  placeholder="Term"
                  value={`Term ${selectedTerm}`}
                  options={TERMS.map(t => `Term ${t}`)}
                  open={openDropdown === 'term'}
                  onToggle={() => setOpenDropdown(openDropdown === 'term' ? null : 'term')}
                  onSelect={v => { setSelectedTerm(parseInt(v.replace('Term ', ''))); setOpenDropdown(null); }}
                />
              </View>
            </View>

            {/* Overall stats card */}
            <View style={styles.statsCard}>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{summary.totalSessions}</Text>
                <Text style={styles.statLabel}>Sessions</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{summary.male.pct}%</Text>
                <Text style={styles.statLabel}>Male Att.</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{summary.female.pct}%</Text>
                <Text style={styles.statLabel}>Female Att.</Text>
              </View>
            </View>

            {/* Gender breakdown */}
            <View style={styles.listSection}>
              <Text style={styles.sectionTitle}>Gender Breakdown</Text>
              <View style={styles.genderCards}>
                <View style={[styles.genderCard, { borderTopColor: '#2563EB', borderTopWidth: wp('1%') }]}>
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
                  <View style={styles.attBar}>
                    <View style={[styles.attBarFill, { width: `${summary.male.pct}%`, backgroundColor: '#2563EB' }]} />
                  </View>
                </View>

                <View style={[styles.genderCard, { borderTopColor: '#DC2626', borderTopWidth: wp('1%') }]}>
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
                </View>
              </View>
            </View>

            {/* Per-student records */}
            <View style={styles.listSection}>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.sectionTitle, { flex: 1, marginBottom: 0 }]}>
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
                  <View key={ss.student.id} style={styles.summaryStudentCard}>
                    <View style={styles.summaryStudentRow}>
                      <View style={styles.rankBubble}>
                        <Text style={styles.rankText}>{idx + 1}</Text>
                      </View>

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
                        {ss.total > 0 && (
                          <View style={styles.miniBar}>
                            <View style={[styles.miniBarSeg, { flex: ss.present, backgroundColor: '#059669' }]} />
                            <View style={[styles.miniBarSeg, { flex: ss.absent,  backgroundColor: '#EF4444' }]} />
                            <View style={[styles.miniBarSeg, { flex: ss.late,    backgroundColor: '#F59E0B' }]} />
                          </View>
                        )}
                      </View>

                      <View style={styles.countGroup}>
                        <Text style={[styles.countNum, { color: '#059669' }]}>{ss.present}</Text>
                        <Text style={[styles.countNum, { color: '#DC2626' }]}>{ss.absent}</Text>
                        <Text style={[styles.countNum, { color: '#D97706' }]}>{ss.late}</Text>
                      </View>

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
                  </View>
                ))
              }
            </View>
          </>
        )}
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
          <ScrollView style={{ maxHeight: hp('35%') }} nestedScrollEnabled>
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
          </ScrollView>
        </View>
      )}
    </View>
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

  /* Tab bar */
  tabBar: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tab:           { flex: 1, alignItems: 'center', paddingVertical: hp('1.5%'), borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive:     { borderBottomColor: '#38BDF8' },
  tabText:       { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  tabTextActive: { color: '#0369A1', fontWeight: '700' },

  /* Filter grid */
  filterGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: wp('4%'), paddingTop: hp('2%'),
    gap: wp('3%') as any,
    alignItems: 'flex-start',
  },
  dropdownWrap: { width: '48%' },
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  dropdownText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '600' },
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
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.1%'),
  },
  dropdownItemActive: { backgroundColor: '#E0F2FE' },
  dropdownItemText: { fontSize: wp('3.6%'), color: '#1F2937' },
  dropdownItemTextActive: { color: '#0369A1', fontWeight: '700' },

  /* Status pill (Current/Previous/Future) */
  statusRow: { alignItems: 'center', paddingTop: hp('2%') },
  statusPill: {
    paddingHorizontal: wp('5%'), paddingVertical: hp('1%'),
    borderRadius: wp('2%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  statusText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  /* Day pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('8%'), paddingTop: hp('2.5%'),
  },
  arrowBtn: { padding: wp('1.5%') },
  pagerCenter: { alignItems: 'center', gap: hp('0.6%') },
  pagerDay: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },
  dotsRow: { flexDirection: 'row', gap: wp('1.5%') },
  dot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#D1D5DB' },
  dotActive: { backgroundColor: '#38BDF8', width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%') },

  /* Stats card */
  statsCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: wp('4%'), marginTop: hp('2.5%'),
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

  /* List section */
  listSection: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1%') },

  /* Student card */
  studentCard: {
    marginTop: hp('1.2%'), padding: hp('1.6%'),
    borderRadius: wp('4%'), borderLeftWidth: wp('1%'), borderLeftColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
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
  statusBadge: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('2%') },
  statusBadgeText: { fontSize: wp('2.8%'), fontWeight: '700' },
  toggleGroup: { flexDirection: 'row', gap: wp('1.5%') },
  toggleBtn: {
    width: wp('8.5%'), height: wp('8.5%'), borderRadius: wp('2.5%'),
    backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  toggleText: { fontSize: wp('3.2%'), fontWeight: '800', color: '#9CA3AF' },

  /* Save */
  saveBtn: { borderRadius: wp('4%'), overflow: 'hidden' },
  saveBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2.5%'), paddingVertical: hp('2%'),
  },
  saveBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },

  /* Gender cards */
  genderCards: { flexDirection: 'row', gap: wp('3%') },
  genderCard:  {
    flex: 1, padding: hp('1.5%'), borderRadius: wp('4%'),
    backgroundColor: '#FFFFFF',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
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

  summaryStudentCard: {
    marginTop: hp('1%'), padding: hp('1.3%'), borderRadius: wp('3.5%'),
    backgroundColor: '#FFFFFF',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  summaryStudentRow:  { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  rankBubble: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  rankText:    { fontSize: wp('3%'), fontWeight: '800', color: '#0369A1' },
  summaryStudentInfo: { flex: 1 },
  miniBar: { flexDirection: 'row', height: hp('0.6%'), borderRadius: wp('1%'), overflow: 'hidden', marginTop: hp('0.4%') },
  miniBarSeg: { height: '100%' },

  countGroup: { flexDirection: 'row', gap: wp('2%') },
  countNum:   { fontSize: wp('3.2%'), fontWeight: '800', width: wp('6%'), textAlign: 'center' },
  pctBadge:   { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'), borderRadius: wp('2%'), minWidth: wp('13%'), alignItems: 'center' },
  pctText:    { fontSize: wp('3.2%'), fontWeight: '800' },
});
