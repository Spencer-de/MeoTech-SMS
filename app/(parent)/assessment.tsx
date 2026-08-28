import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronLeft, ChevronRight, Plus, Minus, Check,
} from 'lucide-react-native';
import { getActiveChild, subscribe, type Child } from '../../data/childrenStore';
import {
  getAssessment, toneFor, YEARS,
  type GridSubject, type Tone, type YearKey,
} from '../../data/assessmentStore';

const CORAL = '#F5765C';
const CORAL_DARK = '#F0674B';
const PAGE_BG = '#EEF2F7';

const PAGES = ['Attainment Summary', 'KS4', 'KS3'] as const;

const INTROS = [
  'The information below provides current data on the progress of your child in Attainment Summary. The table shows their KS2 attainment level as well as their Attainment grade and Effort grade for each term, the final column shows your child’s current target level which is colour coded according to the below key.',
  'This grid is an example of a straight forward way grids can be displayed with using formula for colour coding.',
  'This grid shows an example of using sub-grids to show additional information — if you tap the “+” next to the subject name the additional information can be viewed for the subject.',
];

/** Fixed colours for the summary grid, one per row group */
const SUMMARY_COLORS = {
  ks2:    '#FCD9A0',
  autumn: '#A7EBC5',
  spring: '#A9D5F5',
  summer: '#C9B6F0',
  target: '#A7EBC5',
};

/** Formula-driven colours for the KS grids */
const TONE_COLORS: Record<Tone, string> = {
  above:   '#B6EFC6',
  at:      '#FBF08A',
  below:   '#F9C7CB',
  unknown: '#E5E7EB',
};

