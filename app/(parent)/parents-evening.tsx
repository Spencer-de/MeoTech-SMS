import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, Mail, X, CalendarPlus } from 'lucide-react-native';
import { getActiveChild, subscribe as subscribeChildren, type Child } from '../../data/childrenStore';
import {
  getParentsEvenings, getDismissedCount, dismissParentsEvening, restoreParentsEvenings,
  subscribeParentsEvenings, type ParentsEvening,
} from '../../data/parentsEveningStore';
import { addEvent, getEvents } from '../../data/calendarEvents';

const ORANGE = '#E8A33D';
const ORANGE_DARK = '#DE942B';
const PAGE_BG = '#EEF2F7';

/** 'DD/MM/YYYY' → 'YYYY-MM-DD' */
const ukToISO = (uk: string) => {
  const [d, m, y] = uk.split('/');
  return `${y}-${m}-${d}`;
};

export default function ParentsEveningScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => {
    setChild(getActiveChild());
    setTick(t => t + 1);
  }, []);
  useEffect(() => subscribeChildren(refresh), [refresh]);
  useEffect(() => subscribeParentsEvenings(refresh), [refresh]);

  const evenings = useMemo(() => getParentsEvenings(child.id), [child.id, tick]);
  const dismissed = useMemo(() => getDismissedCount(child.id), [child.id, tick]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));

  const handleDismiss = (ev: ParentsEvening) => {
    Alert.alert(
      'Dismiss this invitation?',
      `"${ev.title}" will be hidden from this screen.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Dismiss', style: 'destructive', onPress: () => dismissParentsEvening(ev.id) },
      ],
    );
  };

  const handleAddToCalendar = (ev: ParentsEvening) => {
    const iso = ukToISO(ev.date);
    const already = getEvents().some(
      e => e.date === iso && e.time === ev.startAt && e.title === ev.title,
    );
    if (already) {
      Alert.alert('Already Added', 'This is already on your calendar.');
      return;
    }
    addEvent({
      title: ev.title,
      date: iso,
      time: ev.startAt,
      notes: `${ev.startAt}–${ev.finishAt}. ${ev.body}`,
      reminder: false,
      notificationId: null,
      childId: ev.childId,
    });
    Alert.alert('Added to Calendar', `${ev.title} has been added to ${child.name.split(' ')[0]}'s calendar.`);
  };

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
        {evenings.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>No invitations</Text>
            <Text style={styles.emptyText}>
              {dismissed > 0
                ? 'You have dismissed every invitation for this child.'
                : `There are no parents' evenings scheduled for ${child.name.split(' ')[0]} yet.`}
            </Text>
            {dismissed > 0 && (
              <TouchableOpacity style={styles.restoreBtn} activeOpacity={0.85} onPress={restoreParentsEvenings}>
                <Text style={styles.restoreBtnText}>Restore dismissed</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : evenings.map(ev => (
          <View key={ev.id} style={styles.block}>
            <TouchableOpacity
              style={styles.closeBtn}
              activeOpacity={0.6}
              hitSlop={12}
              onPress={() => handleDismiss(ev)}
            >
              <X size={wp('6%')} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>

            <View style={styles.card}>
              <Text style={styles.title}>{ev.title}</Text>
              <Text style={styles.body}>{ev.body}</Text>

              <Text style={styles.label}>Date:</Text>
              <Text style={styles.value}>{ev.date}</Text>

              <Text style={styles.label}>Start at:</Text>
              <Text style={styles.value}>{ev.startAt}</Text>

              <Text style={styles.label}>Finish at:</Text>
              <Text style={styles.value}>{ev.finishAt}</Text>

              <TouchableOpacity
                style={styles.calendarBtn}
                activeOpacity={0.85}
                onPress={() => handleAddToCalendar(ev)}
              >
                <CalendarPlus size={wp('4.5%')} color="#FFFFFF" />
                <Text style={styles.calendarBtnText}>ADD TO CALENDAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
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

  /* Invitation */
  block: { marginTop: hp('3%') },
  closeBtn: {
    marginLeft: wp('5%'),
    marginBottom: hp('1%'),
    width: wp('7%'), height: wp('7%'),
    justifyContent: 'center', alignItems: 'flex-start',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4.5%'),
    paddingTop: hp('2%'),
    paddingBottom: hp('2.5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  title: { fontSize: wp('5.4%'), color: '#1F2937', fontWeight: '400' },
  body: {
    fontSize: wp('4.3%'), color: '#374151',
    lineHeight: wp('6.2%'), marginTop: hp('1%'),
  },
  label: { fontSize: wp('4.2%'), color: '#9CA3AF', marginTop: hp('1.8%') },
  value: { fontSize: wp('4.4%'), color: '#1F2937', marginTop: hp('0.4%') },

  calendarBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'),
    backgroundColor: ORANGE,
    borderRadius: wp('1.5%'),
    paddingVertical: hp('1.6%'),
    marginTop: hp('2.5%'),
  },
  calendarBtnText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },

  /* Empty */
  emptyWrap: { alignItems: 'center', paddingHorizontal: wp('10%'), paddingTop: hp('12%') },
  emptyTitle: { fontSize: wp('4.6%'), color: '#6B7280', fontWeight: '700' },
  emptyText: {
    fontSize: wp('3.8%'), color: '#9CA3AF', textAlign: 'center',
    marginTop: hp('1%'), lineHeight: wp('5.4%'),
  },
  restoreBtn: {
    backgroundColor: ORANGE, borderRadius: wp('2%'),
    paddingHorizontal: wp('6%'), paddingVertical: hp('1.4%'),
    marginTop: hp('2.5%'),
  },
  restoreBtnText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },
});
