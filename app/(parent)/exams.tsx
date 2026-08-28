import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ArrowLeftRight, ChevronLeft, ChevronRight, Check,
} from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe, type Child,
} from '../../data/childrenStore';
import {
  getExams, sortedTimetable, parseLocal,
  formatExamDate, formatExamTime, formatDuration,
  type ExamTimetableEntry,
} from '../../data/examsStore';

const BLUE = '#4C9BE8';
const BLUE_DARK = '#2F7FD1';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const PAGES = ['Exam timetable', 'Exam entries', 'Exam results'] as const;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function ParentExamsScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [page, setPage] = useState(0);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const exams = useMemo(() => getExams(child.id), [child.id]);
  const timetable = useMemo(() => sortedTimetable(exams.timetable), [exams.timetable]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const prevPage = () => setPage(p => (p - 1 + PAGES.length) % PAGES.length);
  const nextPage = () => setPage(p => (p + 1) % PAGES.length);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Blue header with angled base ── */}
      <LinearGradient colors={[BLUE, BLUE_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My exams</Text>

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
        {/* ── Child ── */}
        <View style={styles.childBlock}>
          <View style={styles.childAvatarRing}>
            <Image
              source={{ uri: childAvatars[child.id] ?? childAvatars.emma }}
              style={styles.childAvatar}
            />
          </View>
          <TouchableOpacity
            style={styles.childNameRow}
            activeOpacity={0.7}
            onPress={() => setSwitcherOpen(true)}
            disabled={children.length < 2}
          >
            <Text style={styles.childName}>{child.name}</Text>
            {children.length > 1 && (
              <ArrowLeftRight size={wp('5.5%')} color="#1F2937" strokeWidth={2.5} />
            )}
          </TouchableOpacity>
        </View>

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

        {/* ── Page 1: timetable ── */}
        {page === 0 && (
          <>
            <Countdown exams={timetable} />
            {timetable.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.emptyText}>No exams timetabled.</Text>
              </View>
            ) : timetable.map(e => (
              <View key={e.id} style={styles.card}>
                <Row label="Date & Start Time:" top={formatExamDate(e.startsAt)} value={formatExamTime(e.startsAt)} />
                <Row label="Board & Level:"     top={e.board} value={e.level} />
                <Row label="Code & Exam:"       top={e.code}  value={e.title} />
                <Row label="Room:"              value={e.room} />
                <Row label="Seat:"              value={e.seat} />
                <Row label="Duration:"          value={formatDuration(e.durationMinutes)} />
              </View>
            ))}
          </>
        )}

        {/* ── Page 2: entries ── */}
        {page === 1 && (
          exams.entries.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.emptyText}>No exam entries.</Text>
            </View>
          ) : exams.entries.map(e => (
            <View key={e.id} style={styles.card}>
              <Row label="Season:"        value={e.season} />
              <Row label="Board & Level:" top={e.board} value={e.level} />
              <Row label="Code & Exam:"   top={e.code}  value={e.title} />
            </View>
          ))
        )}

        {/* ── Page 3: results ── */}
        {page === 2 && (
          exams.results.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.emptyText}>No results published.</Text>
            </View>
          ) : exams.results.map(r => (
            <View key={r.id} style={styles.card}>
              <Row label="Date:"          value={r.date} />
              <Row label="Board & Level:" top={r.board} value={r.level} />
              <Row label="Code & Exam:"   top={r.code}  value={r.title} />
              <Row label="Result:"        value={r.result} />
              <Row label="EXAM.EQUIVALENT:" value={r.equivalent} />
            </View>
          ))
        )}
      </ScrollView>

      {/* ── Child switcher ── */}
      <Modal
        visible={switcherOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSwitcherOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setSwitcherOpen(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select child</Text>
            {children.map(c => {
              const active = c.id === child.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.switcherRow, active && styles.switcherRowActive]}
                  activeOpacity={0.8}
                  onPress={() => { setActiveChild(c.id); setSwitcherOpen(false); }}
                >
                  <Image
                    source={{ uri: childAvatars[c.id] ?? childAvatars.emma }}
                    style={styles.switcherAvatar}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.switcherName}>{c.name}</Text>
                    <Text style={styles.switcherGrade}>{c.grade}</Text>
                  </View>
                  {active && <Check size={wp('4.5%')} color={BLUE_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

/** Live "1 day, 0 hours and 1 minute until the start of …" line */
function Countdown({ exams }: { exams: ExamTimetableEntry[] }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const text = useMemo(() => {
    if (exams.length === 0) return 'No exams timetabled yet';

    const upcoming = exams.find(e => parseLocal(e.startsAt).getTime() > now);
    if (!upcoming) {
      const current = exams.find(e => {
        const start = parseLocal(e.startsAt).getTime();
        return now >= start && now < start + e.durationMinutes * 60_000;
      });
      if (current) return `${current.code} ${current.title} exam is in progress`;
      return 'All timetabled exams have been sat';
    }

    const diff = parseLocal(upcoming.startsAt).getTime() - now;
    const days = Math.floor(diff / 86_400_000);
    const hours = Math.floor((diff % 86_400_000) / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const head = days > 0
      ? `${plural(days, 'day')}, ${plural(hours, 'hour')} and ${plural(minutes, 'minute')}`
      : hours > 0
        ? `${plural(hours, 'hour')} and ${plural(minutes, 'minute')}`
        : plural(Math.max(minutes, 1), 'minute');

    return `${head} until the start of ${upcoming.code} ${upcoming.title} exam`;
  }, [exams, now]);

  return <Text style={styles.countdown}>{text}</Text>;
}

function Row({ label, top, value }: { label: string; top?: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowValueWrap}>
        {top !== undefined && <Text style={styles.rowTop}>{top}</Text>}
        {value !== '' && <Text style={styles.rowValue}>{value}</Text>}
      </View>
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
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%'), width: wp('11%'), alignItems: 'flex-end' },
  mailBadge: {
    position: 'absolute', top: -hp('0.3%'), right: -wp('0.5%'),
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '700' },

  /* Child */
  childBlock: { alignItems: 'center', paddingTop: hp('1.5%') },
  childAvatarRing: {
    width: wp('45%'), height: wp('45%'), borderRadius: wp('22.5%'),
    borderWidth: 4, borderColor: '#FFFFFF',
    overflow: 'hidden', backgroundColor: '#E5E7EB',
  },
  childAvatar: { width: '100%', height: '100%' },
  childNameRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    marginTop: hp('1.2%'),
  },
  childName: { fontSize: wp('6.5%'), color: '#1F2937', fontWeight: '500' },

  /* Pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('6%'), marginTop: hp('3%'),
  },
  pagerTitle: { fontSize: wp('5.6%'), color: '#1F2937', fontWeight: '500', textAlign: 'center', flex: 1 },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: wp('2%'),
    marginTop: hp('1.2%'), marginBottom: hp('2%'),
  },
  dot: {
    width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%'),
    backgroundColor: '#CBD5E1',
  },
  dotActive: { backgroundColor: '#2563EB' },

  /* Countdown */
  countdown: {
    fontSize: wp('4.5%'), color: '#2F80ED', fontWeight: '600',
    textAlign: 'center', lineHeight: wp('6.4%'),
    paddingHorizontal: wp('5%'), marginBottom: hp('2%'),
  },

  /* Cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginBottom: hp('2%'),
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('4.5%'),
    paddingVertical: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyText: {
    fontSize: wp('3.6%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('3%'),
  },

  /* Label / value rows */
  row: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    gap: wp('3%'), paddingVertical: hp('1%'),
  },
  rowLabel: { fontSize: wp('4.1%'), color: '#1F2937', fontWeight: '700' },
  rowValueWrap: { flex: 1, alignItems: 'flex-end' },
  rowTop: { fontSize: wp('4%'), color: '#94A3B8', textAlign: 'right' },
  rowValue: { fontSize: wp('4%'), color: '#1F2937', textAlign: 'right' },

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
  modalTitle: { fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#E0EDFB', borderColor: BLUE_DARK },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
