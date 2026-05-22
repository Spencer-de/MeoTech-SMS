import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Plus, X, ClipboardList, CheckCircle2,
  BookOpen, Users, Trash2, ChevronDown, ChevronUp,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import {
  getAssessments, addAssessment, subscribe,
  type Assessment, type AssessmentType, type AssessmentStatus,
  type Question, type QuestionType,
} from '../../data/assessmentsStore';

const TEACHER_CLASSES = ['Primary 4A', 'Primary 5A', 'JHS 1', 'JHS 2', 'Form 3A'];

const TYPE_CFG: Record<AssessmentType, { color: string; bg: string }> = {
  'Assignment':       { color: '#3B82F6', bg: '#DBEAFE' },
  'Quiz':             { color: '#10B981', bg: '#D1FAE5' },
  'Class Test':       { color: '#F59E0B', bg: '#FEF3C7' },
  'Mid-Term Exam':    { color: '#8B5CF6', bg: '#EDE9FE' },
  'End-of-Term Exam': { color: '#EF4444', bg: '#FEE2E2' },
};

const STATUS_CFG: Record<AssessmentStatus, { color: string; bg: string }> = {
  Active: { color: '#059669', bg: '#D1FAE5' },
  Draft:  { color: '#F59E0B', bg: '#FEF3C7' },
  Closed: { color: '#6B7280', bg: '#F3F4F6' },
};

