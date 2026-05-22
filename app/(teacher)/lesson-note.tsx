import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, FileText, Save, BookOpen, Users, Clock,
  ChevronDown, ChevronUp, Layers, Target, Star, Lightbulb,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const CLASSES = ['Primary 4A', 'Primary 5A', 'Primary 6A', 'JHS 1', 'JHS 2', 'JHS 3'];
const SUBJECTS = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6', 'Period 7', 'Period 8'];
const DURATIONS = ['30', '45', '60', '90'];
const COMPETENCIES = [
  'Critical Thinking',
  'Creativity & Innovation',
  'Communication & Collaboration',
  'Cultural Identity',
  'Personal Development',
  'Digital Literacy',
];

const recentNotes = [
  { id: 1, title: 'Fractions & Decimals', class: 'Primary 4A', subject: 'Mathematics', date: 'Apr 19' },
  { id: 2, title: 'Number Patterns', class: 'JHS 1', subject: 'Mathematics', date: 'Apr 18' },
  { id: 3, title: 'Paragraph Writing Techniques', class: 'Primary 5A', subject: 'English Language', date: 'Apr 17' },
];

type SectionKey = 'classInfo' | 'curriculum' | 'resources' | 'phase1' | 'phase2' | 'phase3';

export default function LessonNoteScreen() {
  // Class info
  const [selectedClass, setSelectedClass] = useState('Primary 4A');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedPeriod, setSelectedPeriod] = useState('Period 1');
  const [duration, setDuration] = useState('60');
  const [title, setTitle] = useState('');

  // Curriculum
  const [strand, setStrand] = useState('');
  const [subStrand, setSubStrand] = useState('');
  const [indicatorCode, setIndicatorCode] = useState('');
  const [contentStdCode, setContentStdCode] = useState('');
  const [perfIndicator, setPerfIndicator] = useState('');

  // Learning setup
  const [coreCompetencies, setCoreCompetencies] = useState<string[]>([]);
  const [keywords, setKeywords] = useState('');
  const [tlrs, setTlrs] = useState('');
  const [ref, setRef] = useState('');

  // Phases
  const [phase1, setPhase1] = useState('');
  const [phase2, setPhase2] = useState('');
  const [phase3, setPhase3] = useState('');

  // Collapsed sections
  const [collapsed, setCollapsed] = useState<Record<SectionKey, boolean>>({
    classInfo: false, curriculum: false, resources: false,
    phase1: false, phase2: false, phase3: false,
  });

  const toggleSection = (key: SectionKey) =>
    setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));

  const toggleCompetency = (c: string) =>
    setCoreCompetencies(prev =>
      prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c],
    );

  const handleSave = () => {
    if (!title.trim()) { Alert.alert('Missing Title', 'Please enter a lesson title.'); return; }
    if (!strand.trim()) { Alert.alert('Missing Strand', 'Please enter the strand.'); return; }
    if (!phase1.trim() && !phase2.trim()) {
      Alert.alert('Missing Content', 'Please fill in at least the Starter or Main phase.'); return;
    }
    Alert.alert('Saved!', `Lesson note "${title}" saved successfully.`, [
      { text: 'OK', onPress: () => router.push('/(teacher)/' as any) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <FileText size={wp('5%')} color="#FFFFFF" />
            <View>
              <Text style={styles.headerTitle}>Lesson Plan</Text>
              <Text style={styles.headerSub}>{selectedClass} · {selectedSubject}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.saveHeaderBtn} onPress={handleSave}>
            <Text style={styles.saveHeaderText}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Quick info chips */}
        <View style={styles.headerChips}>
          <View style={styles.headerChip}>
            <Clock size={wp('3%')} color="rgba(255,255,255,0.9)" />
            <Text style={styles.headerChipText}>{selectedDay}</Text>
          </View>
          <View style={styles.headerChip}>
            <BookOpen size={wp('3%')} color="rgba(255,255,255,0.9)" />
            <Text style={styles.headerChipText}>{selectedPeriod}</Text>
          </View>
          <View style={styles.headerChip}>
            <Clock size={wp('3%')} color="rgba(255,255,255,0.9)" />
            <Text style={styles.headerChipText}>{duration} min</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* ── SECTION 1: Class Information ── */}
        <SectionHeader
          title="Class Information"
          icon={<Users size={wp('4.5%')} color="#059669" />}
          collapsed={collapsed.classInfo}
          onToggle={() => toggleSection('classInfo')}
          accent="#059669"
          accentBg="#D1FAE5"
        />
        {!collapsed.classInfo && (
          <Card style={styles.sectionCard}>
            <FieldLabel>Lesson Title</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g. Introduction to Fractions"
              placeholderTextColor="#9CA3AF"
              value={title}
              onChangeText={setTitle}
            />

            <FieldLabel>Class</FieldLabel>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {CLASSES.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, selectedClass === c && styles.chipActive]}
                  onPress={() => setSelectedClass(c)}
                >
                  <Text style={[styles.chipText, selectedClass === c && styles.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <FieldLabel>Subject</FieldLabel>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {SUBJECTS.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, selectedSubject === s && styles.chipActive]}
                  onPress={() => setSelectedSubject(s)}
                >
                  <Text style={[styles.chipText, selectedSubject === s && styles.chipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.twoCol}>
              <View style={styles.twoColItem}>
                <FieldLabel>Day</FieldLabel>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  {DAYS.map(d => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.chip, selectedDay === d && styles.chipActive]}
                      onPress={() => setSelectedDay(d)}
                    >
                      <Text style={[styles.chipText, selectedDay === d && styles.chipTextActive]}>{d.slice(0, 3)}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            <FieldLabel>Period</FieldLabel>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {PERIODS.map(p => (
                <TouchableOpacity
                  key={p}
                  style={[styles.chip, selectedPeriod === p && styles.chipActive]}
                  onPress={() => setSelectedPeriod(p)}
                >
                  <Text style={[styles.chipText, selectedPeriod === p && styles.chipTextActive]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <FieldLabel>Duration</FieldLabel>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {DURATIONS.map(d => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, duration === d && styles.chipActive]}
                  onPress={() => setDuration(d)}
                >
                  <Text style={[styles.chipText, duration === d && styles.chipTextActive]}>{d} min</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Card>
        )}

        {/* ── SECTION 2: Curriculum Details ── */}
        <SectionHeader
          title="Curriculum Details"
          icon={<Layers size={wp('4.5%')} color="#3B82F6" />}
          collapsed={collapsed.curriculum}
          onToggle={() => toggleSection('curriculum')}
          accent="#3B82F6"
          accentBg="#DBEAFE"
        />
        {!collapsed.curriculum && (
          <Card style={styles.sectionCard}>
            <FieldLabel>Strand</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g. Number"
              placeholderTextColor="#9CA3AF"
              value={strand}
              onChangeText={setStrand}
            />

            <FieldLabel>Sub-Strand</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g. Number Operations"
              placeholderTextColor="#9CA3AF"
              value={subStrand}
              onChangeText={setSubStrand}
            />

            <View style={styles.twoColGrid}>
              <View style={styles.twoColGridItem}>
                <FieldLabel>Indicator Code</FieldLabel>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. B4.1.1.1"
                  placeholderTextColor="#9CA3AF"
                  value={indicatorCode}
                  onChangeText={setIndicatorCode}
                />
              </View>
              <View style={styles.twoColGridItem}>
                <FieldLabel>Content Standards Code</FieldLabel>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. B4.1.1"
                  placeholderTextColor="#9CA3AF"
                  value={contentStdCode}
                  onChangeText={setContentStdCode}
                />
              </View>
            </View>

            <FieldLabel>Performance Indicator</FieldLabel>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe what learners should be able to do..."
              placeholderTextColor="#9CA3AF"
              value={perfIndicator}
              onChangeText={setPerfIndicator}
              multiline
              textAlignVertical="top"
            />
          </Card>
        )}

        {/* ── SECTION 3: Learning Resources ── */}
        <SectionHeader
          title="Learning Setup & Resources"
          icon={<Star size={wp('4.5%')} color="#F59E0B" />}
          collapsed={collapsed.resources}
          onToggle={() => toggleSection('resources')}
          accent="#F59E0B"
          accentBg="#FEF3C7"
        />
        {!collapsed.resources && (
          <Card style={styles.sectionCard}>
            <FieldLabel>Core Competencies</FieldLabel>
            <View style={styles.competencyGrid}>
              {COMPETENCIES.map(c => {
                const active = coreCompetencies.includes(c);
                return (
                  <TouchableOpacity
                    key={c}
                    style={[styles.competencyChip, active && styles.competencyChipActive]}
                    onPress={() => toggleCompetency(c)}
                  >
                    <View style={[styles.competencyDot, active && styles.competencyDotActive]} />
                    <Text style={[styles.competencyText, active && styles.competencyTextActive]}>{c}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <FieldLabel>Keywords</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g. fraction, numerator, denominator, equivalence"
              placeholderTextColor="#9CA3AF"
              value={keywords}
              onChangeText={setKeywords}
            />

            <FieldLabel>TLR(S) — Teaching & Learning Resources</FieldLabel>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g. Counters, fraction chart, worksheets, chalkboard..."
              placeholderTextColor="#9CA3AF"
              value={tlrs}
              onChangeText={setTlrs}
              multiline
              textAlignVertical="top"
            />

            <FieldLabel>Reference</FieldLabel>
            <TextInput
              style={styles.input}
              placeholder="e.g. Mathematics Pupil's Book 4, pg. 24"
              placeholderTextColor="#9CA3AF"
              value={ref}
              onChangeText={setRef}
            />
          </Card>
        )}

        {/* ── SECTION 4: Phase 1 – Starter ── */}
        <SectionHeader
          title="Phase 1: Starter"
          subtitle="Prepare the learner for learning"
          icon={<Lightbulb size={wp('4.5%')} color="#8B5CF6" />}
          collapsed={collapsed.phase1}
          onToggle={() => toggleSection('phase1')}
          accent="#8B5CF6"
          accentBg="#EDE9FE"
        />
        {!collapsed.phase1 && (
          <Card style={styles.sectionCard}>
            <View style={styles.phaseHint}>
              <Text style={styles.phaseHintText}>
                Engage prior knowledge, introduce the topic, and motivate learners.
              </Text>
            </View>
            <TextInput
              style={[styles.input, styles.textAreaLarge]}
              placeholder="Describe the starter activity, warm-up exercises, questions to activate prior knowledge..."
              placeholderTextColor="#9CA3AF"
              value={phase1}
              onChangeText={setPhase1}
              multiline
              textAlignVertical="top"
            />
          </Card>
        )}

        {/* ── SECTION 5: Phase 2 – Main ── */}
        <SectionHeader
          title="Phase 2: Main"
          subtitle="New learning including assessment"
          icon={<Target size={wp('4.5%')} color="#059669" />}
          collapsed={collapsed.phase2}
          onToggle={() => toggleSection('phase2')}
          accent="#059669"
          accentBg="#D1FAE5"
        />
        {!collapsed.phase2 && (
          <Card style={styles.sectionCard}>
            <View style={styles.phaseHint}>
              <Text style={styles.phaseHintText}>
                Present new content, guided practice, group work, and formative assessment.
              </Text>
            </View>
            <TextInput
              style={[styles.input, styles.textAreaXL]}
              placeholder="Describe teacher activities, learner activities, key questions, examples, exercises..."
              placeholderTextColor="#9CA3AF"
              value={phase2}
              onChangeText={setPhase2}
              multiline
              textAlignVertical="top"
            />
          </Card>
        )}

        {/* ── SECTION 6: Phase 3 – Plenary ── */}
        <SectionHeader
          title="Phase 3: Plenary"
          subtitle="Reflection, evaluation & assessment"
          icon={<BookOpen size={wp('4.5%')} color="#EF4444" />}
          collapsed={collapsed.phase3}
          onToggle={() => toggleSection('phase3')}
          accent="#EF4444"
          accentBg="#FEE2E2"
        />
        {!collapsed.phase3 && (
          <Card style={styles.sectionCard}>
            <View style={[styles.phaseHint, { backgroundColor: '#FEF2F2' }]}>
              <Text style={[styles.phaseHintText, { color: '#EF4444' }]}>
                Summarise learning, evaluate understanding, assign homework or next steps.
              </Text>
            </View>
            <TextInput
              style={[styles.input, styles.textAreaLarge]}
              placeholder="Describe the wrap-up activity, review questions, homework task, self-assessment..."
              placeholderTextColor="#9CA3AF"
              value={phase3}
              onChangeText={setPhase3}
              multiline
              textAlignVertical="top"
            />
          </Card>
        )}

        {/* Save Button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
          <LinearGradient colors={['#059669', '#047857']} style={styles.saveBtnInner}>
            <Save size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Save Lesson Note</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Recent Notes */}
        <View style={styles.recentSection}>
          <Text style={styles.recentTitle}>Recent Notes</Text>
          {recentNotes.map(n => (
            <Card key={n.id} style={styles.recentCard}>
              <View style={styles.recentRow}>
                <View style={styles.recentIconWrap}>
                  <FileText size={wp('5%')} color="#059669" />
                </View>
                <View style={styles.recentInfo}>
                  <Text style={styles.recentNoteTitle}>{n.title}</Text>
                  <View style={styles.recentMeta}>
                    <View style={styles.recentMetaItem}>
                      <Users size={wp('3%')} color="#6B7280" />
                      <Text style={styles.recentMetaText}>{n.class}</Text>
                    </View>
                    <View style={styles.recentMetaItem}>
                      <BookOpen size={wp('3%')} color="#6B7280" />
                      <Text style={styles.recentMetaText}>{n.subject}</Text>
                    </View>
                    <Text style={styles.recentDate}>{n.date}</Text>
                  </View>
                </View>
              </View>
            </Card>
          ))}
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Sub-components ── */

function SectionHeader({
  title, subtitle, icon, collapsed, onToggle, accent, accentBg,
}: {
  title: string; subtitle?: string; icon: React.ReactNode;
  collapsed: boolean; onToggle: () => void;
  accent: string; accentBg: string;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onToggle}
      style={[styles.sectionHeader, { borderLeftColor: accent }]}
    >
      <View style={[styles.sectionIconWrap, { backgroundColor: accentBg }]}>
        {icon}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionHeaderTitle}>{title}</Text>
        {subtitle && <Text style={styles.sectionHeaderSub}>{subtitle}</Text>}
      </View>
      {collapsed
        ? <ChevronDown size={wp('5%')} color="#9CA3AF" />
        : <ChevronUp size={wp('5%')} color="#9CA3AF" />}
    </TouchableOpacity>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

/* ── Styles ── */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.5%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'), flex: 1, marginLeft: wp('2%') },
  headerTitle: { fontSize: wp('4.8%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },
  saveHeaderBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.7%'), borderRadius: wp('3%'),
  },
  saveHeaderText: { fontSize: wp('3.5%'), fontWeight: '700', color: '#FFFFFF' },
  headerChips: { flexDirection: 'row', gap: wp('2%') },
  headerChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.5%'), borderRadius: wp('4%'),
  },
  headerChipText: { fontSize: wp('3%'), color: '#FFFFFF', fontWeight: '600' },

  content: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },

  /* Section header */
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
    borderLeftWidth: wp('1%'), paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('4%'), marginBottom: hp('0.8%'),
    shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 1 }, shadowRadius: 4,
    elevation: 1,
  },
  sectionIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  sectionHeaderTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  sectionHeaderSub: { fontSize: wp('3%'), color: '#6B7280', marginTop: hp('0.1%') },

  sectionCard: { padding: hp('2%'), marginBottom: hp('1.5%') },

  /* Field */
  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '700', color: '#374151', marginBottom: hp('0.8%'), marginTop: hp('1.2%') },

  /* Chips */
  chipRow: { flexDirection: 'row', gap: wp('2%'), paddingBottom: hp('0.5%') },
  chip: {
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.7%'),
    borderRadius: wp('5%'), backgroundColor: '#F0FDF4',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  chipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  chipText: { fontSize: wp('3.2%'), color: '#374151', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  /* Two-col grid */
  twoCol: { flexDirection: 'row', gap: wp('3%') },
  twoColItem: { flex: 1 },
  twoColGrid: { flexDirection: 'row', gap: wp('3%') },
  twoColGridItem: { flex: 1 },

  /* Inputs */
  input: {
    backgroundColor: '#F9FAFB', borderRadius: wp('2.5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },
  textArea: { minHeight: hp('10%'), textAlignVertical: 'top' },
  textAreaLarge: { minHeight: hp('16%'), textAlignVertical: 'top' },
  textAreaXL: { minHeight: hp('22%'), textAlignVertical: 'top' },

  /* Duration */
  durationRow: { flexDirection: 'row', gap: wp('2.5%') },
  durationChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1%'),
    borderRadius: wp('3%'), backgroundColor: '#F0FDF4',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  durationChipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  durationText: { fontSize: wp('3.3%'), color: '#059669', fontWeight: '600' },
  durationTextActive: { color: '#FFFFFF' },

  /* Core competencies */
  competencyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%'), marginBottom: hp('0.5%') },
  competencyChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('3%'), backgroundColor: '#F3F4F6',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  competencyChipActive: { backgroundColor: '#FEF3C7', borderColor: '#D97706' },
  competencyDot: {
    width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#D1D5DB',
  },
  competencyDotActive: { backgroundColor: '#D97706' },
  competencyText: { fontSize: wp('3%'), color: '#6B7280', fontWeight: '500' },
  competencyTextActive: { color: '#92400E', fontWeight: '700' },

  /* Phase hints */
  phaseHint: {
    backgroundColor: '#F0FDF4', borderRadius: wp('2%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1%'),
    marginBottom: hp('1.2%'), borderLeftWidth: 3, borderLeftColor: '#059669',
  },
  phaseHintText: { fontSize: wp('3.2%'), color: '#065F46', lineHeight: wp('4.8%') },

  /* Save button */
  saveBtn: { borderRadius: wp('4%'), overflow: 'hidden', marginBottom: hp('3%') },
  saveBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2.5%'), paddingVertical: hp('2%'),
  },
  saveBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },

  /* Recent notes */
  recentSection: { marginBottom: hp('1%') },
  recentTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },
  recentCard: { marginBottom: hp('1.2%'), padding: hp('1.5%') },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  recentIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
  },
  recentInfo: { flex: 1 },
  recentNoteTitle: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('0.4%') },
  recentMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  recentMetaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  recentMetaText: { fontSize: wp('3%'), color: '#6B7280' },
  recentDate: { fontSize: wp('3%'), color: '#9CA3AF', marginLeft: 'auto' },
});
