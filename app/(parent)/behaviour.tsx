import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { DonutChart } from '../../components/ui/DonutChart';
import {
  Home, Mail, ArrowLeftRight, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
  Search, X, Check,
} from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe, type Child,
} from '../../data/childrenStore';
import {
  getBehaviour, sliceColor, totalNegativePoints, parseDate,
  type BehaviourRecord, type LessonSubject,
} from '../../data/behaviourStore';

const PURPLE = '#8B5CF6';
const PURPLE_DARK = '#7C3AED';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const PAGES = ['Behaviour Records', 'Lesson Behaviour', 'Detentions', 'Report Cards'] as const;

type SortKey = 'type' | 'action' | 'points';
type SortDir = 'asc' | 'desc';

export default function ParentBehaviourScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [page, setPage] = useState(0);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [detail, setDetail] = useState<BehaviourRecord | null>(null);
  const [detailsText, setDetailsText] = useState<string | null>(null);

  const [sortKey, setSortKey] = useState<SortKey>('type');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const behaviour = useMemo(() => getBehaviour(child.id), [child.id]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));

  const prevPage = () => setPage(p => (p - 1 + PAGES.length) % PAGES.length);
  const nextPage = () => setPage(p => (p + 1) % PAGES.length);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const sortedRecords = useMemo(() => {
    const list = [...behaviour.records];
    const dir = sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      if (sortKey === 'points') return (a.points - b.points) * dir;
      if (sortKey === 'action') {
        const cmp = a.action.localeCompare(b.action) || a.info.localeCompare(b.info);
        return cmp * dir;
      }
      const cmp = parseDate(a.date) - parseDate(b.date) || a.type.localeCompare(b.type);
      return cmp * dir;
    });
    return list;
  }, [behaviour.records, sortKey, sortDir]);

  const total = totalNegativePoints(behaviour.records);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Purple header with angled base ── */}
      <LinearGradient colors={[PURPLE, PURPLE_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Behaviour</Text>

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

        {/* ── Pages ── */}
        {page === 0 && (
          <RecordsPage
            records={sortedRecords}
            total={total}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={toggleSort}
            onOpen={setDetail}
          />
        )}
        {page === 1 && <LessonPage subjects={behaviour.lessons} />}
        {page === 2 && (
          <View style={styles.card}>
            {behaviour.detentions.length === 0 ? (
              <Text style={styles.emptyText}>No detentions recorded.</Text>
            ) : behaviour.detentions.map((d, i) => (
              <View key={d.id} style={[styles.detailBlock, i > 0 && styles.detailBlockDivider]}>
                <Field label="Date"       value={d.date} />
                <Field label="Description" value={d.description} />
                <Field label="Location"   value={d.location} />
                <Field label="Start Time" value={d.startTime} />
                <Field label="End Time"   value={d.endTime} />
                <Field
                  label="Attended"
                  value={d.attended}
                  valueStyle={d.attended === 'Attended' ? styles.valueGood : styles.valueBad}
                />
              </View>
            ))}
          </View>
        )}
        {page === 3 && (
          <View style={styles.card}>
            {behaviour.reportCards.length === 0 ? (
              <Text style={styles.emptyText}>No report cards issued.</Text>
            ) : behaviour.reportCards.map((r, i) => (
              <View key={r.id} style={[styles.detailBlock, i > 0 && styles.detailBlockDivider]}>
                <Field label="Start Date" value={r.startDate} />
                <Field label="End Date"   value={r.endDate} />
                <Field label="Behaviour Type" value={r.behaviourType} />
                <Field label="Comment"    value={r.comment} />
                <Text style={styles.fieldLabel}>Details</Text>
                <TouchableOpacity
                  style={styles.detailsBtn}
                  activeOpacity={0.7}
                  onPress={() => setDetailsText(r.details)}
                >
                  <Search size={wp('5.5%')} color="#3B82F6" strokeWidth={2} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* ── Record detail ── */}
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
              <Field label="Date"    value={detail?.date ?? ''} />
              <Field label="Action"  value={detail?.action ?? ''} />
              <Field label="Subject & Info" value={detail?.info ?? ''} />
              <Field label="Recorded By" value={detail?.teacher ?? ''} />
              <Field label="Comment"  value={detail?.comment ?? ''} />
              <Text style={styles.fieldLabel}>Points</Text>
              <Text style={styles.modalPoints}>{detail?.points}</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── Report card details ── */}
      <Modal
        visible={detailsText !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsText(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report Card Details</Text>
              <TouchableOpacity onPress={() => setDetailsText(null)} hitSlop={8}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalBody}>{detailsText}</Text>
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
                  {active && <Check size={wp('4.5%')} color={PURPLE} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

/* ── Page 1: Behaviour records table ── */
function RecordsPage({ records, total, sortKey, sortDir, onSort, onOpen }: {
  records: BehaviourRecord[];
  total: number;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  onOpen: (r: BehaviourRecord) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.totalStrip}>
        <Text style={styles.totalLabel}>Total Negative Points: </Text>
        <Text style={styles.totalValue}>{total}</Text>
      </View>

      <View style={styles.tableHead}>
        <SortHeader label="Type & Date"   flex={42} active={sortKey === 'type'}   dir={sortDir} onPress={() => onSort('type')} />
        <View style={styles.headDivider} />
        <SortHeader label="Action & Info" flex={36} active={sortKey === 'action'} dir={sortDir} onPress={() => onSort('action')} />
        <View style={styles.headDivider} />
        <SortHeader label="Points"        flex={22} active={sortKey === 'points'} dir={sortDir} onPress={() => onSort('points')} />
      </View>

      {records.length === 0 ? (
        <Text style={styles.emptyText}>No behaviour records.</Text>
      ) : records.map(r => (
        <TouchableOpacity
          key={r.id}
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => onOpen(r)}
        >
          <View style={styles.colType}>
            <Text style={styles.rowDate}>{r.date}</Text>
            <Text style={styles.rowType}>{r.type}</Text>
          </View>
          <View style={styles.colAction}>
            <Text style={styles.rowAction}>{r.action}</Text>
            <Text style={styles.rowInfo}>{r.info}</Text>
          </View>
          <View style={styles.colPoints}>
            <Text style={styles.rowPoints}>{r.points}</Text>
            <ChevronRight size={wp('5%')} color="#CBD5E1" strokeWidth={2.5} />
          </View>
        </TouchableOpacity>
      ))}

      <View style={styles.totalStripFooter}>
        <Text style={styles.totalLabel}>Total Negative Points: </Text>
        <Text style={styles.totalValue}>{total}</Text>
      </View>
    </View>
  );
}

function SortHeader({ label, flex, active, dir, onPress }: {
  label: string; flex: number; active: boolean; dir: SortDir; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[styles.headCell, { flex }]} activeOpacity={0.6} onPress={onPress}>
      <Text style={[styles.headText, active && styles.headTextActive]} numberOfLines={1}>{label}</Text>
      <View style={styles.sortIcons}>
        <ChevronUp
          size={wp('2.6%')}
          color={active && dir === 'asc' ? PURPLE_DARK : '#CBD5E1'}
          strokeWidth={3}
        />
        <ChevronDown
          size={wp('2.6%')}
          color={active && dir === 'desc' ? PURPLE_DARK : '#CBD5E1'}
          strokeWidth={3}
        />
      </View>
    </TouchableOpacity>
  );
}

/* ── Page 2: Lesson behaviour donuts ── */
function LessonPage({ subjects }: { subjects: LessonSubject[] }) {
  if (subjects.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.emptyText}>No lesson behaviour recorded.</Text>
      </View>
    );
  }
  return (
    <View style={{ gap: hp('2%') }}>
      {subjects.map(s => (
        <View key={s.subject} style={styles.chartCard}>
          <Text style={styles.chartTitle}>{s.subject}</Text>
          <Donut slices={s.slices} />
          <View style={styles.legend}>
            {s.slices.map(sl => (
              <View key={sl.label} style={styles.legendItem}>
                <View style={[styles.legendRing, { borderColor: sliceColor(sl.label) }]} />
                <Text style={styles.legendText}>
                  {sl.label} <Text style={styles.legendPct}>{sl.percent}%</Text>
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

function Donut({ slices }: { slices: { label: string; percent: number }[] }) {
  return (
    <DonutChart
      slices={slices.map(s => ({ key: s.label, percent: s.percent, color: sliceColor(s.label) }))}
    />
  );
}

function Field({ label, value, valueStyle }: { label: string; value: string; valueStyle?: any }) {
  return (
    <>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={[styles.fieldValue, valueStyle]}>{value || ' '}</Text>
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

  /* Card */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    borderRadius: wp('1.5%'),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyText: {
    fontSize: wp('3.6%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('4%'),
  },

  /* Records table */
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
  totalValue: { fontSize: wp('5%'), color: '#EF4444', fontWeight: '700' },

  tableHead: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.4%'),
  },
  headCell: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  headText: { fontSize: wp('3.5%'), color: '#94A3B8' },
  headTextActive: { color: '#475569', fontWeight: '600' },
  headDivider: { width: 1, height: hp('2.2%'), backgroundColor: '#DDE3EC', marginHorizontal: wp('2%') },
  sortIcons: { justifyContent: 'center', alignItems: 'center' },

  row: {
    flexDirection: 'row',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'),
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },
  colType:   { flex: 42, paddingRight: wp('2%') },
  colAction: { flex: 36, paddingRight: wp('2%') },
  colPoints: { flex: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: wp('2%') },
  rowDate: { fontSize: wp('3.6%'), color: '#9CA3AF', marginBottom: hp('0.4%') },
  rowType: { fontSize: wp('4.2%'), color: '#1F2937' },
  rowAction: { fontSize: wp('3.6%'), color: '#9CA3AF', marginBottom: hp('0.4%') },
  rowInfo: { fontSize: wp('4.2%'), color: '#1F2937' },
  rowPoints: { fontSize: wp('4.8%'), color: '#EF4444', fontWeight: '600' },

  /* Charts */
  chartCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  chartTitle: {
    fontSize: wp('4.4%'), color: '#94A3B8', fontWeight: '500',
    textAlign: 'center',
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', marginTop: hp('1%') },
  legendItem: {
    width: '50%', flexDirection: 'row', alignItems: 'flex-start',
    gap: wp('2%'), paddingRight: wp('2%'), paddingVertical: hp('0.8%'),
  },
  legendRing: {
    width: wp('3.6%'), height: wp('3.6%'), borderRadius: wp('1.8%'),
    borderWidth: 2.5, marginTop: hp('0.3%'),
  },
  legendText: { flex: 1, fontSize: wp('3.5%'), color: '#1F2937', lineHeight: wp('4.8%') },
  legendPct: { fontWeight: '700' },

  /* Field blocks (detentions / report cards / modals) */
  detailBlock: { paddingHorizontal: wp('4%'), paddingVertical: hp('2%') },
  detailBlockDivider: { borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  fieldLabel: { fontSize: wp('3.7%'), color: '#94A3B8', marginTop: hp('1.2%') },
  fieldValue: { fontSize: wp('4.3%'), color: '#1F2937', marginTop: hp('0.4%') },
  valueGood: { color: '#059669' },
  valueBad: { color: '#DC2626' },
  detailsBtn: { paddingTop: hp('0.8%') },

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
    gap: wp('3%'), marginBottom: hp('0.5%'),
  },
  modalTitle: { flex: 1, fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  modalBody: { fontSize: wp('3.9%'), color: '#374151', lineHeight: wp('5.6%'), marginTop: hp('1%') },
  modalPoints: { fontSize: wp('6%'), color: '#EF4444', fontWeight: '700', marginTop: hp('0.4%') },

  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#F3E8FF', borderColor: PURPLE },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
