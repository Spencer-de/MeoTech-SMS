import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, Mail, ChevronLeft, ChevronRight, Search, X } from 'lucide-react-native';
import { getActiveChild, subscribe as subscribeChildren, type Child } from '../../data/childrenStore';
import {
  getClubs, getChildClubs, isEnrolled, isFull, joinClub, leaveClub, capacityLabel,
  subscribe as subscribeClubs, type Club,
} from '../../data/clubsStore';

const BLUE = '#4C9BE8';
const BLUE_DARK = '#2F7FD1';
const PAGE_BG = '#EEF2F7';

const PAGES = ['My Clubs', 'All Clubs'] as const;

export default function ParentClubsScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [page, setPage] = useState(0);
  const [tick, setTick] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const refresh = useCallback(() => {
    setChild(getActiveChild());
    setTick(t => t + 1);
  }, []);
  useEffect(() => subscribeChildren(refresh), [refresh]);
  useEffect(() => subscribeClubs(refresh), [refresh]);

  const clubs = useMemo(
    () => (page === 0 ? getChildClubs(child.id) : getClubs()),
    [page, child.id, tick],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter(c =>
      c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q));
  }, [clubs, query]);

  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const prevPage = () => setPage(p => (p - 1 + PAGES.length) % PAGES.length);
  const nextPage = () => setPage(p => (p + 1) % PAGES.length);

  const toggleSearch = () => {
    setSearchOpen(open => {
      if (open) setQuery('');
      return !open;
    });
  };

  const onCardPress = (club: Club) => {
    const firstName = child.name.split(' ')[0];
    if (isEnrolled(child.id, club.id)) {
      Alert.alert(
        club.name,
        `${firstName} is signed up for this club.\n\n${club.description}\n\nRun by ${club.leaders.join(', ')}.`,
        [
          { text: 'Close', style: 'cancel' },
          {
            text: 'Leave club',
            style: 'destructive',
            onPress: () => leaveClub(child.id, club.id),
          },
        ],
      );
      return;
    }
    if (isFull(club)) {
      Alert.alert(club.name, `This club is full (${capacityLabel(club)}). Please contact the school office to join the waiting list.`);
      return;
    }
    Alert.alert(
      club.name,
      `${club.description}\n\nRun by ${club.leaders.join(', ')}.\nNext session: ${club.nextSession}`,
      [
        { text: 'Close', style: 'cancel' },
        {
          text: 'Sign up',
          onPress: () => {
            joinClub(child.id, club.id);
            Alert.alert('Signed Up', `${firstName} has been added to ${club.name}.`);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Blue header with angled base ── */}
      <LinearGradient colors={[BLUE, BLUE_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Clubs</Text>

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
        contentContainerStyle={{ paddingBottom: hp('12%') }}
        keyboardShouldPersistTaps="handled"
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

        {searchOpen && (
          <View style={styles.searchWrap}>
            <Search size={wp('4.5%')} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Search clubs by name or location"
              placeholderTextColor="#9CA3AF"
              autoFocus
            />
            {query !== '' && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
                <X size={wp('4.5%')} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ── Club cards ── */}
        {filtered.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>
              {query
                ? 'No clubs match your search.'
                : page === 0
                  ? `${child.name.split(' ')[0]} is not signed up for any clubs yet.`
                  : 'No clubs are running at the moment.'}
            </Text>
          </View>
        ) : filtered.map(club => (
          <TouchableOpacity
            key={club.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => onCardPress(club)}
          >
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{club.name}</Text>

            <Text style={styles.label}>Location:</Text>
            <Text style={styles.value}>{club.location}</Text>

            <Text style={styles.label}>Capacity:</Text>
            <Text style={styles.value}>{capacityLabel(club)}</Text>

            <Text style={styles.label}>Next session:</Text>
            <Text style={styles.value}>{club.nextSession}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Search FAB ── */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={toggleSearch}>
        {searchOpen
          ? <X      size={wp('6.5%')} color="#FFFFFF" strokeWidth={2.5} />
          : <Search size={wp('6.5%')} color="#FFFFFF" strokeWidth={2.5} />}
      </TouchableOpacity>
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

  /* Pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('6%'), marginTop: hp('3%'),
  },
  pagerTitle: { flex: 1, fontSize: wp('5.6%'), color: '#1F2937', fontWeight: '500', textAlign: 'center' },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: wp('2%'),
    marginTop: hp('1.2%'), marginBottom: hp('1.5%'),
  },
  dot: {
    width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%'),
    backgroundColor: '#CBD5E1',
  },
  dotActive: { backgroundColor: '#2563EB' },

  /* Search */
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'), marginBottom: hp('0.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('7%'),
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  searchInput: { flex: 1, fontSize: wp('3.8%'), color: '#1F2937', padding: 0 },

  /* Cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4.5%'),
    paddingTop: hp('1.6%'),
    paddingBottom: hp('2.2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  label: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700', marginTop: hp('1.4%') },
  value: { fontSize: wp('4.2%'), color: '#374151', marginTop: hp('0.6%') },
  emptyText: {
    fontSize: wp('3.8%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('3%'),
  },

  /* FAB */
  fab: {
    position: 'absolute',
    right: wp('5%'),
    bottom: hp('4%'),
    width: wp('15%'), height: wp('15%'), borderRadius: wp('7.5%'),
    backgroundColor: BLUE_DARK,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
});
