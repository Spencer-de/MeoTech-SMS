import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Modal, Pressable, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  Check, X, ArrowLeftRight,
} from 'lucide-react-native';

const CLASSES = ['Primary 4A', 'Primary 5A', 'Primary 6A', 'JHS 1', 'JHS 2', 'JHS 3'];
const SUBJECTS = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6', 'Period 7', 'Period 8'];
const DURATIONS = ['30 min', '45 min', '60 min', '90 min'];
const COMPETENCIES = [
  'Critical Thinking',
  'Creativity & Innovation',
  'Communication & Collaboration',
  'Cultural Identity',
  'Personal Development',
  'Digital Literacy',
];

type LessonStatus = 'current' | 'previous';

type LessonPlan = {
  id: number;
  title: string;
  class: string;
  subject: string;
  day: string;
  period: string;
  duration: string;
  strand: string;
  subStrand: string;
  indicatorCode: string;
  contentStdCode: string;
  perfIndicator: string;
  coreCompetencies: string[];
  keywords: string;
  tlrs: string;
  ref: string;
  phase1: string;
  phase2: string;
  phase3: string;
  date: string;
  status: LessonStatus;
};

const SHORT_DAY: Record<string, string> = {
  Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu', Friday: 'Fri',
};
const DAY_KEYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function periodNumber(period: string): string {
  const match = period.match(/(\d+)/);
  return match ? match[1] : 'Reg';
}

const INITIAL_PLANS: LessonPlan[] = [
  {
    id: 1, title: 'Fractions & Decimals', class: 'Primary 4A', subject: 'Mathematics',
    day: 'Monday', period: 'Period 2', duration: '60 min',
    strand: 'Number', subStrand: 'Number Operations',
    indicatorCode: 'B4.1.2.1', contentStdCode: 'B4.1.2',
    perfIndicator: 'Learners will be able to identify and represent fractions and decimals.',
    coreCompetencies: ['Critical Thinking', 'Communication & Collaboration'],
    keywords: 'fraction, decimal, equivalence, numerator, denominator',
    tlrs: 'Fraction chart, counters, worksheets',
    ref: "Mathematics Pupil's Book 4, pg. 24",
    phase1: 'Revise previous lesson on whole numbers using flashcards.',
    phase2: 'Introduce fractions using visual examples. Group work with manipulatives.',
    phase3: 'Quick quiz on fraction identification. Assign exercise 5.',
    date: 'Apr 19',
    status: 'current',
  },
  {
    id: 2, title: 'Number Patterns', class: 'JHS 1', subject: 'Mathematics',
    day: 'Tuesday', period: 'Period 3', duration: '60 min',
    strand: 'Algebra', subStrand: 'Patterns & Relations',
    indicatorCode: 'B7.2.1.1', contentStdCode: 'B7.2.1',
    perfIndicator: 'Learners will identify and extend number patterns.',
    coreCompetencies: ['Critical Thinking', 'Creativity & Innovation'],
    keywords: 'pattern, sequence, rule, term',
    tlrs: 'Pattern charts, calculators',
    ref: "Mathematics Pupil's Book 7, pg. 41",
    phase1: 'Discuss patterns observed in the classroom.',
    phase2: 'Demonstrate identifying patterns; group practice.',
    phase3: 'Pair-share examples. Homework: complete pg. 43.',
    date: 'Apr 18',
    status: 'current',
  },
  {
    id: 3, title: 'Paragraph Writing Techniques', class: 'Primary 5A', subject: 'English Language',
    day: 'Wednesday', period: 'Period 4', duration: '45 min',
    strand: 'Composition Writing', subStrand: 'Paragraph Development',
    indicatorCode: 'B5.3.1.2', contentStdCode: 'B5.3.1',
    perfIndicator: 'Learners will construct cohesive paragraphs.',
    coreCompetencies: ['Communication & Collaboration', 'Personal Development'],
    keywords: 'topic sentence, supporting details, conclusion',
    tlrs: 'Sample paragraphs, lined paper',
    ref: "English Pupil's Book 5, pg. 18",
    phase1: 'Read aloud a sample paragraph and discuss.',
    phase2: 'Teach topic sentence + supporting ideas; guided practice.',
    phase3: 'Peer review of one paragraph each. Take-home essay.',
    date: 'Apr 17',
    status: 'current',
  },
  {
    id: 4, title: 'Place Value Review', class: 'Primary 4A', subject: 'Mathematics',
    day: 'Monday', period: 'Period 1', duration: '45 min',
    strand: 'Number', subStrand: 'Number Sense',
    indicatorCode: 'B4.1.1.1', contentStdCode: 'B4.1.1',
    perfIndicator: 'Learners will recall and apply place value to 4-digit numbers.',
    coreCompetencies: ['Critical Thinking'],
    keywords: 'place value, units, tens, hundreds',
    tlrs: 'Place value chart, base-ten blocks',
    ref: "Mathematics Pupil's Book 4, pg. 12",
    phase1: 'Quick recap of last term\'s number work.',
    phase2: 'Whole-class examples with place value chart.',
    phase3: 'Class quiz and exit ticket.',
    date: 'Mar 22',
    status: 'previous',
  },
  {
    id: 5, title: 'Photosynthesis Basics', class: 'JHS 2', subject: 'Integrated Science',
    day: 'Thursday', period: 'Period 5', duration: '60 min',
    strand: 'Diversity of Matter', subStrand: 'Cells & Life',
    indicatorCode: 'B8.4.2.1', contentStdCode: 'B8.4.2',
    perfIndicator: 'Learners describe how plants make food through photosynthesis.',
    coreCompetencies: ['Critical Thinking', 'Cultural Identity'],
    keywords: 'photosynthesis, chlorophyll, sunlight, glucose',
    tlrs: 'Leaf samples, posters, microscope',
    ref: "Science Pupil's Book 8, pg. 56",
    phase1: 'Discuss what plants need to survive.',
    phase2: 'Demonstrate the photosynthesis equation; group experiment.',
    phase3: 'Quick recap and class discussion.',
    date: 'Mar 14',
    status: 'previous',
  },
];

