import { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ArrowLeftRight, ChevronLeft, ChevronRight, ChevronDown, Check,
} from 'lucide-react-native';
import {
  ClassItem, getClasses, subscribe, DAYS,
} from '../../data/teacherSchedule';

const DAY_FULL: Record<string, string> = {
  Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri',
};

const DAY_SHORT: Record<string, string> = {
  Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri',
};

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

type Period = {
  label: string;        // e.g. "Mon:1" or "Mon:Reg"
  subject: string;      // "-" if blank
  room: string;
  teacher: string;
  start: string;
  end: string;
};

function buildPeriods(day: string, classes: ClassItem[]): Period[] {
  const daysClasses = classes
    .filter(c => c.days.includes(day))
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  const short = DAY_SHORT[day] ?? day;
  return daysClasses.map((c, idx) => ({
    label: idx === 0 ? `${short}:Reg` : `${short}:${idx}`,
    subject: c.subject || '-',
    room: c.room || '-',
    teacher: c.name || '-',
    start: c.startTime,
    end: c.endTime,
  }));
}

type WeekFilter = 'previous' | 'current' | 'next';

const WEEK_LABEL: Record<WeekFilter, string> = {
  previous: 'Previous Week',
  current:  'Current',
  next:     'Next Week',
};

export default function TeacherScheduleScreen() {
  const [classes, setClasses] = useState<ClassItem[]>(getClasses());
  const [dayIdx, setDayIdx] = useState(0);
  const [week, setWeek] = useState<WeekFilter>('current');
  const [weekModalOpen, setWeekModalOpen] = useState(false);
  const unread = 1;

  const refresh = useCallback(() => setClasses([...getClasses()]), []);
  useEffect(() => {
    refresh();
    return subscribe(refresh);
  }, [refresh]);

  const day = DAYS[dayIdx];
  const periods = useMemo(() => buildPeriods(day, classes), [day, classes]);

  const goPrev = () => setDayIdx(i => (i - 1 + DAYS.length) % DAYS.length);
  const goNext = () => setDayIdx(i => (i + 1) % DAYS.length);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)')}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My timetable</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)/notifications')}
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* Teacher name + switch */}
        <View style={styles.nameRow}>
          <Text style={styles.teacherName}>Teacher Demo</Text>
          <ArrowLeftRight size={wp('5%')} color="#1F2937" />
        </View>

        {/* Week filter pill */}
        <View style={styles.currentRow}>
          <TouchableOpacity
            style={styles.currentPill}
            activeOpacity={0.8}
            onPress={() => setWeekModalOpen(true)}
          >
            <Text style={styles.currentText}>{WEEK_LABEL[week]}</Text>
            <ChevronDown size={wp('4%')} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Day pager */}
        <View style={styles.pagerRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={goPrev} activeOpacity={0.7}>
            <ChevronLeft size={wp('6%')} color="#6B7280" />
          </TouchableOpacity>

          <View style={styles.pagerCenter}>
            <Text style={styles.pagerDay}>{DAY_FULL[day] ?? day}</Text>
            <View style={styles.dotsRow}>
              {DAYS.map((_, i) => (
                <View key={i} style={[styles.dot, i === dayIdx && styles.dotActive]} />
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.arrowBtn} onPress={goNext} activeOpacity={0.7}>
            <ChevronRight size={wp('6%')} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Period cards */}
        <View style={styles.cardsWrap}>
          {periods.length === 0
            ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No periods scheduled for {DAY_FULL[day] ?? day}.</Text>
              </View>
            )
            : periods.map((p, i) => (
              <View key={i} style={styles.card}>
                <Row label="Period:"  value={p.label}  emphasis />
                <Row label="Subject:" value={p.subject} />
                <Row label="Room:"    value={p.room} />
                <Row label="Teacher:" value={p.teacher} />
                <Row label="Start:"   value={p.start} />
                <Row label="End:"     value={p.end} />
              </View>
            ))
          }
        </View>
      </ScrollView>

      {/* Week selector modal */}
      <Modal visible={weekModalOpen} transparent animationType="fade" onRequestClose={() => setWeekModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setWeekModalOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => { /* swallow */ }}>
            <Text style={styles.modalTitle}>Select week</Text>
            {(['previous', 'current', 'next'] as WeekFilter[]).map(opt => {
              const selected = opt === week;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.modalOption, selected && styles.modalOptionActive]}
                  activeOpacity={0.8}
                  onPress={() => { setWeek(opt); setWeekModalOpen(false); }}
                >
                  <Text style={[styles.modalOptionText, selected && styles.modalOptionTextActive]}>
                    {WEEK_LABEL[opt]}
                  </Text>
                  {selected && <Check size={wp('4.5%')} color="#EF4444" />}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function Row({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, emphasis && styles.rowValueEmph]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('4%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: wp('4.5%'),
    height: wp('4.5%'),
    borderRadius: wp('2.25%'),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#EF4444', fontWeight: '700' },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp('3%'),
    paddingTop: hp('2%'),
  },
  teacherName: { fontSize: wp('5.5%'), color: '#1F2937', fontWeight: '500' },

  currentRow: {
    alignItems: 'center',
    paddingTop: hp('1.5%'),
  },
  currentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2%'),
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1%'),
    borderRadius: wp('2%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  currentText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('8%'),
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    padding: wp('5%'),
    gap: hp('0.5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  modalTitle: {
    fontSize: wp('4.2%'),
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: hp('1%'),
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('3%'),
    borderRadius: wp('2.5%'),
  },
  modalOptionActive: { backgroundColor: '#FEE2E2' },
  modalOptionText: { fontSize: wp('4%'), color: '#374151' },
  modalOptionTextActive: { color: '#EF4444', fontWeight: '700' },

  pagerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('8%'),
    paddingTop: hp('2.5%'),
  },
  arrowBtn: { padding: wp('1.5%') },
  pagerCenter: { alignItems: 'center', gap: hp('0.6%') },
  pagerDay: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },
  dotsRow: { flexDirection: 'row', gap: wp('1.5%') },
  dot: {
    width: wp('2%'),
    height: wp('2%'),
    borderRadius: wp('1%'),
    backgroundColor: '#D1D5DB',
  },
  dotActive: {
    backgroundColor: '#5C6FBE',
    width: wp('2.2%'),
    height: wp('2.2%'),
    borderRadius: wp('1.1%'),
  },

  cardsWrap: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2.5%'),
    gap: hp('1.8%'),
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    gap: hp('1.2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: wp('3%') },
  rowLabel: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  rowValue: { fontSize: wp('4%'), color: '#1F2937', flexShrink: 1, textAlign: 'right' },
  rowValueEmph: { fontWeight: '700', color: '#1F2937' },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    padding: wp('6%'),
    alignItems: 'center',
  },
  emptyText: { fontSize: wp('3.8%'), color: '#9CA3AF' },
});