const FILTERS: Array<'All' | AssessmentStatus> = ['All', 'Active', 'Draft', 'Closed'];
const ASSESSMENT_TYPES: AssessmentType[] = ['Assignment', 'Quiz', 'Class Test', 'Mid-Term Exam', 'End-of-Term Exam'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const genQId = () => 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

const emptyQDraft = () => ({ type: 'multiple-choice' as QuestionType, text: '', options: ['', '', '', ''], correct: '0', marks: '2' });

export default function TeacherAssessmentsScreen() {
  const [assessments, setAssessments] = useState<Assessment[]>(getAssessments());
  const [filter, setFilter] = useState<'All' | AssessmentStatus>('All');

  // create modal state
  const [createVisible, setCreateVisible] = useState(false);
  const [dType, setDType] = useState<AssessmentType>('Assignment');
  const [dTitle, setDTitle] = useState('');
  const [dClass, setDClass] = useState('Form 3A');
  const [dSubject, setDSubject] = useState('Mathematics');
  const [dDue, setDDue] = useState('');
  const [dInstructions, setDInstructions] = useState('');
  const [dQuestions, setDQuestions] = useState<Question[]>([]);

  // question builder state
  const [addingQ, setAddingQ] = useState(false);
  const [qDraft, setQDraft] = useState(emptyQDraft());

  const refresh = useCallback(() => setAssessments(getAssessments()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const openCreate = () => {
    setDType('Assignment'); setDTitle(''); setDClass('Form 3A');
    setDSubject('Mathematics'); setDDue(''); setDInstructions('');
    setDQuestions([]); setAddingQ(false); setQDraft(emptyQDraft());
    setCreateVisible(true);
  };

  const addQuestion = () => {
    if (!qDraft.text.trim()) { Alert.alert('Missing', 'Please enter the question text.'); return; }
    if (qDraft.type === 'multiple-choice') {
      const filled = qDraft.options.filter(o => o.trim());
      if (filled.length < 2) { Alert.alert('Missing', 'Please enter at least 2 options.'); return; }
    }
    const marks = parseInt(qDraft.marks) || 1;
    const q: Question = {
      id: genQId(),
      type: qDraft.type,
      text: qDraft.text.trim(),
      options: qDraft.type === 'multiple-choice' ? qDraft.options.map(o => o.trim()) : [],
      correctAnswer: qDraft.type === 'multiple-choice' ? qDraft.correct : '',
      marks,
    };
    setDQuestions(prev => [...prev, q]);
    setQDraft(emptyQDraft());
    setAddingQ(false);
  };

  const removeQuestion = (id: string) => setDQuestions(prev => prev.filter(q => q.id !== id));

  const publish = (status: AssessmentStatus) => {
    if (!dTitle.trim()) { Alert.alert('Missing', 'Please enter an assessment title.'); return; }
    if (!dDue.trim())   { Alert.alert('Missing', 'Please enter a due date.'); return; }
    if (dQuestions.length === 0 && status === 'Active') {
      Alert.alert('No Questions', 'Add at least one question before publishing.');
      return;
    }
    addAssessment({ title: dTitle.trim(), type: dType, subject: dSubject.trim(), className: dClass, dueDate: dDue.trim(), instructions: dInstructions.trim(), questions: dQuestions, status });
    setCreateVisible(false);
    Alert.alert(status === 'Active' ? 'Published!' : 'Saved as Draft', `"${dTitle.trim()}" has been ${status === 'Active' ? 'published to ' + dClass : 'saved as a draft'}.`);
  };

  const filtered = filter === 'All' ? assessments : assessments.filter(a => a.status === filter);

  const totalQ = assessments.reduce((s, a) => s + a.questions.length, 0);
  const totalSub = assessments.reduce((s, a) => s + a.submissions.length, 0);
  const activeCount = assessments.filter(a => a.status === 'Active').length;

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ width: wp('9%') }} />
        </View>
        <View style={styles.headerIconWrap}>
          <ClipboardList size={wp('6%')} color="#FFFFFF" />
        </View>
        <Text style={styles.headerTitle}>Assessments</Text>
        <View style={styles.statsRow}>
          {[
            { label: 'Total', value: String(assessments.length) },
            { label: 'Active', value: String(activeCount) },
            { label: 'Questions', value: String(totalQ) },
            { label: 'Submissions', value: String(totalSub) },
          ].map((s, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* ── Filter ── */}
      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterPill, filter === f && styles.filterPillActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity style={styles.newBtn} onPress={openCreate}>
          <Plus size={wp('4.5%')} color="#FFFFFF" />
          <Text style={styles.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      {/* ── Assessment List ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {filtered.length === 0 ? (
          <View style={styles.emptyWrap}>
            <ClipboardList size={wp('12%')} color="#D1D5DB" />
            <Text style={styles.emptyText}>No assessments yet.</Text>
            <Text style={styles.emptySub}>Tap "New" to create one.</Text>
          </View>
        ) : (
          filtered.map(a => {
            const tc = TYPE_CFG[a.type];
            const sc = STATUS_CFG[a.status];
            return (
              <Card key={a.id} style={styles.aCard}>
                <View style={styles.aCardTop}>
                  <View style={[styles.typeBadge, { backgroundColor: tc.bg }]}>
                    <Text style={[styles.typeBadgeText, { color: tc.color }]}>{a.type}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: sc.color }]}>{a.status}</Text>
                  </View>
                </View>
                <Text style={styles.aTitle}>{a.title}</Text>
                <Text style={styles.aSubInfo}>{a.className}  ·  {a.subject}</Text>
                <View style={styles.aMetaRow}>
                  <View style={styles.aMeta}>
                    <BookOpen size={wp('3.5%')} color="#9CA3AF" />
                    <Text style={styles.aMetaText}>{a.questions.length} question{a.questions.length !== 1 ? 's' : ''}</Text>
                  </View>
                  <View style={styles.aMeta}>
                    <Users size={wp('3.5%')} color="#9CA3AF" />
                    <Text style={styles.aMetaText}>{a.submissions.length} submitted</Text>
                  </View>
                  <Text style={styles.aDue}>Due: {a.dueDate}</Text>
                </View>
              </Card>
            );
          })
        )}
        <View style={{ height: hp('10%') }} />
      </ScrollView>

      {/* ── Create Assessment Modal ── */}
      <Modal visible={createVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            style={styles.modalKAV}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.modalSheet}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>New Assessment</Text>
                <TouchableOpacity onPress={() => setCreateVisible(false)} style={styles.closeBtn}>
                  <X size={wp('5%')} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                {/* Assessment Type */}
                <Text style={styles.fieldLabel}>Type</Text>
                <View style={styles.typeGrid}>
                  {ASSESSMENT_TYPES.map(t => {
                    const c = TYPE_CFG[t];
                    return (
                      <TouchableOpacity
                        key={t}
                        style={[styles.typePill, dType === t && { backgroundColor: c.color, borderColor: c.color }]}
                        onPress={() => setDType(t)}
                      >
                        <Text style={[styles.typePillText, dType === t && { color: '#FFFFFF' }]}>{t}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Title */}
                <Text style={styles.fieldLabel}>Title</Text>
                <TextInput style={styles.fieldInput} value={dTitle} onChangeText={setDTitle} placeholder="e.g. Mid-Term Mathematics" placeholderTextColor="#9CA3AF" />

                {/* Class */}
                <Text style={styles.fieldLabel}>Class</Text>
                <View style={styles.classRow}>
                  {TEACHER_CLASSES.map(c => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.classPill, dClass === c && styles.classPillActive]}
                      onPress={() => setDClass(c)}
                    >
                      <Text style={[styles.classPillText, dClass === c && styles.classPillTextActive]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Subject */}
                <Text style={styles.fieldLabel}>Subject</Text>
                <TextInput style={styles.fieldInput} value={dSubject} onChangeText={setDSubject} placeholder="e.g. Mathematics" placeholderTextColor="#9CA3AF" />

                {/* Due Date */}
                <Text style={styles.fieldLabel}>Due Date</Text>
                <TextInput style={styles.fieldInput} value={dDue} onChangeText={setDDue} placeholder="e.g. May 20, 2026" placeholderTextColor="#9CA3AF" />

                {/* Instructions */}
                <Text style={styles.fieldLabel}>Instructions (optional)</Text>
                <TextInput
                  style={[styles.fieldInput, { height: hp('8%') }]}
                  value={dInstructions} onChangeText={setDInstructions}
                  placeholder="Instructions for students…"
                  placeholderTextColor="#9CA3AF"
                  multiline
                />

                {/* Questions */}
                <View style={styles.qSectionHeader}>
                  <Text style={styles.qSectionTitle}>Questions ({dQuestions.length})</Text>
                </View>

                {dQuestions.map((q, i) => (
                  <View key={q.id} style={styles.qChip}>
                    <View style={[styles.qTypeDot, { backgroundColor: q.type === 'multiple-choice' ? '#3B82F6' : '#8B5CF6' }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.qChipNum}>Q{i + 1} · {q.type === 'multiple-choice' ? 'MCQ' : 'Essay'} · {q.marks} mark{q.marks !== 1 ? 's' : ''}</Text>
                      <Text style={styles.qChipText} numberOfLines={1}>{q.text}</Text>
                    </View>
                    <TouchableOpacity onPress={() => removeQuestion(q.id)} style={styles.qRemoveBtn}>
                      <Trash2 size={wp('4%')} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                ))}

                {/* Add Question form / button */}
                {addingQ ? (
                  <View style={styles.qBuilder}>
                    {/* MCQ / Essay toggle */}
                    <View style={styles.qTypeToggle}>
                      {(['multiple-choice', 'essay'] as QuestionType[]).map(t => (
                        <TouchableOpacity
                          key={t}
                          style={[styles.qTypeBtn, qDraft.type === t && styles.qTypeBtnActive]}
                          onPress={() => setQDraft(d => ({ ...d, type: t }))}
                        >
                          <Text style={[styles.qTypeBtnText, qDraft.type === t && { color: '#FFFFFF' }]}>
                            {t === 'multiple-choice' ? 'Multiple Choice' : 'Essay'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={styles.fieldLabel}>Question Text</Text>
                    <TextInput
                      style={[styles.fieldInput, { height: hp('8%') }]}
                      value={qDraft.text}
                      onChangeText={v => setQDraft(d => ({ ...d, text: v }))}
                      placeholder="Enter your question…"
                      placeholderTextColor="#9CA3AF"
                      multiline
                    />

                    {qDraft.type === 'multiple-choice' && (
                      <>
                        <Text style={styles.fieldLabel}>Options</Text>
                        {qDraft.options.map((opt, i) => (
                          <View key={i} style={styles.optionRow}>
                            <TouchableOpacity
                              style={[styles.optionRadio, qDraft.correct === String(i) && styles.optionRadioActive]}
                              onPress={() => setQDraft(d => ({ ...d, correct: String(i) }))}
                            >
                              <Text style={[styles.optionRadioLabel, qDraft.correct === String(i) && { color: '#FFFFFF' }]}>
                                {OPTION_LABELS[i]}
                              </Text>
                            </TouchableOpacity>
                            <TextInput
                              style={styles.optionInput}
                              value={opt}
                              onChangeText={v => setQDraft(d => { const o = [...d.options]; o[i] = v; return { ...d, options: o }; })}
                              placeholder={`Option ${OPTION_LABELS[i]}`}
                              placeholderTextColor="#9CA3AF"
                            />
                          </View>
                        ))}
                        <Text style={styles.correctHint}>Tap a letter to mark the correct answer</Text>
                      </>
                    )}

                    <Text style={styles.fieldLabel}>Marks</Text>
                    <TextInput
                      style={[styles.fieldInput, { width: wp('25%') }]}
                      value={qDraft.marks}
                      onChangeText={v => setQDraft(d => ({ ...d, marks: v }))}
                      placeholder="2"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                    />

                    <View style={styles.qBuilderBtns}>
                      <TouchableOpacity style={styles.qCancelBtn} onPress={() => setAddingQ(false)}>
                        <Text style={styles.qCancelText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.qAddConfirmBtn} onPress={addQuestion}>
                        <Text style={styles.qAddConfirmText}>Add Question</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View style={styles.addQRow}>
                    <TouchableOpacity style={styles.addQBtn} onPress={() => { setQDraft({ ...emptyQDraft(), type: 'multiple-choice' }); setAddingQ(true); }}>
                      <Plus size={wp('4%')} color="#3B82F6" />
                      <Text style={[styles.addQText, { color: '#3B82F6' }]}>MCQ Question</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.addQBtn, { borderColor: '#8B5CF6' }]} onPress={() => { setQDraft({ ...emptyQDraft(), type: 'essay' }); setAddingQ(true); }}>
                      <Plus size={wp('4%')} color="#8B5CF6" />
                      <Text style={[styles.addQText, { color: '#8B5CF6' }]}>Essay Question</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Publish / Draft buttons */}
                <View style={styles.publishRow}>
                  <TouchableOpacity style={styles.draftBtn} onPress={() => publish('Draft')}>
                    <Text style={styles.draftBtnText}>Save as Draft</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.publishBtn} onPress={() => publish('Active')}>
                    <LinearGradient colors={['#059669', '#047857']} style={styles.publishBtnInner}>
                      <Text style={styles.publishBtnText}>Publish</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                <View style={{ height: hp('4%') }} />
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%'), alignItems: 'center' },
  headerTop: { flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-between', marginBottom: hp('1%') },
  backBtn: { width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'), backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  headerIconWrap: { width: wp('14%'), height: wp('14%'), borderRadius: wp('7%'), backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: hp('1%') },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('2%') },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: wp('3%'), paddingVertical: hp('1.5%'), borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', alignSelf: 'stretch' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: wp('4.5%'), fontWeight: '800', color: '#FFFFFF' },
  statLabel: { fontSize: wp('2.5%'), color: 'rgba(255,255,255,0.75)' },

  filterRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: hp('1.2%'), paddingRight: wp('4%'), borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  filterScroll: { paddingHorizontal: wp('4%'), gap: wp('2%') },
  filterPill: { paddingHorizontal: wp('4%'), paddingVertical: hp('0.7%'), borderRadius: wp('4%'), backgroundColor: '#F3F4F6' },
  filterPillActive: { backgroundColor: '#059669' },
  filterText: { fontSize: wp('3.2%'), fontWeight: '600', color: '#6B7280' },
  filterTextActive: { color: '#FFFFFF' },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), backgroundColor: '#059669', paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.8%'), borderRadius: wp('4%') },
  newBtnText: { fontSize: wp('3.2%'), fontWeight: '700', color: '#FFFFFF' },

  listContent: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  emptyWrap: { alignItems: 'center', paddingTop: hp('8%'), gap: hp('1%') },
  emptyText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#9CA3AF' },
  emptySub: { fontSize: wp('3.5%'), color: '#D1D5DB' },

  aCard: { marginBottom: hp('1.5%'), padding: wp('4%') },
  aCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('0.8%') },
  typeBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  typeBadgeText: { fontSize: wp('2.8%'), fontWeight: '700' },
  statusBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  statusBadgeText: { fontSize: wp('2.8%'), fontWeight: '600' },
  aTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('0.3%') },
  aSubInfo: { fontSize: wp('3.2%'), color: '#6B7280', marginBottom: hp('0.8%') },
  aMetaRow: { flexDirection: 'row', alignItems: 'center', gap: wp('4%') },
  aMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  aMetaText: { fontSize: wp('3%'), color: '#9CA3AF' },
  aDue: { fontSize: wp('3%'), color: '#9CA3AF', marginLeft: 'auto' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalKAV: { maxHeight: '92%' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'), paddingHorizontal: wp('5%'), paddingBottom: hp('2%'), paddingTop: hp('1.5%'), maxHeight: '100%' },
  modalHandle: { width: wp('10%'), height: hp('0.5%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), alignSelf: 'center', marginBottom: hp('1.5%') },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%') },
  modalTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#1F2937' },
  closeBtn: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },

  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151', marginBottom: hp('0.6%'), marginTop: hp('1.5%') },
  fieldInput: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'), fontSize: wp('3.8%'), color: '#1F2937', backgroundColor: '#F9FAFB' },

  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%') },
  typePill: { paddingHorizontal: wp('3%'), paddingVertical: hp('0.6%'), borderRadius: wp('4%'), borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' },
  typePillText: { fontSize: wp('3%'), fontWeight: '600', color: '#6B7280' },

  classRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%') },
  classPill: { paddingHorizontal: wp('3%'), paddingVertical: hp('0.6%'), borderRadius: wp('4%'), backgroundColor: '#F3F4F6' },
  classPillActive: { backgroundColor: '#059669' },
  classPillText: { fontSize: wp('3%'), fontWeight: '600', color: '#6B7280' },
  classPillTextActive: { color: '#FFFFFF' },

  qSectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: hp('2%'), marginBottom: hp('1%'), borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: hp('1.5%') },
  qSectionTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },

  qChip: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'), backgroundColor: '#F9FAFB', borderRadius: wp('3%'), padding: wp('3%'), marginBottom: hp('0.8%'), borderWidth: 1, borderColor: '#F3F4F6' },
  qTypeDot: { width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%'), flexShrink: 0 },
  qChipNum: { fontSize: wp('2.8%'), color: '#9CA3AF', marginBottom: hp('0.2%') },
  qChipText: { fontSize: wp('3.5%'), color: '#374151' },
  qRemoveBtn: { padding: wp('1%') },

  qBuilder: { backgroundColor: '#F8FAFC', borderRadius: wp('3.5%'), padding: wp('4%'), borderWidth: 1.5, borderColor: '#E5E7EB', marginTop: hp('1%') },
  qTypeToggle: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: wp('3%'), padding: wp('1%'), gap: wp('1%'), marginBottom: hp('1%') },
  qTypeBtn: { flex: 1, paddingVertical: hp('0.8%'), borderRadius: wp('2.5%'), alignItems: 'center' },
  qTypeBtnActive: { backgroundColor: '#059669' },
  qTypeBtnText: { fontSize: wp('3.2%'), fontWeight: '700', color: '#6B7280' },

  optionRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.8%') },
  optionRadio: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  optionRadioActive: { backgroundColor: '#059669' },
  optionRadioLabel: { fontSize: wp('3.5%'), fontWeight: '800', color: '#6B7280' },
  optionInput: { flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('2.5%'), paddingHorizontal: wp('3%'), paddingVertical: hp('1%'), fontSize: wp('3.5%'), color: '#1F2937', backgroundColor: '#FFFFFF' },
  correctHint: { fontSize: wp('2.8%'), color: '#9CA3AF', marginBottom: hp('1%') },

  qBuilderBtns: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('1.5%') },
  qCancelBtn: { flex: 1, paddingVertical: hp('1.5%'), borderRadius: wp('3%'), borderWidth: 1.5, borderColor: '#E5E7EB', alignItems: 'center' },
  qCancelText: { fontSize: wp('3.8%'), fontWeight: '600', color: '#6B7280' },
  qAddConfirmBtn: { flex: 2, paddingVertical: hp('1.5%'), borderRadius: wp('3%'), backgroundColor: '#059669', alignItems: 'center' },
  qAddConfirmText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#FFFFFF' },

  addQRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('1%') },
  addQBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('1.5%'), paddingVertical: hp('1.5%'), borderRadius: wp('3%'), borderWidth: 1.5, borderColor: '#3B82F6', backgroundColor: '#F9FAFB' },
  addQText: { fontSize: wp('3.2%'), fontWeight: '700' },

  publishRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2.5%') },
  draftBtn: { flex: 1, paddingVertical: hp('1.8%'), borderRadius: wp('3.5%'), borderWidth: 1.5, borderColor: '#E5E7EB', alignItems: 'center' },
  draftBtnText: { fontSize: wp('4%'), fontWeight: '600', color: '#6B7280' },
  publishBtn: { flex: 2, borderRadius: wp('3.5%'), overflow: 'hidden' },
  publishBtnInner: { paddingVertical: hp('1.8%'), alignItems: 'center' },
  publishBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },
});