const BLANK_DRAFT: Omit<LessonPlan, 'id' | 'date'> = {
  title: '',
  class: 'Primary 4A', subject: 'Mathematics',
  day: 'Monday', period: 'Period 1', duration: '60 min',
  strand: '', subStrand: '',
  indicatorCode: '', contentStdCode: '', perfIndicator: '',
  coreCompetencies: [],
  keywords: '', tlrs: '', ref: '',
  phase1: '', phase2: '', phase3: '',
  status: 'current',
};

type SectionKey = 'class' | 'curriculum' | 'resources' | 'phases';

const STATUS_LABEL: Record<LessonStatus, string> = {
  current:  'Current',
  previous: 'Previous',
};

export default function LessonNoteScreen() {
  const [plans, setPlans] = useState<LessonPlan[]>(INITIAL_PLANS);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ ...BLANK_DRAFT });
  const [expanded, setExpanded] = useState<SectionKey | null>('class');
  const unread = 1;

  // Main view: day + status
  const [dayIdx, setDayIdx] = useState(0);
  const [status, setStatus] = useState<LessonStatus>('current');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  // Viewer for an existing plan
  const [viewingPlan, setViewingPlan] = useState<LessonPlan | null>(null);

  // Track which dropdown is open inside the create form
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const day = DAY_KEYS[dayIdx];

  const dayPlans = plans
    .filter(p => p.day === day && p.status === status)
    .sort((a, b) => {
      const ap = parseInt(periodNumber(a.period), 10) || 0;
      const bp = parseInt(periodNumber(b.period), 10) || 0;
      return ap - bp;
    });

  const goPrevDay = () => setDayIdx(i => (i - 1 + DAY_KEYS.length) % DAY_KEYS.length);
  const goNextDay = () => setDayIdx(i => (i + 1) % DAY_KEYS.length);

  const openCreate = () => {
    setDraft({ ...BLANK_DRAFT });
    setOpenDropdown(null);
    setExpanded('class');
    setCreating(true);
  };

  const updateDraft = <K extends keyof typeof draft>(key: K, value: typeof draft[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }));
  };

  const toggleCompetency = (c: string) => {
    setDraft(prev => ({
      ...prev,
      coreCompetencies: prev.coreCompetencies.includes(c)
        ? prev.coreCompetencies.filter(x => x !== c)
        : [...prev.coreCompetencies, c],
    }));
  };

  const savePlan = () => {
    if (!draft.title.trim())  { Alert.alert('Missing title',  'Please enter a lesson title.'); return; }
    if (!draft.strand.trim()) { Alert.alert('Missing strand', 'Please enter the strand.'); return; }
    if (!draft.phase1.trim() && !draft.phase2.trim()) {
      Alert.alert('Missing content', 'Please fill in at least the Starter or Main phase.'); return;
    }
    const today = new Date();
    const date = `${today.toLocaleString('en-US', { month: 'short' })} ${today.getDate()}`;
    setPlans(prev => [{ id: Date.now(), date, ...draft }, ...prev]);
    setCreating(false);
    Alert.alert('Saved', `Lesson plan "${draft.title}" saved.`);
  };

  const toggleSection = (key: SectionKey) => {
    setExpanded(prev => (prev === key ? null : key));
  };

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

          <Text style={styles.headerTitle}>Lesson Plans</Text>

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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('14%') }}>
        {/* Teacher name with switch arrows */}
        <View style={styles.nameRow}>
          <Text style={styles.teacherName}>Teacher Demo</Text>
          <ArrowLeftRight size={wp('5%')} color="#1F2937" />
        </View>

        {/* Status filter pill */}
        <View style={styles.statusRow}>
          <TouchableOpacity
            style={styles.statusPill}
            activeOpacity={0.8}
            onPress={() => setStatusMenuOpen(true)}
          >
            <Text style={styles.statusText}>{STATUS_LABEL[status]}</Text>
            <ChevronDown size={wp('4%')} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Day pager */}
        <View style={styles.pagerRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={goPrevDay} activeOpacity={0.7}>
            <ChevronLeft size={wp('6%')} color="#6B7280" />
          </TouchableOpacity>
          <View style={styles.pagerCenter}>
            <Text style={styles.pagerDay}>{SHORT_DAY[day]}</Text>
            <View style={styles.dotsRow}>
              {DAY_KEYS.map((_, i) => (
                <View key={i} style={[styles.dot, i === dayIdx && styles.dotActive]} />
              ))}
            </View>
          </View>
          <TouchableOpacity style={styles.arrowBtn} onPress={goNextDay} activeOpacity={0.7}>
            <ChevronRight size={wp('6%')} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Plan cards for the selected day */}
        <View style={styles.cardsWrap}>
          {dayPlans.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No {STATUS_LABEL[status].toLowerCase()} lesson plans for {day}.
              </Text>
            </View>
          ) : (
            dayPlans.map(p => (
              <TouchableOpacity
                key={p.id}
                style={styles.card}
                activeOpacity={0.85}
                onPress={() => setViewingPlan(p)}
              >
                <Row label="Period:"   value={`${SHORT_DAY[p.day]}:${periodNumber(p.period)}`} emphasis />
                <Row label="Subject:"  value={p.subject || '-'} />
                <Row label="Title:"    value={p.title || '-'} />
                <Row label="Class:"    value={p.class  || '-'} />
                <Row label="Strand:"   value={p.strand || '-'} />
                <Row label="Duration:" value={p.duration} />
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      {/* View plan modal */}
      <Modal
        visible={viewingPlan !== null}
        animationType="slide"
        onRequestClose={() => setViewingPlan(null)}
      >
        {viewingPlan && (
          <SafeAreaView style={styles.container} edges={['top']}>
            <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.header}>
              <View style={styles.headerRow}>
                <TouchableOpacity
                  style={styles.iconCircle}
                  activeOpacity={0.8}
                  onPress={() => setViewingPlan(null)}
                >
                  <X size={wp('5%')} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Lesson Plan</Text>
                <View style={{ width: wp('11%') }} />
              </View>
            </LinearGradient>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.viewerContent}
            >
              {/* Title block */}
              <View style={styles.viewerTitleBlock}>
                <Text style={styles.viewerTitle}>{viewingPlan.title}</Text>
                <View style={styles.viewerChipsRow}>
                  <View style={styles.viewerChip}>
                    <Text style={styles.viewerChipText}>{viewingPlan.class}</Text>
                  </View>
                  <View style={styles.viewerChip}>
                    <Text style={styles.viewerChipText}>{viewingPlan.subject}</Text>
                  </View>
                  <View style={[styles.viewerChip, viewingPlan.status === 'previous' && { backgroundColor: '#FEF3C7' }]}>
                    <Text style={[styles.viewerChipText, viewingPlan.status === 'previous' && { color: '#92400E' }]}>
                      {STATUS_LABEL[viewingPlan.status]}
                    </Text>
                  </View>
                </View>
                <Text style={styles.viewerDate}>Saved {viewingPlan.date}</Text>
              </View>

              {/* Class info */}
              <ViewerCard title="Class Information">
                <ViewerRow label="Class"    value={viewingPlan.class} />
                <ViewerRow label="Subject"  value={viewingPlan.subject} />
                <ViewerRow label="Day"      value={viewingPlan.day} />
                <ViewerRow label="Period"   value={viewingPlan.period} />
                <ViewerRow label="Duration" value={viewingPlan.duration} />
              </ViewerCard>

              {/* Curriculum */}
              <ViewerCard title="Curriculum Details">
                <ViewerRow label="Strand"            value={viewingPlan.strand} />
                <ViewerRow label="Sub-Strand"        value={viewingPlan.subStrand} />
                <ViewerRow label="Indicator Code"    value={viewingPlan.indicatorCode} />
                <ViewerRow label="Content Standards" value={viewingPlan.contentStdCode} />
                <ViewerBlock label="Performance Indicator" value={viewingPlan.perfIndicator} />
              </ViewerCard>

              {/* Learning Setup */}
              <ViewerCard title="Learning Setup & Resources">
                <Text style={styles.viewerLabel}>Core Competencies</Text>
                {viewingPlan.coreCompetencies.length === 0 ? (
                  <Text style={styles.viewerEmpty}>—</Text>
                ) : (
                  <View style={styles.tagRow}>
                    {viewingPlan.coreCompetencies.map(c => (
                      <View key={c} style={styles.tag}>
                        <Text style={styles.tagText}>{c}</Text>
                      </View>
                    ))}
                  </View>
                )}
                <ViewerBlock label="Keywords"  value={viewingPlan.keywords} />
                <ViewerBlock label="TLR(S)"    value={viewingPlan.tlrs} />
                <ViewerBlock label="Reference" value={viewingPlan.ref} />
              </ViewerCard>

              {/* Phases */}
              <ViewerCard title="Lesson Phases">
                <View style={[styles.phaseBlock, { borderLeftColor: '#EF4444' }]}>
                  <Text style={[styles.phaseTitle, { color: '#EF4444' }]}>Phase 1: Starter</Text>
                  <Text style={styles.phaseText}>{viewingPlan.phase1 || '—'}</Text>
                </View>
                <View style={[styles.phaseBlock, { borderLeftColor: '#10B981' }]}>
                  <Text style={[styles.phaseTitle, { color: '#10B981' }]}>Phase 2: Main</Text>
                  <Text style={styles.phaseText}>{viewingPlan.phase2 || '—'}</Text>
                </View>
                <View style={[styles.phaseBlock, { borderLeftColor: '#8B5CF6' }]}>
                  <Text style={[styles.phaseTitle, { color: '#8B5CF6' }]}>Phase 3: Plenary</Text>
                  <Text style={styles.phaseText}>{viewingPlan.phase3 || '—'}</Text>
                </View>
              </ViewerCard>

              <TouchableOpacity
                style={styles.viewerCloseBtn}
                activeOpacity={0.85}
                onPress={() => setViewingPlan(null)}
              >
                <Text style={styles.viewerCloseText}>CLOSE</Text>
              </TouchableOpacity>

              <View style={{ height: hp('3%') }} />
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>

      {/* Status filter modal */}
      <Modal visible={statusMenuOpen} transparent animationType="fade" onRequestClose={() => setStatusMenuOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setStatusMenuOpen(false)}>
          <Pressable style={styles.statusModalCard} onPress={() => { /* swallow */ }}>
            <Text style={styles.statusModalTitle}>Lesson plans</Text>
            {(['current', 'previous'] as LessonStatus[]).map(opt => {
              const selected = opt === status;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.statusModalOption, selected && styles.statusModalOptionActive]}
                  activeOpacity={0.8}
                  onPress={() => { setStatus(opt); setStatusMenuOpen(false); }}
                >
                  <Text style={[styles.statusModalText, selected && styles.statusModalTextActive]}>
                    {STATUS_LABEL[opt]} Lesson Plans
                  </Text>
                  {selected && <Check size={wp('4.5%')} color="#EF4444" />}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Bottom create button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.createBtn} activeOpacity={0.85} onPress={openCreate}>
          <Text style={styles.createBtnText}>CREATE NEW LESSON PLAN</Text>
        </TouchableOpacity>
      </View>

      {/* CREATE modal */}
      <Modal
        visible={creating}
        transparent
        animationType="slide"
        onRequestClose={() => setCreating(false)}
      >
        <View style={styles.modalRoot}>
          {/* Modal header (matches the page header style) */}
          <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.modalHeader}>
            <View style={styles.headerRow}>
              <TouchableOpacity
                style={styles.iconCircle}
                activeOpacity={0.8}
                onPress={() => setCreating(false)}
              >
                <X size={wp('5%')} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>New Lesson Plan</Text>
              <TouchableOpacity
                style={styles.saveTopBtn}
                activeOpacity={0.85}
                onPress={savePlan}
              >
                <Text style={styles.saveTopText}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: hp('5%') }}
            keyboardShouldPersistTaps="handled"
          >
            {/* ── SECTION 1: Class Information ── */}
            <SectionHeader
              title="Class Information"
              expanded={expanded === 'class'}
              onToggle={() => toggleSection('class')}
            />
            {expanded === 'class' && (
              <View style={styles.section}>
                <Text style={styles.fieldLabel}>Lesson Title</Text>
                <View style={styles.inputPill}>
                  <TextInput
                    style={styles.input}
                    value={draft.title}
                    onChangeText={t => updateDraft('title', t)}
                    placeholder=""
                    placeholderTextColor="#9CA3AF"
                  />
                </View>

                <View style={styles.dropdownGrid}>
                  <DropdownPill
                    label="Class"
                    value={draft.class}
                    options={CLASSES}
                    open={openDropdown === 'class'}
                    onToggle={() => setOpenDropdown(o => o === 'class' ? null : 'class')}
                    onChange={v => { updateDraft('class', v); setOpenDropdown(null); }}
                  />
                  <DropdownPill
                    label="Subject"
                    value={draft.subject}
                    options={SUBJECTS}
                    open={openDropdown === 'subject'}
                    onToggle={() => setOpenDropdown(o => o === 'subject' ? null : 'subject')}
                    onChange={v => { updateDraft('subject', v); setOpenDropdown(null); }}
                  />
                  <DropdownPill
                    label="Day"
                    value={draft.day}
                    options={DAYS}
                    open={openDropdown === 'day'}
                    onToggle={() => setOpenDropdown(o => o === 'day' ? null : 'day')}
                    onChange={v => { updateDraft('day', v); setOpenDropdown(null); }}
                  />
                  <DropdownPill
                    label="Period"
                    value={draft.period}
                    options={PERIODS}
                    open={openDropdown === 'period'}
                    onToggle={() => setOpenDropdown(o => o === 'period' ? null : 'period')}
                    onChange={v => { updateDraft('period', v); setOpenDropdown(null); }}
                  />
                  <DropdownPill
                    label="Duration"
                    value={draft.duration}
                    options={DURATIONS}
                    open={openDropdown === 'duration'}
                    onToggle={() => setOpenDropdown(o => o === 'duration' ? null : 'duration')}
                    onChange={v => { updateDraft('duration', v); setOpenDropdown(null); }}
                  />
                </View>
              </View>
            )}

            {/* ── SECTION 2: Curriculum Details ── */}
            <SectionHeader
              title="Curriculum Details"
              expanded={expanded === 'curriculum'}
              onToggle={() => toggleSection('curriculum')}
            />
            {expanded === 'curriculum' && (
              <View style={styles.section}>
                <Text style={styles.fieldLabel}>Strand</Text>
                <View style={styles.inputPill}>
                  <TextInput
                    style={styles.input}
                    value={draft.strand}
                    onChangeText={t => updateDraft('strand', t)}
                    placeholder="e.g. Number"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>

                <Text style={styles.fieldLabel}>Sub-Strand</Text>
                <View style={styles.inputPill}>
                  <TextInput
                    style={styles.input}
                    value={draft.subStrand}
                    onChangeText={t => updateDraft('subStrand', t)}
                    placeholder="e.g. Number Operations"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>

                <View style={styles.twoColRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>Indicator Code</Text>
                    <View style={styles.inputPill}>
                      <TextInput
                        style={styles.input}
                        value={draft.indicatorCode}
                        onChangeText={t => updateDraft('indicatorCode', t)}
                        placeholder="B4.1.1.1"
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>Content Standards</Text>
                    <View style={styles.inputPill}>
                      <TextInput
                        style={styles.input}
                        value={draft.contentStdCode}
                        onChangeText={t => updateDraft('contentStdCode', t)}
                        placeholder="B4.1.1"
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                  </View>
                </View>

                <Text style={styles.fieldLabel}>Performance Indicator</Text>
                <View style={[styles.inputPill, styles.inputBlock]}>
                  <TextInput
                    style={[styles.input, styles.inputMulti]}
                    value={draft.perfIndicator}
                    onChangeText={t => updateDraft('perfIndicator', t)}
                    placeholder="What learners should be able to do…"
                    placeholderTextColor="#9CA3AF"
                    multiline
                    textAlignVertical="top"
                  />
                </View>
              </View>
            )}

            {/* ── SECTION 3: Learning Setup & Resources ── */}
            <SectionHeader
              title="Learning Setup & Resources"
              expanded={expanded === 'resources'}
              onToggle={() => toggleSection('resources')}
            />
            {expanded === 'resources' && (
              <View style={styles.section}>
                <Text style={styles.fieldLabel}>Core Competencies</Text>
                <DropdownMulti
                  placeholder="Select competencies"
                  selected={draft.coreCompetencies}
                  options={COMPETENCIES}
                  open={openDropdown === 'competencies'}
                  onToggle={() => setOpenDropdown(o => o === 'competencies' ? null : 'competencies')}
                  onItemToggle={toggleCompetency}
                />

                <Text style={styles.fieldLabel}>Keywords</Text>
                <View style={styles.inputPill}>
                  <TextInput
                    style={styles.input}
                    value={draft.keywords}
                    onChangeText={t => updateDraft('keywords', t)}
                    placeholder="fraction, numerator, denominator"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>

                <Text style={styles.fieldLabel}>TLR(S) — Teaching & Learning Resources</Text>
                <View style={[styles.inputPill, styles.inputBlock]}>
                  <TextInput
                    style={[styles.input, styles.inputMulti]}
                    value={draft.tlrs}
                    onChangeText={t => updateDraft('tlrs', t)}
                    placeholder="e.g. Counters, fraction chart, worksheets"
                    placeholderTextColor="#9CA3AF"
                    multiline
                    textAlignVertical="top"
                  />
                </View>

                <Text style={styles.fieldLabel}>Reference</Text>
                <View style={styles.inputPill}>
                  <TextInput
                    style={styles.input}
                    value={draft.ref}
                    onChangeText={t => updateDraft('ref', t)}
                    placeholder="e.g. Mathematics Pupil's Book 4, pg. 24"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
            )}

            {/* ── SECTION 4: Lesson Phases ── */}
            <SectionHeader
              title="Lesson Phases"
              expanded={expanded === 'phases'}
              onToggle={() => toggleSection('phases')}
            />
            {expanded === 'phases' && (
              <View style={styles.section}>
                <Text style={[styles.fieldLabel, { color: '#EF4444' }]}>Phase 1: Starter</Text>
                <View style={[styles.inputPill, styles.inputBlock]}>
                  <TextInput
                    style={[styles.input, styles.inputMulti]}
                    value={draft.phase1}
                    onChangeText={t => updateDraft('phase1', t)}
                    placeholder="Warm-up activity, prior-knowledge questions…"
                    placeholderTextColor="#9CA3AF"
                    multiline
                    textAlignVertical="top"
                  />
                </View>

                <Text style={[styles.fieldLabel, { color: '#10B981' }]}>Phase 2: Main</Text>
                <View style={[styles.inputPill, styles.inputBlock, { minHeight: hp('14%') }]}>
                  <TextInput
                    style={[styles.input, styles.inputMulti, { minHeight: hp('14%') }]}
                    value={draft.phase2}
                    onChangeText={t => updateDraft('phase2', t)}
                    placeholder="Teacher activities, learner activities, examples…"
                    placeholderTextColor="#9CA3AF"
                    multiline
                    textAlignVertical="top"
                  />
                </View>

                <Text style={[styles.fieldLabel, { color: '#8B5CF6' }]}>Phase 3: Plenary</Text>
                <View style={[styles.inputPill, styles.inputBlock]}>
                  <TextInput
                    style={[styles.input, styles.inputMulti]}
                    value={draft.phase3}
                    onChangeText={t => updateDraft('phase3', t)}
                    placeholder="Wrap-up, review, homework…"
                    placeholderTextColor="#9CA3AF"
                    multiline
                    textAlignVertical="top"
                  />
                </View>
              </View>
            )}

            {/* Bottom buttons inside modal */}
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setCreating(false)}
              >
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={savePlan}
              >
                <Text style={styles.saveBtnText}>SAVE PLAN</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ── Sub-components ── */

function ViewerCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.viewerCard}>
      <Text style={styles.viewerCardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function ViewerRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.viewerRow}>
      <Text style={styles.viewerLabel}>{label}</Text>
      <Text style={styles.viewerValue}>{value || '—'}</Text>
    </View>
  );
}

function ViewerBlock({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.viewerBlock}>
      <Text style={styles.viewerLabel}>{label}</Text>
      <Text style={styles.viewerBlockValue}>{value || '—'}</Text>
    </View>
  );
}

function Row({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, emphasis && styles.rowValueEmph]} numberOfLines={2}>{value}</Text>
    </View>
  );
}

function SectionHeader({ title, expanded, onToggle }: {
  title: string; expanded: boolean; onToggle: () => void;
}) {
  return (
    <TouchableOpacity style={styles.sectionHeader} onPress={onToggle} activeOpacity={0.8}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
      {expanded
        ? <ChevronUp   size={wp('5%')} color="#6B7280" />
        : <ChevronDown size={wp('5%')} color="#6B7280" />}
    </TouchableOpacity>
  );
}

function DropdownPill({
  label, value, options, open, onToggle, onChange,
}: {
  label: string;
  value: string | null;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.dropdownWrap}>
      <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.85} onPress={onToggle}>
        <Text style={[styles.dropdownText, !value && styles.dropdownPlaceholder]}>{value ?? label}</Text>
        {open
          ? <ChevronUp   size={wp('4.5%')} color="#9CA3AF" />
          : <ChevronDown size={wp('4.5%')} color="#9CA3AF" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt}
              style={[styles.dropdownItem, opt === value && styles.dropdownItemActive]}
              onPress={() => onChange(opt)}
            >
              <Text style={[styles.dropdownItemText, opt === value && styles.dropdownItemTextActive]}>
                {opt}
              </Text>
              {opt === value && <Check size={wp('4%')} color="#EF4444" />}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function DropdownMulti({
  placeholder, selected, options, open, onToggle, onItemToggle,
}: {
  placeholder: string;
  selected: string[];
  options: string[];
  open: boolean;
  onToggle: () => void;
  onItemToggle: (v: string) => void;
}) {
  const displayValue = selected.length === 0
    ? placeholder
    : selected.length === 1
      ? selected[0]
      : `${selected.length} selected`;
  return (
    <View style={styles.dropdownMultiWrap}>
      <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.85} onPress={onToggle}>
        <Text style={[styles.dropdownText, selected.length === 0 && styles.dropdownPlaceholder]}>
          {displayValue}
        </Text>
        {open
          ? <ChevronUp   size={wp('4.5%')} color="#9CA3AF" />
          : <ChevronDown size={wp('4.5%')} color="#9CA3AF" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map(opt => {
            const checked = selected.includes(opt);
            return (
              <TouchableOpacity
                key={opt}
                style={styles.dropdownItem}
                onPress={() => onItemToggle(opt)}
              >
                <View style={[styles.checkBox, checked && styles.checkBoxActive]}>
                  {checked && <Check size={wp('3.5%')} color="#FFFFFF" />}
                </View>
                <Text style={[styles.dropdownItemText, { flex: 1, marginLeft: wp('3%') }, checked && styles.dropdownItemTextActive]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      {selected.length > 0 && (
        <View style={styles.tagRow}>
          {selected.map(t => (
            <View key={t} style={styles.tag}>
              <Text style={styles.tagText}>{t}</Text>
              <TouchableOpacity onPress={() => onItemToggle(t)}>
                <X size={wp('3%')} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('4%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#EF4444', fontWeight: '700' },

  /* Name + status pill + pager */
  nameRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('3%'), paddingTop: hp('2%'),
  },
  teacherName: { fontSize: wp('5.5%'), color: '#1F2937', fontWeight: '500' },

  statusRow: { alignItems: 'center', paddingTop: hp('1.5%') },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1%'),
    borderRadius: wp('2%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  statusText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('8%'), paddingTop: hp('2.5%'),
  },
  arrowBtn: { padding: wp('1.5%') },
  pagerCenter: { alignItems: 'center', gap: hp('0.6%') },
  pagerDay: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },
  dotsRow: { flexDirection: 'row', gap: wp('1.5%') },
  dot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#D1D5DB' },
  dotActive: { backgroundColor: '#5C6FBE', width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%') },

  /* Card list */
  cardsWrap: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%'), gap: hp('1.8%') },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('2%'),
    gap: hp('1.2%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: wp('3%') },
  rowLabel: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  rowValue: { fontSize: wp('4%'), color: '#1F2937', flexShrink: 1, textAlign: 'right' },
  rowValueEmph: { fontWeight: '700' },

  emptyCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    padding: wp('6%'),
    alignItems: 'center',
  },
  emptyText: { fontSize: wp('3.8%'), color: '#9CA3AF', textAlign: 'center' },

  /* Status modal */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('8%'),
  },
  statusModalCard: {
    width: '100%', backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'), padding: wp('5%'),
    gap: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 12, elevation: 6,
  },
  statusModalTitle: {
    fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937',
    marginBottom: hp('1%'),
  },
  statusModalOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: hp('1.5%'), paddingHorizontal: wp('3%'),
    borderRadius: wp('2.5%'),
  },
  statusModalOptionActive: { backgroundColor: '#FEE2E2' },
  statusModalText: { fontSize: wp('4%'), color: '#374151' },
  statusModalTextActive: { color: '#EF4444', fontWeight: '700' },

  /* Viewer */
  viewerContent: { padding: wp('4%'), paddingBottom: hp('3%') },
  viewerTitleBlock: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    padding: wp('5%'),
    marginBottom: hp('1.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  viewerTitle: { fontSize: wp('5.5%'), fontWeight: '700', color: '#1F2937' },
  viewerChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%'), marginTop: hp('1%') },
  viewerChip: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('3%'),
  },
  viewerChipText: { fontSize: wp('3.2%'), color: '#991B1B', fontWeight: '600' },
  viewerDate: { fontSize: wp('3.2%'), color: '#9CA3AF', marginTop: hp('1.2%') },

  viewerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    padding: wp('5%'),
    marginBottom: hp('1.5%'),
    gap: hp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  viewerCardTitle: {
    fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937',
    marginBottom: hp('0.5%'),
  },
  viewerRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', gap: wp('3%'),
    paddingVertical: hp('0.6%'),
  },
  viewerLabel: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '600' },
  viewerValue: {
    fontSize: wp('3.7%'), color: '#1F2937', fontWeight: '500',
    flexShrink: 1, textAlign: 'right',
  },
  viewerEmpty: { fontSize: wp('3.5%'), color: '#9CA3AF' },
  viewerBlock: { gap: hp('0.4%'), paddingVertical: hp('0.6%') },
  viewerBlockValue: { fontSize: wp('3.7%'), color: '#1F2937', lineHeight: wp('5.5%') },

  phaseBlock: {
    backgroundColor: '#F9FAFB',
    borderRadius: wp('2%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1.2%'),
    borderLeftWidth: 3,
    marginBottom: hp('1%'),
  },
  phaseTitle: { fontSize: wp('3.6%'), fontWeight: '700', marginBottom: hp('0.5%') },
  phaseText: { fontSize: wp('3.6%'), color: '#1F2937', lineHeight: wp('5.5%') },

  viewerCloseBtn: {
    backgroundColor: '#1F2937',
    paddingVertical: hp('1.8%'),
    borderRadius: wp('2%'),
    alignItems: 'center',
    marginTop: hp('1%'),
  },
  viewerCloseText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.8 },

  /* Bottom bar */
  bottomBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: wp('5%'), paddingVertical: hp('2%'),
  },
  createBtn: {
    backgroundColor: '#86EFAC',
    paddingVertical: hp('1.8%'),
    borderRadius: wp('8%'),
    alignItems: 'center',
    shadowColor: '#15803D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 3,
  },
  createBtnText: { fontSize: wp('4.2%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 1 },

  /* Modal */
  modalRoot: { flex: 1, backgroundColor: '#F1F5F9' },
  modalHeader: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('4%'),
    paddingBottom: hp('3%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  saveTopBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.7%'),
    borderRadius: wp('3%'),
  },
  saveTopText: { fontSize: wp('3.5%'), color: '#FFFFFF', fontWeight: '700' },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.8%'),
    borderRadius: wp('3%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  sectionHeaderText: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700' },

  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('0.5%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.5%'),
    borderRadius: wp('3%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  fieldLabel: {
    fontSize: wp('3.6%'), color: '#1F2937', fontWeight: '500',
    marginTop: hp('1%'), marginBottom: hp('0.6%'),
  },

  inputPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('8%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  inputBlock: { borderRadius: wp('3%') },
  input: { fontSize: wp('4%'), color: '#1F2937', padding: 0, minHeight: hp('2.5%') },
  inputMulti: { minHeight: hp('8%') },

  twoColRow: { flexDirection: 'row', gap: wp('3%') },

  /* Dropdown grid */
  dropdownGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: wp('3%') as any,
    marginTop: hp('1.5%'),
  },
  dropdownWrap: { width: '48%' },
  dropdownMultiWrap: {},
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('8%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  dropdownText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500', flex: 1 },
  dropdownPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.6%'),
    paddingVertical: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.1%'),
  },
  dropdownItemActive: { backgroundColor: '#FEF2F2' },
  dropdownItemText: { fontSize: wp('3.6%'), color: '#374151' },
  dropdownItemTextActive: { color: '#EF4444', fontWeight: '700' },

  checkBox: {
    width: wp('5%'), height: wp('5%'), borderRadius: wp('1%'),
    borderWidth: 1.5, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxActive: { backgroundColor: '#EF4444', borderColor: '#EF4444' },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('1.5%'), marginTop: hp('1%') },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: '#FEE2E2',
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('3%'),
  },
  tagText: { fontSize: wp('3%'), color: '#991B1B', fontWeight: '600' },

  /* Modal bottom buttons */
  modalBtns: {
    flexDirection: 'row', gap: wp('3%'),
    marginHorizontal: wp('4%'),
    marginTop: hp('3%'),
  },
  cancelBtn: {
    flex: 1, backgroundColor: '#F3F4F6',
    paddingVertical: hp('1.7%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: wp('3.8%'), color: '#374151', fontWeight: '700', letterSpacing: 0.5 },
  saveBtn: {
    flex: 1, backgroundColor: '#10B981',
    paddingVertical: hp('1.7%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  saveBtnText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },
});
