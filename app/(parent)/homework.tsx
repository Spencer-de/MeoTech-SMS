import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronLeft, ChevronRight, Check, X, Play, ChevronDown,
} from 'lucide-react-native';
import { getActiveChild, subscribe, type Child } from '../../data/childrenStore';
import {
  getCurrentHomework, getPastHomework, getHomeworkReport, type Homework,
} from '../../data/homeworkStore';

const BLUE = '#4C9BE8';
const BLUE_DARK = '#2F7FD1';
const PAGE_BG = '#EEF2F7';

const PAGES = ['Current', 'Past', 'Report'] as const;

const TONE_BG = {
  urgent: '#FAEBD7',
  done:   '#DCEFD8',
  plain:  '#FFFFFF',
};

const TONE_LABEL = {
  urgent: '#E8901F',
  done:   '#3E9F45',
  plain:  '#1F2937',
};

export default function ParentHomeworkScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [page, setPage] = useState(0);
  const [detail, setDetail] = useState<Homework | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const current = useMemo(() => getCurrentHomework(child.id), [child.id]);
  const past    = useMemo(() => getPastHomework(child.id), [child.id]);
  const report  = useMemo(() => getHomeworkReport(child.id), [child.id]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const prevPage = () => setPage(p => (p - 1 + PAGES.length) % PAGES.length);
  const nextPage = () => setPage(p => (p + 1) % PAGES.length);

  const list = page === 0 ? current : past;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Blue header with angled base ── */}
      <LinearGradient colors={[BLUE, BLUE_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My homework</Text>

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

        {/* ── Current / Past ── */}
        {page < 2 && (
          list.length === 0 ? (
            <View style={[styles.card, { backgroundColor: '#FFFFFF' }]}>
              <Text style={styles.emptyText}>
                {page === 0 ? 'No homework is currently set.' : 'No past homework to show.'}
              </Text>
            </View>
          ) : list.map(hw => (
            <TouchableOpacity
              key={hw.id}
              style={[styles.card, { backgroundColor: TONE_BG[hw.tone] }]}
              activeOpacity={0.85}
              onPress={() => setDetail(hw)}
            >
              <View style={styles.row}>
                <Text style={styles.label}>Due:</Text>
                <Text style={styles.value}>
                  <Text style={[styles.dueLabel, { color: TONE_LABEL[hw.tone] }, hw.tone !== 'plain' && styles.dueLabelBold]}>
                    {hw.dueLabel}
                  </Text>
                  {' '}{hw.dueDate}
                </Text>
              </View>
              <Row label="Name:"            value={hw.name} />
              <Row label="Subject & Class:" value={hw.subject} />
              <Row label="Available:"       value={hw.available} />
              <Row label="Submission:"      value={hw.submission} />
              <View style={styles.row}>
                <Text style={styles.label}>Completed:</Text>
                {hw.completed
                  ? <Check size={wp('7%')} color="#3E9F45" strokeWidth={3} />
                  : <X     size={wp('7%')} color="#E74C3C" strokeWidth={3} />}
              </View>
              <Row label="Received:" value={hw.received} />
            </TouchableOpacity>
          ))
        )}

        {/* ── Report ── */}
        {page === 2 && (
          report.length === 0 ? (
            <View style={[styles.card, { backgroundColor: '#FFFFFF' }]}>
              <Text style={styles.emptyText}>No homework report available.</Text>
            </View>
          ) : report.map(r => {
            const open = expanded === r.code;
            const outstanding = Math.max(0, r.set - r.completed);
            const pct = r.set === 0 ? 0 : Math.round((r.completed / r.set) * 100);
            return (
              <View key={r.code} style={styles.reportCard}>
                <TouchableOpacity
                  style={styles.reportHead}
                  activeOpacity={0.7}
                  onPress={() => setExpanded(open ? null : r.code)}
                >
                  {open
                    ? <ChevronDown size={wp('5%')} color="#1F2937" strokeWidth={2.5} />
                    : <Play size={wp('4.2%')} color="#1F2937" fill="#1F2937" />}
                  <Text style={styles.reportCode}>{r.code}</Text>
                </TouchableOpacity>

                {open && (
                  <View style={styles.reportBody}>
                    <Row label="Subject:"     value={r.subject} />
                    <Row label="Set:"         value={String(r.set)} />
                    <Row label="Completed:"   value={String(r.completed)} />
                    <Row label="Outstanding:" value={String(outstanding)} />
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${pct}%` }]} />
                    </View>
                    <Text style={styles.barLabel}>{pct}% completed</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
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
              <Text style={styles.modalTitle} numberOfLines={2}>{detail?.name}</Text>
              <TouchableOpacity onPress={() => setDetail(null)} hitSlop={8}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Field label="Subject & Class" value={`${detail?.subject} · ${detail?.className}`} />
              <Field label="Set By"          value={detail?.teacher ?? ''} />
              <Field label="Due"             value={`${detail?.dueLabel} · ${detail?.dueDate}`} />
              <Field label="Available From"  value={detail?.available ?? ''} />
              <Field label="Submission"      value={detail?.submission ?? ''} />
              <Field label="Received"        value={detail?.received || '—'} />
              <Field label="Task"            value={detail?.description ?? ''} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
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

  /* Homework cards */
  card: {
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4.5%'),
    paddingVertical: hp('1.6%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: wp('3%'), paddingVertical: hp('1%'),
  },
  label: { fontSize: wp('4.1%'), color: '#1F2937', fontWeight: '700' },
  value: { flex: 1, fontSize: wp('4.1%'), color: '#1F2937', textAlign: 'right' },
  dueLabel: { fontSize: wp('4.1%') },
  dueLabelBold: { fontWeight: '700' },
  emptyText: {
    fontSize: wp('3.8%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('3%'),
  },

  /* Report accordion */
  reportCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('1.6%'),
    borderRadius: wp('1.5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  reportHead: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('4.5%'), paddingVertical: hp('2%'),
  },
  reportCode: { fontSize: wp('4.4%'), color: '#1F2937', fontWeight: '500' },
  reportBody: {
    paddingHorizontal: wp('4.5%'), paddingBottom: hp('2%'),
    borderTopWidth: 1, borderTopColor: '#F1F5F9',
  },
  barTrack: {
    height: hp('1%'), borderRadius: hp('0.5%'),
    backgroundColor: '#E5E7EB', marginTop: hp('1.5%'), overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: '#3E9F45' },
  barLabel: { fontSize: wp('3.4%'), color: '#6B7280', marginTop: hp('0.6%'), textAlign: 'right' },

  /* Modal */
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
  fieldValue: { fontSize: wp('4.2%'), color: '#1F2937', marginTop: hp('0.4%'), lineHeight: wp('5.8%') },
});