export default function ParentAssessmentScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [page, setPage] = useState(0);
  const [year, setYear] = useState<YearKey>('current');
  const [yearOpen, setYearOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const data = useMemo(() => getAssessment(child.id, year), [child.id, year]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const prevPage = () => setPage(p => (p - 1 + PAGES.length) % PAGES.length);
  const nextPage = () => setPage(p => (p + 1) % PAGES.length);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Coral header with angled base ── */}
      <LinearGradient colors={[CORAL, CORAL_DARK] as const} style={styles.header}>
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
        {/* ── Year selector ── */}
        <View style={styles.yearWrap}>
          <TouchableOpacity style={styles.yearBox} activeOpacity={0.8} onPress={() => setYearOpen(true)}>
            <Text style={styles.yearText}>{year}</Text>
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

        <Text style={styles.intro}>{INTROS[page]}</Text>

        {/* ── Page 1: attainment summary ── */}
        {page === 0 && data.summary.map(s => (
          <View key={s.subject} style={styles.card}>
            <Text style={styles.subjectTitle}>{s.subject}</Text>
            <GradeRow label="KS2 Level"                value={s.ks2}               color={SUMMARY_COLORS.ks2} />
            <GradeRow label="Autumn - Attainment Level" value={s.autumnAttainment} color={SUMMARY_COLORS.autumn} />
            <GradeRow label="Autumn - Effort Level"     value={s.autumnEffort}     color={SUMMARY_COLORS.autumn} />
            <GradeRow label="Spring - Attainment Level" value={s.springAttainment} color={SUMMARY_COLORS.spring} />
            <GradeRow label="Spring - Effort Level"     value={s.springEffort}     color={SUMMARY_COLORS.spring} />
            <GradeRow label="Summer - Attainment Level" value={s.summerAttainment} color={SUMMARY_COLORS.summer} />
            <GradeRow label="Summer - Effort Level"     value={s.summerEffort}     color={SUMMARY_COLORS.summer} />
            <GradeRow label="Current Target"            value={s.target}           color={SUMMARY_COLORS.target} />
          </View>
        ))}

        {/* ── Page 2: KS4 grid ── */}
        {page === 1 && data.ks4.map(g => (
          <View key={g.subject} style={styles.card}>
            <Text style={styles.subjectTitle}>{g.subject}</Text>
            <TermRows grid={g} />
          </View>
        ))}

        {/* ── Page 3: KS3 grid with sub-grids ── */}
        {page === 2 && data.ks3.map(g => {
          const open = expanded === g.subject;
          return (
            <View key={g.subject} style={styles.card}>
              <TouchableOpacity
                style={styles.subjectRow}
                activeOpacity={0.7}
                onPress={() => setExpanded(open ? null : g.subject)}
              >
                <Text style={styles.subjectTitle}>{g.subject}</Text>
                <View style={styles.expandBtn}>
                  {open
                    ? <Minus size={wp('4.2%')} color="#FFFFFF" strokeWidth={3} />
                    : <Plus  size={wp('4.2%')} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </TouchableOpacity>

              <TermRows grid={g} />

              {open && (
                <View style={styles.subGrid}>
                  {g.details.map(d => (
                    <GradeRow
                      key={d.label}
                      label={d.label}
                      value={d.value}
                      color={TONE_COLORS[toneFor(d.value, g.target)]}
                      small
                    />
                  ))}
                </View>
              )}
            </View>
          );
        })}

        {/* ── Key ── */}
        <View style={styles.card}>
          <Text style={styles.subjectTitle}>Key</Text>
          <KeyRow color={TONE_COLORS.above} label="Above target" />
          <KeyRow color={TONE_COLORS.at}    label="On target" />
          <KeyRow color={TONE_COLORS.below} label="Below target" />
          <KeyRow color={TONE_COLORS.unknown} label="Target level" />
        </View>
      </ScrollView>

      {/* ── Year picker ── */}
      <Modal
        visible={yearOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setYearOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setYearOpen(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Academic year</Text>
            {YEARS.map(y => {
              const active = y === year;
              return (
                <TouchableOpacity
                  key={y}
                  style={[styles.optionRow, active && styles.optionRowActive]}
                  activeOpacity={0.8}
                  onPress={() => { setYear(y); setYearOpen(false); }}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {y === 'current' ? 'Current year' : 'Previous year'}
                  </Text>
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

function TermRows({ grid }: { grid: GridSubject }) {
  return (
    <>
      <GradeRow label="Autumn" value={grid.autumn} color={TONE_COLORS[toneFor(grid.autumn, grid.target)]} />
      <GradeRow label="Spring" value={grid.spring} color={TONE_COLORS[toneFor(grid.spring, grid.target)]} />
      <GradeRow label="Summer" value={grid.summer} color={TONE_COLORS[toneFor(grid.summer, grid.target)]} />
      <GradeRow label="Target" value={grid.target} color={TONE_COLORS.unknown} />
    </>
  );
}

function GradeRow({ label, value, color, small }: {
  label: string; value: string; color: string; small?: boolean;
}) {
  return (
    <View style={styles.gradeRow}>
      <Text style={[styles.gradeLabel, small && styles.gradeLabelSmall]} numberOfLines={1}>{label}</Text>
      <View style={[styles.chip, { backgroundColor: color }]}>
        <Text style={styles.chipText}>{value}</Text>
      </View>
    </View>
  );
}

function KeyRow({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.gradeRow}>
      <Text style={styles.gradeLabel}>{label}</Text>
      <View style={[styles.chip, { backgroundColor: color }]} />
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

  /* Year selector */
  yearWrap: { alignItems: 'center', marginTop: hp('2%') },
  yearBox: {
    minWidth: wp('40%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('1%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
    alignItems: 'center',
  },
  yearText: { fontSize: wp('4%'), color: '#1F2937' },

  /* Pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('6%'), marginTop: hp('1.5%'),
  },
  pagerTitle: { flex: 1, fontSize: wp('5.4%'), color: '#1F2937', fontWeight: '500', textAlign: 'center' },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: wp('2%'),
    marginTop: hp('1.2%'),
  },
  dot: {
    width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%'),
    backgroundColor: '#CBD5E1',
  },
  dotActive: { backgroundColor: '#2563EB' },

  intro: {
    fontSize: wp('4.3%'), color: '#374151', lineHeight: wp('6.2%'),
    paddingHorizontal: wp('4%'), marginTop: hp('2.5%'),
  },

  /* Cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.8%'),
    paddingBottom: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  subjectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subjectTitle: {
    fontSize: wp('5%'), color: '#1F2937', fontWeight: '700',
    marginBottom: hp('1.2%'), paddingHorizontal: wp('1%'),
  },
  expandBtn: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('1%'),
    backgroundColor: CORAL,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: hp('1.2%'),
  },

  gradeRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: wp('3%'), paddingVertical: hp('0.55%'),
  },
  gradeLabel: { flex: 1, fontSize: wp('4.1%'), color: '#1F2937' },
  gradeLabelSmall: { fontSize: wp('3.8%'), color: '#4B5563' },
  chip: {
    width: wp('16%'),
    borderRadius: wp('0.8%'),
    paddingVertical: hp('0.6%'),
    alignItems: 'center',
  },
  chipText: { fontSize: wp('4%'), color: '#1F2937' },

  subGrid: {
    marginTop: hp('1.2%'), paddingTop: hp('1%'),
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },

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
  optionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.4%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  optionRowActive: { backgroundColor: '#FEE9E4', borderColor: CORAL_DARK },
  optionText: { fontSize: wp('4%'), color: '#1F2937' },
  optionTextActive: { color: '#B91C1C', fontWeight: '700' },
});
