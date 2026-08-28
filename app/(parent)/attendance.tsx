import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronLeft, ChevronRight, Check, X, CalendarDays,
} from 'lucide-react-native';
import { DonutChart } from '../../components/ui/DonutChart';
import { getActiveChild, subscribe, type Child } from '../../data/childrenStore';
import {
  getStatutoryToday, getLessonsToday, getLessonYear, getMonths, getYear,
  ATTENDANCE_COLORS, STATUTORY_CATEGORIES, LESSON_CATEGORIES,
  type AttendanceCategory, type AbsenceDetail,
} from '../../data/attendanceRecordStore';

const ORANGE = '#E8A33D';
const ORANGE_DARK = '#DE942B';
const PAGE_BG = '#EEF2F7';

const PAGES = [
  'Attendance Today',
  'Lesson Academic Year',
  'Statutory Month',
  'Statutory Academic Year',
] as const;

export default function ParentAttendanceScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [page, setPage] = useState(0);
  const [monthIndex, setMonthIndex] = useState(0);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const statutory  = useMemo(() => getStatutoryToday(child.id), [child.id]);
  const lessons    = useMemo(() => getLessonsToday(child.id), [child.id]);
  const lessonYear = useMemo(() => getLessonYear(child.id), [child.id]);
  const months     = useMemo(() => getMonths(child.id), [child.id]);
  const year       = useMemo(() => getYear(child.id), [child.id]);

  // Parent-reported absences show alongside the school's own year records
  const yearAbsences: AbsenceDetail[] = useMemo(() => [
    ...year.absences,
    ...child.absences.map((a, i) => ({
      id: `reported-${i}`,
      description: a.reason,
      date: a.date,
      type: 'Absent',
      period: 'Reported by parent',
    })),
  ], [year.absences, child.absences]);

  useEffect(() => { setMonthIndex(0); }, [child.id]);

  const month = months[Math.min(monthIndex, Math.max(months.length - 1, 0))];
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const prevPage = () => setPage(p => (p - 1 + PAGES.length) % PAGES.length);
  const nextPage = () => setPage(p => (p + 1) % PAGES.length);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Orange header with angled base ── */}
      <LinearGradient colors={[ORANGE, ORANGE_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(parent)/messages' as any)}
          >
            <Mail size={wp('7%')} color="#FFFFFF" />
            {unread > 0 && (
              <View style={styles.mailBadge}>
                <Text style={styles.mailBadgeText}>{unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.headerWedge} pointerEvents="none" />
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp('5%') }}
      >
        {/* ── Pager head ── */}
        <View style={styles.pagerRow}>
          <TouchableOpacity onPress={prevPage} hitSlop={12} activeOpacity={0.6}>
            <ChevronLeft size={wp('9%')} color="#94A3B8" strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.pagerTitle}>{PAGES[page]}</Text>
          <TouchableOpacity onPress={nextPage} hitSlop={12} activeOpacity={0.6}>
            <ChevronRight size={wp('9%')} color="#94A3B8" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
        <View style={styles.dotsRow}>
          {PAGES.map((p, i) => (
            <TouchableOpacity key={p} onPress={() => setPage(i)} hitSlop={8}>
              <View style={[styles.dot, i === page && styles.dotActive]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Page 1: today ── */}
        {page === 0 && (
          <>
            <Text style={styles.sectionHeading}>Statutory</Text>
            {statutory.map(s => (
              <View key={s.id} style={styles.card}>
                <Row label="Session:" value={s.session} />
                <Row label="Mark:" top={s.code} value={s.label} />
                <PresentRow present={s.present} />
              </View>
            ))}

            <Text style={styles.sectionHeading}>Lessons</Text>
            {lessons.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.emptyText}>No lessons timetabled today.</Text>
              </View>
            ) : lessons.map(l => (
              <View key={l.id} style={styles.card}>
                <Row label="Period:" top={l.period} value={l.time} />
                <Row label="Lesson:" top={l.lesson} value={l.teacher} />
                <Row label="Mark:"   top={l.code}   value={l.label} />
                <PresentRow present={l.present} />
              </View>
            ))}
          </>
        )}

        {/* ── Page 2: lesson academic year ── */}
        {page === 1 && (
          lessonYear.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.emptyText}>No lesson attendance recorded.</Text>
            </View>
          ) : lessonYear.map(s => (
            <View key={s.subject} style={styles.chartCard}>
              <Text style={styles.chartTitle}>{s.subject}</Text>
              <AttendanceDonut percentages={s.percentages} categories={LESSON_CATEGORIES} />
            </View>
          ))
        )}

        {/* ── Page 3: statutory month ── */}
        {page === 2 && (
          !month ? (
            <View style={styles.card}>
              <Text style={styles.emptyText}>No monthly attendance recorded.</Text>
            </View>
          ) : (
            <>
              <View style={styles.chartCard}>
                <TouchableOpacity
                  style={styles.monthRow}
                  activeOpacity={0.7}
                  onPress={() => setMonthPickerOpen(true)}
                >
                  <CalendarDays size={wp('5.5%')} color="#4C9BE8" />
                  <Text style={styles.monthText}>{month.key}</Text>
                </TouchableOpacity>
                <AttendanceDonut percentages={month.percentages} categories={STATUTORY_CATEGORIES} />
              </View>
              <AbsenceList absences={month.absences} emptyText="No statutory absences this month." />
            </>
          )
        )}

        {/* ── Page 4: statutory academic year ── */}
        {page === 3 && (
          <>
            <View style={styles.chartCard}>
              <AttendanceDonut percentages={year.percentages} categories={STATUTORY_CATEGORIES} />
            </View>
            <AbsenceList absences={yearAbsences} emptyText="No statutory absences this year." />
          </>
        )}
      </ScrollView>

      {/* ── Month picker ── */}
      <Modal
        visible={monthPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMonthPickerOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setMonthPickerOpen(false)}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select month</Text>
              <TouchableOpacity onPress={() => setMonthPickerOpen(false)} hitSlop={8}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            {months.map((m, i) => {
              const active = i === monthIndex;
              return (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.optionRow, active && styles.optionRowActive]}
                  activeOpacity={0.8}
                  onPress={() => { setMonthIndex(i); setMonthPickerOpen(false); }}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>{m.key}</Text>
                  {active && <Check size={wp('4.5%')} color={ORANGE_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function AttendanceDonut({ percentages, categories }: {
  percentages: Record<AttendanceCategory, number>;
  categories: AttendanceCategory[];
}) {
  const slices = categories.map(c => ({
    key: c,
    percent: percentages[c] ?? 0,
    color: ATTENDANCE_COLORS[c],
  }));

  return (
    <>
      <DonutChart slices={slices} />
      <View style={styles.legend}>
        {categories.map(c => (
          <View key={c} style={styles.legendItem}>
            <View style={[styles.legendRing, { borderColor: ATTENDANCE_COLORS[c] }]} />
            <Text style={styles.legendText}>
              {c} <Text style={styles.legendPct}>{percentages[c] ?? 0}%</Text>
            </Text>
          </View>
        ))}
      </View>
    </>
  );
}

function AbsenceList({ absences, emptyText }: { absences: AbsenceDetail[]; emptyText: string }) {
  if (absences.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.emptyText}>{emptyText}</Text>
      </View>
    );
  }
  return (
    <>
      {absences.map(a => (
        <View key={a.id} style={styles.card}>
          <Row label="Description:" value={a.description} />
          <Row label="Date:"        value={a.date} />
          <Row label="Type:"        value={a.type} />
          <Row label="Period:"      value={a.period} />
        </View>
      ))}
    </>
  );
}

function Row({ label, top, value }: { label: string; top?: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowValueWrap}>
        {top !== undefined && <Text style={styles.rowTop}>{top}</Text>}
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

function PresentRow({ present }: { present: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>Present:</Text>
      {present
        ? <Check size={wp('7%')} color="#5CB85C" strokeWidth={3} />
        : <X     size={wp('7%')} color="#E74C3C" strokeWidth={3} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAGE_BG },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('2.5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerWedge: {
    position: 'absolute',
    left: -wp('10%'),
    right: -wp('10%'),
    bottom: -hp('1.4%'),
    height: hp('3%'),
    backgroundColor: PAGE_BG,
    transform: [{ rotate: '-1.6deg' }],
  },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#3A4A63',
    justifyContent: 'center', alignItems: 'center',
  },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: -hp('0.3%'), right: -wp('0.5%'),
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '700' },

  /* Pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('6%'), marginTop: hp('3%'),
  },
  pagerTitle: { flex: 1, fontSize: wp('5.3%'), color: '#1F2937', fontWeight: '500', textAlign: 'center' },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: wp('2%'),
    marginTop: hp('1.2%'), marginBottom: hp('2%'),
  },
  dot: {
    width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%'),
    backgroundColor: '#CBD5E1',
  },
  dotActive: { backgroundColor: '#2563EB' },

  sectionHeading: {
    fontSize: wp('5%'), color: '#4B5563', fontWeight: '400',
    paddingHorizontal: wp('5%'), marginTop: hp('1.5%'), marginBottom: hp('1.5%'),
  },

  /* Cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginBottom: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4.5%'),
    paddingVertical: hp('1.6%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginBottom: hp('2%'),
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  chartTitle: { fontSize: wp('4.4%'), color: '#94A3B8', fontWeight: '500', textAlign: 'center' },
  monthRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'),
  },
  monthText: { fontSize: wp('4.6%'), color: '#64748B', fontWeight: '500' },

  /* Rows */
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: wp('3%'), paddingVertical: hp('1.1%'),
  },
  rowLabel: { fontSize: wp('4.1%'), color: '#1F2937', fontWeight: '700' },
  rowValueWrap: { flex: 1, alignItems: 'flex-end' },
  rowTop: { fontSize: wp('4%'), color: '#1F2937', textAlign: 'right' },
  rowValue: { fontSize: wp('4%'), color: '#1F2937', textAlign: 'right' },
  emptyText: {
    fontSize: wp('3.6%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('2.5%'),
  },

  /* Legend */
  legend: { flexDirection: 'row', flexWrap: 'wrap', marginTop: hp('1%') },
  legendItem: {
    width: '50%', flexDirection: 'row', alignItems: 'flex-start',
    gap: wp('2%'), paddingRight: wp('2%'), paddingVertical: hp('0.8%'),
  },
  legendRing: {
    width: wp('3.6%'), height: wp('3.6%'), borderRadius: wp('1.8%'),
    borderWidth: 2.5, marginTop: hp('0.4%'),
  },
  legendText: { flex: 1, fontSize: wp('3.9%'), color: '#374151', lineHeight: wp('5.2%') },
  legendPct: { fontWeight: '700', color: '#1F2937' },

  /* Modal */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  modalCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('2.2%'),
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.4%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  optionRowActive: { backgroundColor: '#FDF0DC', borderColor: ORANGE_DARK },
  optionText: { fontSize: wp('4%'), color: '#1F2937' },
  optionTextActive: { color: '#B45309', fontWeight: '700' },
});
