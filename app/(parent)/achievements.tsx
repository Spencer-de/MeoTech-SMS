import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ArrowLeftRight, ChevronRight, ChevronUp, ChevronDown, X, Check,
} from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe, type Child,
} from '../../data/childrenStore';
import { parseDate } from '../../data/behaviourStore';
import {
  getAchievements, totalAchievementPoints, type AchievementRecord,
} from '../../data/achievementsStore';

const TEAL = '#48A9D8';
const TEAL_DARK = '#2F8FC4';
const GREEN = '#28A745';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

type SortKey = 'type' | 'activity' | 'points';
type SortDir = 'asc' | 'desc';

export default function ParentAchievementsScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [detail, setDetail] = useState<AchievementRecord | null>(null);

  const [sortKey, setSortKey] = useState<SortKey>('type');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const records = useMemo(() => getAchievements(child.id), [child.id]);
  const total = totalAchievementPoints(records);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const sorted = useMemo(() => {
    const list = [...records];
    const dir = sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (sortKey === 'points') return (a.points - b.points) * dir;
      if (sortKey === 'activity') {
        return (a.activity.localeCompare(b.activity) || a.info.localeCompare(b.info)) * dir;
      }
      return (parseDate(a.date) - parseDate(b.date) || a.type.localeCompare(b.type)) * dir;
    });
    return list;
  }, [records, sortKey, sortDir]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Teal header with angled base ── */}
      <LinearGradient colors={[TEAL, TEAL_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Achievements</Text>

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

        {/* ── Table ── */}
        <View style={styles.card}>
          <View style={styles.totalStrip}>
            <Text style={styles.totalLabel}>Total Achievements Points: </Text>
            <Text style={styles.totalValue}>{total}</Text>
          </View>

          <View style={styles.tableHead}>
            <SortHeader label="Type & Date"     flex={42} active={sortKey === 'type'}     dir={sortDir} onPress={() => toggleSort('type')} />
            <View style={styles.headDivider} />
            <SortHeader label="Activity & Info" flex={36} active={sortKey === 'activity'} dir={sortDir} onPress={() => toggleSort('activity')} />
            <View style={styles.headDivider} />
            <SortHeader label="Points"          flex={22} active={sortKey === 'points'}   dir={sortDir} onPress={() => toggleSort('points')} />
          </View>

          {sorted.length === 0 ? (
            <Text style={styles.emptyText}>No achievement points recorded.</Text>
          ) : sorted.map(r => (
            <TouchableOpacity
              key={r.id}
              style={styles.row}
              activeOpacity={0.7}
              onPress={() => setDetail(r)}
            >
              <View style={styles.colType}>
                <Text style={styles.rowDate}>{r.date}</Text>
                <Text style={styles.rowType}>{r.type}</Text>
              </View>
              <View style={styles.colActivity}>
                <Text style={styles.rowActivity}>{r.activity}</Text>
                <Text style={styles.rowInfo}>{r.info}</Text>
              </View>
              <View style={styles.colPoints}>
                <Text style={styles.rowPoints}>{r.points}</Text>
                <ChevronRight size={wp('5%')} color="#CBD5E1" strokeWidth={2.5} />
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.totalStripFooter}>
            <Text style={styles.totalLabel}>Total Achievements Points: </Text>
            <Text style={styles.totalValue}>{total}</Text>
          </View>
        </View>
      </ScrollView>

      {/* ── Detail ── */}
      <Modal
        visible={detail !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDetail(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={2}>{detail?.type}</Text>
              <TouchableOpacity onPress={() => setDetail(null)} hitSlop={8}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Field label="Date"           value={detail?.date ?? ''} />
              <Field label="Activity"       value={detail?.activity ?? ''} />
              <Field label="Subject & Info" value={detail?.info ?? ''} />
              <Field label="Awarded By"     value={detail?.teacher ?? ''} />
              <Field label="Comment"        value={detail?.comment ?? ''} />
              <Text style={styles.fieldLabel}>Points</Text>
              <Text style={styles.modalPoints}>{detail?.points}</Text>
            </ScrollView>
          </View>
        </View>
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
                  {active && <Check size={wp('4.5%')} color={TEAL_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function SortHeader({ label, flex, active, dir, onPress }: {
  label: string; flex: number; active: boolean; dir: SortDir; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[styles.headCell, { flex }]} activeOpacity={0.6} onPress={onPress}>
      <Text style={[styles.headText, active && styles.headTextActive]} numberOfLines={1}>{label}</Text>
      <View>
        <ChevronUp   size={wp('2.6%')} color={active && dir === 'asc'  ? TEAL_DARK : '#CBD5E1'} strokeWidth={3} />
        <ChevronDown size={wp('2.6%')} color={active && dir === 'desc' ? TEAL_DARK : '#CBD5E1'} strokeWidth={3} />
      </View>
    </TouchableOpacity>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value || ' '}</Text>
    </>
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

  /* Table */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('1.5%'),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  totalStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: wp('4%'), paddingVertical: hp('2%'),
  },
  totalStripFooter: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: wp('4%'), paddingVertical: hp('2%'),
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },
  totalLabel: { fontSize: wp('3.9%'), color: '#374151' },
  totalValue: { fontSize: wp('5%'), color: GREEN, fontWeight: '700' },

  tableHead: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.4%'),
  },
  headCell: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  headText: { fontSize: wp('3.5%'), color: '#94A3B8' },
  headTextActive: { color: '#475569', fontWeight: '600' },
  headDivider: { width: 1, height: hp('2.2%'), backgroundColor: '#DDE3EC', marginHorizontal: wp('2%') },

  row: {
    flexDirection: 'row',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'),
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },
  colType:     { flex: 42, paddingRight: wp('2%') },
  colActivity: { flex: 36, paddingRight: wp('2%') },
  colPoints:   { flex: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: wp('2%') },
  rowDate: { fontSize: wp('3.6%'), color: '#9CA3AF', marginBottom: hp('0.4%') },
  rowType: { fontSize: wp('4.2%'), color: '#1F2937' },
  rowActivity: { fontSize: wp('3.6%'), color: '#9CA3AF', marginBottom: hp('0.4%') },
  rowInfo: { fontSize: wp('4.2%'), color: '#1F2937' },
  rowPoints: { fontSize: wp('4.8%'), color: GREEN, fontWeight: '600' },
  emptyText: {
    fontSize: wp('3.6%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('4%'),
  },

  /* Modals */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  modalCard: {
    width: '100%', maxHeight: hp('75%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('2.2%'),
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    gap: wp('3%'),
  },
  modalTitle: { flex: 1, fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  fieldLabel: { fontSize: wp('3.6%'), color: '#94A3B8', marginTop: hp('1.4%') },
  fieldValue: { fontSize: wp('4.2%'), color: '#1F2937', marginTop: hp('0.4%') },
  modalPoints: { fontSize: wp('6%'), color: GREEN, fontWeight: '700', marginTop: hp('0.4%') },

  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#E0F2FB', borderColor: TEAL_DARK },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
