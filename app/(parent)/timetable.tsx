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
  getWeek, currentDayKey, DAYS, WEEKS,
  type DayKey, type WeekKey,
} from '../../data/timetableStore';

const CORAL = '#F5765C';
const CORAL_DARK = '#F0674B';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

export default function ParentTimetableScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [week, setWeek] = useState<WeekKey>('Current');
  const [dayIndex, setDayIndex] = useState(() => DAYS.indexOf(currentDayKey()));
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [weekOpen, setWeekOpen] = useState(false);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const day: DayKey = DAYS[dayIndex];
  const periods = useMemo(() => getWeek(child.id, week)[day], [child.id, week, day]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const prevDay = () => setDayIndex(i => Math.max(0, i - 1));
  const nextDay = () => setDayIndex(i => Math.min(DAYS.length - 1, i + 1));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Coral header with angled base ── */}
      <LinearGradient colors={[CORAL, CORAL_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My timetable</Text>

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

        {/* ── Week selector ── */}
        <View style={styles.weekWrap}>
          <TouchableOpacity style={styles.weekBox} activeOpacity={0.8} onPress={() => setWeekOpen(true)}>
            <Text style={styles.weekText}>{week}</Text>
          </TouchableOpacity>
        </View>

        {/* ── Day pager ── */}
        <View style={styles.pagerRow}>
          <View style={styles.pagerArrow}>
            {dayIndex > 0 && (
              <TouchableOpacity onPress={prevDay} hitSlop={12} activeOpacity={0.6}>
                <ChevronLeft size={wp('9%')} color="#94A3B8" strokeWidth={2.5} />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.pagerTitle}>{day}</Text>
          <View style={[styles.pagerArrow, { alignItems: 'flex-end' }]}>
            {dayIndex < DAYS.length - 1 && (
              <TouchableOpacity onPress={nextDay} hitSlop={12} activeOpacity={0.6}>
                <ChevronRight size={wp('9%')} color="#94A3B8" strokeWidth={2.5} />
              </TouchableOpacity>
            )}
          </View>
        </View>
        <View style={styles.dotsRow}>
          {DAYS.map((d, i) => (
            <TouchableOpacity key={d} onPress={() => setDayIndex(i)} hitSlop={8}>
              <View style={[styles.dot, i === dayIndex && styles.dotActive]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Periods ── */}
        {periods.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No lessons timetabled for {day}.</Text>
          </View>
        ) : periods.map(p => (
          <View key={p.id} style={styles.card}>
            <Row label="Period:"  value={`${day}:${p.period}`} muted />
            <Row label="Subject:" value={p.subject} />
            <Row label="Room:"    value={p.room} />
            <Row label="Teacher:" value={p.teacher} />
            <Row label="Start:"   value={p.start} />
            <Row label="End:"     value={p.end} />
          </View>
        ))}
      </ScrollView>

      {/* ── Week picker ── */}
      <Modal
        visible={weekOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setWeekOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setWeekOpen(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select week</Text>
            {WEEKS.map(w => {
              const active = w === week;
              return (
                <TouchableOpacity
                  key={w}
                  style={[styles.optionRow, active && styles.optionRowActive]}
                  activeOpacity={0.8}
                  onPress={() => { setWeek(w); setWeekOpen(false); }}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {w === 'Current' ? 'Current week' : 'Next week'}
                  </Text>
                  {active && <Check size={wp('4.5%')} color={CORAL_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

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
                  {active && <Check size={wp('4.5%')} color={CORAL_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, muted && styles.rowValueMuted]}>{value}</Text>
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

  /* Week selector */
  weekWrap: { alignItems: 'center', marginTop: hp('3%') },
  weekBox: {
    width: wp('45%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D8DEE8',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.6%'),
  },
  weekText: { fontSize: wp('4.2%'), color: '#1F2937' },

  /* Day pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: wp('6%'), marginTop: hp('3%'),
  },
  pagerArrow: { width: wp('10%'), justifyContent: 'center' },
  pagerTitle: { flex: 1, fontSize: wp('6%'), color: '#1F2937', fontWeight: '500', textAlign: 'center' },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: wp('2%'),
    marginTop: hp('1.2%'), marginBottom: hp('2%'),
  },
  dot: {
    width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%'),
    backgroundColor: '#CBD5E1',
  },
  dotActive: { backgroundColor: '#2563EB' },

  /* Period cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginBottom: hp('2%'),
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('4.5%'),
    paddingVertical: hp('1.6%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  row: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    gap: wp('3%'), paddingVertical: hp('0.8%'),
  },
  rowLabel: { fontSize: wp('4.1%'), color: '#1F2937' },
  rowValue: { flex: 1, fontSize: wp('4.1%'), color: '#1F2937', textAlign: 'right' },
  rowValueMuted: { color: '#94A3B8', fontWeight: '700' },
  emptyText: {
    fontSize: wp('3.6%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('3%'),
  },

  /* Modals */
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
  optionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.4%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  optionRowActive: { backgroundColor: '#FEE9E4', borderColor: CORAL_DARK },
  optionText: { fontSize: wp('4%'), color: '#1F2937' },
  optionTextActive: { color: '#B91C1C', fontWeight: '700' },
  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#FEE9E4', borderColor: CORAL_DARK },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
