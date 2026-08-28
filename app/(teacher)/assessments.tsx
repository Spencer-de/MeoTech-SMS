import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, Plus, X, ClipboardList, Users, BookOpen,
  Trash2, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Check,
  Calendar as CalendarIcon, Pencil,
} from 'lucide-react-native';
import { Calendar, type DateData } from 'react-native-calendars';
import {
  getAssessments, addAssessment, updateAssessment, deleteAssessment, subscribe,
  type Assessment, type AssessmentType, type AssessmentStatus,
  type Question, type QuestionType,
} from '../../data/assessmentsStore';

const TEACHER_CLASSES = ['Primary 4A', 'Primary 5A', 'JHS 1', 'JHS 2', 'Form 3A'];
const SUBJECTS = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'];
const ASSESSMENT_TYPES: AssessmentType[] = ['Assignment', 'Quiz', 'Class Test', 'Mid-Term Exam', 'End-of-Term Exam'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const DAY_KEYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
type DayKey = typeof DAY_KEYS[number];
const SHORT_DAY: Record<DayKey, string> = {
  Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri',
};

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

type Status = 'current' | 'previous';
const STATUS_LABEL: Record<Status, string> = {
  current:  'Current',
  previous: 'Previous',
};

const MONTH_INDEX: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

function parseDueDate(s: string): Date | null {
  if (!s) return null;
  // Try "May 20, 2026" or "May 20 2026" or "May 20"
  const m = s.match(/^([A-Za-z]{3,9})\s+(\d{1,2})(?:[,]?\s+(\d{4}))?$/);
  if (m) {
    const month = MONTH_INDEX[m[1].slice(0, 3)];
    if (month === undefined) return null;
    return new Date(m[3] ? parseInt(m[3], 10) : new Date().getFullYear(), month, parseInt(m[2], 10));
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function dayKeyFor(s: string): DayKey {
  const d = parseDueDate(s);
  if (!d) return 'Mon';
  const idx = d.getDay();
  return idx >= 1 && idx <= 5 ? DAY_KEYS[idx - 1] : 'Mon';
}

const genQId = () => 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const emptyQDraft = () => ({ type: 'multiple-choice' as QuestionType, text: '', options: ['', '', '', ''], correct: '0', marks: '2' });

export default function TeacherAssessmentsScreen() {
  const [assessments, setAssessments] = useState<Assessment[]>(getAssessments());
  const unread = 1;

  // Filters
  const [search, setSearch]               = useState('');
  const [filtersOpen, setFiltersOpen]     = useState(false);
  const [typeFilter, setTypeFilter]       = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const [classFilter, setClassFilter]     = useState<string | null>(null);
  const [draftsOnly, setDraftsOnly]       = useState(false);

  // Status + day pager
  const [status, setStatus] = useState<Status>('current');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [dayIdx, setDayIdx] = useState(() => {
    const idx = new Date().getDay();
    return idx >= 1 && idx <= 5 ? idx - 1 : 0;
  });

  // Create modal state
  const [createVisible, setCreateVisible] = useState(false);
  const [dType, setDType] = useState<AssessmentType>('Assignment');
  const [dTitle, setDTitle] = useState('');
  const [dClass, setDClass] = useState('Form 3A');
  const [dSubject, setDSubject] = useState('Mathematics');
  const [dDue, setDDue] = useState('');
  const [dInstructions, setDInstructions] = useState('');
  const [dQuestions, setDQuestions] = useState<Question[]>([]);
  const [addingQ, setAddingQ] = useState(false);
  const [qDraft, setQDraft] = useState(emptyQDraft());
  const [openDropdown, setOpenDropdown] = useState<null | 'type' | 'class' | 'subject'>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Detail modal + edit tracking
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dStatus, setDStatus] = useState<AssessmentStatus>('Draft');
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const detailAssessment = useMemo(
    () => (detailId ? assessments.find(a => a.id === detailId) ?? null : null),
    [assessments, detailId],
  );

  const dDueISO = useMemo(() => {
    const d = parseDueDate(dDue);
    if (!d) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, [dDue]);

  const handleDayPress = (d: DateData) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    setDDue(`${months[d.month - 1]} ${d.day}, ${d.year}`);
    setCalendarOpen(false);
  };

  const refresh = useCallback(() => setAssessments(getAssessments()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const day = DAY_KEYS[dayIdx];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assessments.filter(a => {
      if (q && !a.title.toLowerCase().includes(q)) return false;
      if (typeFilter && a.type !== typeFilter) return false;
      if (subjectFilter && a.subject !== subjectFilter) return false;
      if (classFilter && a.className !== classFilter) return false;
      if (draftsOnly && a.status !== 'Draft') return false;

      if (status === 'current' && a.status === 'Closed') return false;
      if (status === 'previous' && a.status !== 'Closed') return false;

      if (dayKeyFor(a.dueDate) !== day) return false;
      return true;
    });
  }, [assessments, search, typeFilter, subjectFilter, classFilter, draftsOnly, status, day]);

  const clearFilters = () => {
    setSearch('');
    setTypeFilter(null);
    setSubjectFilter(null);
    setClassFilter(null);
    setDraftsOnly(false);
  };

  const goPrevDay = () => setDayIdx(i => (i - 1 + DAY_KEYS.length) % DAY_KEYS.length);
  const goNextDay = () => setDayIdx(i => (i + 1) % DAY_KEYS.length);

  /* ── Create handlers (preserved) ── */
  const openCreate = () => {
    setEditingId(null);
    setDType('Assignment'); setDTitle(''); setDClass('Form 3A');
    setDSubject('Mathematics'); setDDue(''); setDInstructions('');
    setDQuestions([]); setAddingQ(false); setQDraft(emptyQDraft());
    setDStatus('Draft');
    setOpenDropdown(null);
    setStatusDropdownOpen(false);
    setCalendarOpen(false);
    setCreateVisible(true);
  };

  const openEdit = (a: Assessment) => {
    setEditingId(a.id);
    setDType(a.type); setDTitle(a.title); setDClass(a.className);
    setDSubject(a.subject); setDDue(a.dueDate); setDInstructions(a.instructions);
    setDQuestions(a.questions.map(q => ({ ...q, options: [...q.options] })));
    setAddingQ(false); setQDraft(emptyQDraft());
    setDStatus(a.status);
    setOpenDropdown(null);
    setStatusDropdownOpen(false);
    setCalendarOpen(false);
    setDetailId(null);
    setCreateVisible(true);
  };

  const handleDelete = (a: Assessment) => {
    Alert.alert(
      'Delete Assessment',
      `Delete "${a.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => { deleteAssessment(a.id); setDetailId(null); },
        },
      ],
    );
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

  const publish = (s: AssessmentStatus) => {
    if (!dTitle.trim()) { Alert.alert('Missing', 'Please enter an assessment title.'); return; }
    if (!dDue.trim())   { Alert.alert('Missing', 'Please enter a due date.'); return; }
    if (dQuestions.length === 0 && s === 'Active') {
      Alert.alert('No Questions', 'Add at least one question before publishing.');
      return;
    }
    addAssessment({ title: dTitle.trim(), type: dType, subject: dSubject.trim(), className: dClass, dueDate: dDue.trim(), instructions: dInstructions.trim(), questions: dQuestions, status: s });
    setCreateVisible(false);
    Alert.alert(s === 'Active' ? 'Published!' : 'Saved as Draft', `"${dTitle.trim()}" has been ${s === 'Active' ? 'published to ' + dClass : 'saved as a draft'}.`);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (!dTitle.trim()) { Alert.alert('Missing', 'Please enter an assessment title.'); return; }
    if (!dDue.trim())   { Alert.alert('Missing', 'Please enter a due date.'); return; }
    if (dQuestions.length === 0 && dStatus === 'Active') {
      Alert.alert('No Questions', 'Add at least one question before activating.');
      return;
    }
    updateAssessment(editingId, {
      title: dTitle.trim(),
      type: dType,
      subject: dSubject.trim(),
      className: dClass,
      dueDate: dDue.trim(),
      instructions: dInstructions.trim(),
      questions: dQuestions,
      status: dStatus,
    });
    setCreateVisible(false);
    setEditingId(null);
    Alert.alert('Saved', `Changes to "${dTitle.trim()}" have been saved.`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)')}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Assessments</Text>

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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('12%') }}>

        {/* Search + filter toggle */}
        <View style={styles.searchRow}>
          <View style={styles.searchPill}>
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Assessment Name"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <TouchableOpacity
            style={styles.toggleBtn}
            activeOpacity={0.7}
            onPress={() => setFiltersOpen(o => !o)}
          >
            {filtersOpen
              ? <ChevronUp   size={wp('5%')} color="#6B7280" />
              : <ChevronDown size={wp('5%')} color="#6B7280" />}
          </TouchableOpacity>
        </View>

        {/* Filter dropdowns */}
        {filtersOpen && (
          <View style={styles.filterGrid}>
            <FilterDropdown label="Type"    value={typeFilter}    options={ASSESSMENT_TYPES as unknown as string[]} onChange={setTypeFilter} />
            <FilterDropdown label="Subject" value={subjectFilter} options={SUBJECTS}                                onChange={setSubjectFilter} />
            <FilterDropdown label="Class"   value={classFilter}   options={TEACHER_CLASSES}                         onChange={setClassFilter} />
            <Checkbox       label="Drafts only" checked={draftsOnly} onToggle={() => setDraftsOnly(v => !v)} />
            <TouchableOpacity style={styles.clearBtn} onPress={clearFilters} activeOpacity={0.8}>
              <Text style={styles.clearBtnText}>CLEAR FILTERS</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Status pill */}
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

        {/* Assessment cards */}
        <View style={styles.list}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrap}>
                <ClipboardList size={wp('10%')} color="#BAE6FD" />
              </View>
              <Text style={styles.emptyTitle}>No assessments for {SHORT_DAY[day]}</Text>
              <Text style={styles.emptySubtitle}>
                Try a different day, or tap the + button to create a new assessment.
              </Text>
            </View>
          ) : (
            filtered.map(a => {
              const tc = TYPE_CFG[a.type];
              const sc = STATUS_CFG[a.status];
              return (
                <TouchableOpacity
                  key={a.id}
                  style={[styles.aCard, { borderLeftColor: tc.color }]}
                  activeOpacity={0.85}
                  onPress={() => setDetailId(a.id)}
                >
                  <View style={styles.aTopRow}>
                    <View style={[styles.typeBadge, { backgroundColor: tc.bg }]}>
                      <Text style={[styles.typeBadgeText, { color: tc.color }]}>{a.type}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: sc.color }]}>{a.status}</Text>
                    </View>
                    <View style={styles.datePill}>
                      <Text style={styles.datePillText}>{a.dueDate}</Text>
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
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Floating add button */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={openCreate}>
        <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.fabInner}>
          <Plus size={wp('6%')} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Status modal */}
      <Modal visible={statusMenuOpen} transparent animationType="fade" onRequestClose={() => setStatusMenuOpen(false)}>
        <TouchableOpacity activeOpacity={1} style={styles.statusBackdrop} onPress={() => setStatusMenuOpen(false)}>
          <View style={styles.statusModalCard}>
            <Text style={styles.statusModalTitle}>Assessments</Text>
            {(['current', 'previous'] as Status[]).map(opt => {
              const selected = opt === status;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.statusModalOption, selected && styles.statusModalOptionActive]}
                  activeOpacity={0.8}
                  onPress={() => { setStatus(opt); setStatusMenuOpen(false); }}
                >
                  <Text style={[styles.statusModalText, selected && styles.statusModalTextActive]}>
                    {STATUS_LABEL[opt]} Assessments
                  </Text>
                  {selected && <Check size={wp('4.5%')} color="#38BDF8" />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Detail modal */}
      <Modal visible={!!detailAssessment} transparent animationType="slide" onRequestClose={() => setDetailId(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, styles.detailSheet]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assessment Details</Text>
              <TouchableOpacity onPress={() => setDetailId(null)} style={styles.closeBtn}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {detailAssessment && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('2%') }}>
                <View style={styles.detailTopRow}>
                  <View style={[styles.typeBadge, { backgroundColor: TYPE_CFG[detailAssessment.type].bg }]}>
                    <Text style={[styles.typeBadgeText, { color: TYPE_CFG[detailAssessment.type].color }]}>
                      {detailAssessment.type}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: STATUS_CFG[detailAssessment.status].bg }]}>
                    <Text style={[styles.statusBadgeText, { color: STATUS_CFG[detailAssessment.status].color }]}>
                      {detailAssessment.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.detailTitle}>{detailAssessment.title}</Text>
                <Text style={styles.detailSub}>{detailAssessment.className} · {detailAssessment.subject}</Text>

                <View style={styles.detailMetaGrid}>
                  <View style={styles.detailMetaItem}>
                    <Text style={styles.detailMetaLabel}>Due Date</Text>
                    <Text style={styles.detailMetaValue}>{detailAssessment.dueDate}</Text>
                  </View>
                  <View style={styles.detailMetaItem}>
                    <Text style={styles.detailMetaLabel}>Created</Text>
                    <Text style={styles.detailMetaValue}>{detailAssessment.createdAt}</Text>
                  </View>
                  <View style={styles.detailMetaItem}>
                    <Text style={styles.detailMetaLabel}>Questions</Text>
                    <Text style={styles.detailMetaValue}>{detailAssessment.questions.length}</Text>
                  </View>
                  <View style={styles.detailMetaItem}>
                    <Text style={styles.detailMetaLabel}>Submissions</Text>
                    <Text style={styles.detailMetaValue}>{detailAssessment.submissions.length}</Text>
                  </View>
                </View>

                {detailAssessment.instructions ? (
                  <>
                    <Text style={styles.detailSectionLabel}>Instructions</Text>
                    <View style={styles.detailBlock}>
                      <Text style={styles.detailBlockText}>{detailAssessment.instructions}</Text>
                    </View>
                  </>
                ) : null}

                <Text style={styles.detailSectionLabel}>Questions</Text>
                {detailAssessment.questions.length === 0 ? (
                  <View style={styles.detailBlock}>
                    <Text style={styles.detailBlockText}>No questions added yet.</Text>
                  </View>
                ) : (
                  detailAssessment.questions.map((q, i) => (
                    <View key={q.id} style={styles.detailQCard}>
                      <View style={styles.detailQHeader}>
                        <View style={[styles.qTypeDot, { backgroundColor: q.type === 'multiple-choice' ? '#3B82F6' : '#8B5CF6' }]} />
                        <Text style={styles.detailQNum}>
                          Q{i + 1} · {q.type === 'multiple-choice' ? 'MCQ' : 'Essay'} · {q.marks} mark{q.marks !== 1 ? 's' : ''}
                        </Text>
                      </View>
                      <Text style={styles.detailQText}>{q.text}</Text>
                      {q.type === 'multiple-choice' && q.options.length > 0 && (
                        <View style={{ marginTop: hp('0.8%') }}>
                          {q.options.map((opt, oi) => {
                            const isCorrect = String(oi) === q.correctAnswer;
                            return (
                              <View key={oi} style={[styles.detailOptionRow, isCorrect && styles.detailOptionRowCorrect]}>
                                <View style={[styles.detailOptionLetter, isCorrect && styles.detailOptionLetterCorrect]}>
                                  <Text style={[styles.detailOptionLetterText, isCorrect && { color: '#FFFFFF' }]}>
                                    {OPTION_LABELS[oi]}
                                  </Text>
                                </View>
                                <Text style={[styles.detailOptionText, isCorrect && styles.detailOptionTextCorrect]}>
                                  {opt || '—'}
                                </Text>
                                {isCorrect && <Check size={wp('4%')} color="#059669" />}
                              </View>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  ))
                )}

                <View style={styles.detailActionRow}>
                  <TouchableOpacity style={styles.detailDeleteBtn} activeOpacity={0.85} onPress={() => handleDelete(detailAssessment)}>
                    <Trash2 size={wp('4%')} color="#EF4444" />
                    <Text style={styles.detailDeleteText}>Delete</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.detailEditBtn} activeOpacity={0.85} onPress={() => openEdit(detailAssessment)}>
                    <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.detailEditInner}>
                      <Pencil size={wp('4%')} color="#FFFFFF" />
                      <Text style={styles.detailEditText}>Edit</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                <View style={{ height: hp('2%') }} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Create / Edit Assessment Modal ── */}
      <Modal visible={createVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            style={styles.modalKAV}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.modalSheet}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingId ? 'Edit Assessment' : 'New Assessment'}</Text>
                <TouchableOpacity onPress={() => setCreateVisible(false)} style={styles.closeBtn}>
                  <X size={wp('5%')} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                <Text style={styles.fieldLabel}>Type</Text>
                <FormDropdown
                  placeholder="Select type"
                  value={dType}
                  options={ASSESSMENT_TYPES as unknown as string[]}
                  open={openDropdown === 'type'}
                  onToggle={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
                  onSelect={v => { setDType(v as AssessmentType); setOpenDropdown(null); }}
                />

                <Text style={styles.fieldLabel}>Title</Text>
                <TextInput style={styles.fieldInput} value={dTitle} onChangeText={setDTitle} placeholder="e.g. Mid-Term Mathematics" placeholderTextColor="#9CA3AF" />

                <Text style={styles.fieldLabel}>Class</Text>
                <FormDropdown
                  placeholder="Select class"
                  value={dClass}
                  options={TEACHER_CLASSES}
                  open={openDropdown === 'class'}
                  onToggle={() => setOpenDropdown(openDropdown === 'class' ? null : 'class')}
                  onSelect={v => { setDClass(v); setOpenDropdown(null); }}
                />

                <Text style={styles.fieldLabel}>Subject</Text>
                <FormDropdown
                  placeholder="Select subject"
                  value={dSubject}
                  options={SUBJECTS}
                  open={openDropdown === 'subject'}
                  onToggle={() => setOpenDropdown(openDropdown === 'subject' ? null : 'subject')}
                  onSelect={v => { setDSubject(v); setOpenDropdown(null); }}
                />

                <Text style={styles.fieldLabel}>Due Date</Text>
                <TouchableOpacity
                  style={styles.dateField}
                  activeOpacity={0.8}
                  onPress={() => { setOpenDropdown(null); setCalendarOpen(o => !o); }}
                >
                  <Text style={[styles.dateFieldText, !dDue && styles.dateFieldPlaceholder]}>
                    {dDue || 'Select a date'}
                  </Text>
                  <View style={styles.dateIconWrap}>
                    <CalendarIcon size={wp('4.5%')} color="#38BDF8" />
                  </View>
                </TouchableOpacity>
                {calendarOpen && (
                  <View style={styles.inlineCalWrap}>
                    <Calendar
                      onDayPress={handleDayPress}
                      markedDates={dDueISO ? { [dDueISO]: { selected: true, selectedColor: '#38BDF8' } } : {}}
                      hideExtraDays
                      enableSwipeMonths
                      style={styles.inlineCal}
                      theme={{
                        todayTextColor: '#38BDF8',
                        arrowColor: '#38BDF8',
                        selectedDayBackgroundColor: '#38BDF8',
                        selectedDayTextColor: '#FFFFFF',
                        textDayFontWeight: '500',
                        textMonthFontWeight: '700',
                        textDayFontSize: wp('3.2%'),
                        textMonthFontSize: wp('3.6%'),
                        textDayHeaderFontSize: wp('2.8%'),
                      }}
                    />
                  </View>
                )}

                <Text style={styles.fieldLabel}>Instructions (optional)</Text>
                <TextInput
                  style={[styles.fieldInput, { height: hp('8%') }]}
                  value={dInstructions} onChangeText={setDInstructions}
                  placeholder="Instructions for students…"
                  placeholderTextColor="#9CA3AF"
                  multiline
                />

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

                {addingQ ? (
                  <View style={styles.qBuilder}>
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

                {editingId && (
                  <>
                    <Text style={styles.fieldLabel}>Status</Text>
                    <FormDropdown
                      placeholder="Select status"
                      value={dStatus}
                      options={['Draft', 'Active', 'Closed']}
                      open={statusDropdownOpen}
                      onToggle={() => { setOpenDropdown(null); setStatusDropdownOpen(o => !o); }}
                      onSelect={v => { setDStatus(v as AssessmentStatus); setStatusDropdownOpen(false); }}
                    />
                  </>
                )}

                {editingId ? (
                  <TouchableOpacity style={styles.saveChangesBtn} activeOpacity={0.85} onPress={saveEdit}>
                    <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.saveChangesInner}>
                      <Text style={styles.saveChangesText}>Save Changes</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.publishRow}>
                    <TouchableOpacity style={styles.draftBtn} onPress={() => publish('Draft')}>
                      <Text style={styles.draftBtnText}>Save as Draft</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.publishBtn} onPress={() => publish('Active')}>
                      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.publishBtnInner}>
                        <Text style={styles.publishBtnText}>Publish</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={{ height: hp('4%') }} />
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ── Sub-components ── */

function FilterDropdown({ label, value, options, onChange }: {
  label: string;
  value: string | null;
  options: string[];
  onChange: (v: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.dropdownWrap}>
      <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.8} onPress={() => setOpen(o => !o)}>
        <Text style={[styles.dropdownText, value && styles.dropdownTextActive]}>{value ?? label}</Text>
        {open
          ? <ChevronUp   size={wp('4%')} color="#9CA3AF" />
          : <ChevronDown size={wp('4%')} color="#9CA3AF" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {value && (
            <TouchableOpacity style={styles.dropdownItem} onPress={() => { onChange(null); setOpen(false); }}>
              <Text style={[styles.dropdownItemText, { color: '#EF4444' }]}>Clear</Text>
            </TouchableOpacity>
          )}
          {options.map(opt => (
            <TouchableOpacity
              key={opt}
              style={styles.dropdownItem}
              onPress={() => { onChange(opt); setOpen(false); }}
            >
              <Text style={styles.dropdownItemText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function FormDropdown({ placeholder, value, options, open, onToggle, onSelect }: {
  placeholder: string;
  value: string;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onSelect: (v: string) => void;
}) {
  return (
    <View>
      <TouchableOpacity style={styles.formDropdownBtn} activeOpacity={0.8} onPress={onToggle}>
        <Text style={[styles.formDropdownText, !value && styles.formDropdownPlaceholder]}>
          {value || placeholder}
        </Text>
        {open
          ? <ChevronUp   size={wp('4.5%')} color="#6B7280" />
          : <ChevronDown size={wp('4.5%')} color="#6B7280" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.formDropdownMenu}>
          {options.map(opt => {
            const selected = opt === value;
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.formDropdownItem, selected && styles.formDropdownItemActive]}
                onPress={() => onSelect(opt)}
              >
                <Text style={[styles.formDropdownItemText, selected && styles.formDropdownItemTextActive]}>
                  {opt}
                </Text>
                {selected && <Check size={wp('4%')} color="#38BDF8" />}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

function Checkbox({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity style={styles.checkRow} activeOpacity={0.7} onPress={onToggle}>
      <View style={[styles.checkBox, checked && styles.checkBoxActive]}>
        {checked && <Check size={wp('3.5%')} color="#FFFFFF" />}
      </View>
      <Text style={styles.checkLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3%'),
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
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  /* Search + filter */
  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingTop: hp('2%'),
  },
  searchPill: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  searchInput: { fontSize: wp('4%'), color: '#1F2937', padding: 0 },
  toggleBtn: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    justifyContent: 'center', alignItems: 'center',
  },

  filterGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'),
    gap: wp('3%') as any,
    alignItems: 'center',
  },
  dropdownWrap: { width: '48%' },
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  dropdownText: { fontSize: wp('3.8%'), color: '#9CA3AF' },
  dropdownTextActive: { color: '#1F2937', fontWeight: '600' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.5%'), paddingVertical: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  dropdownItem: { paddingHorizontal: wp('4%'), paddingVertical: hp('1%') },
  dropdownItemText: { fontSize: wp('3.6%'), color: '#1F2937' },

  checkRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), width: '48%' },
  checkBox: {
    width: wp('5%'), height: wp('5%'), borderRadius: wp('1%'),
    borderWidth: 1.5, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxActive: { backgroundColor: '#38BDF8', borderColor: '#38BDF8' },
  checkLabel: { fontSize: wp('3.8%'), color: '#374151' },

  clearBtn: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('1.5%'),
    paddingVertical: hp('1.3%'),
    alignItems: 'center',
    marginTop: hp('0.5%'),
  },
  clearBtnText: { fontSize: wp('3.6%'), color: '#1F2937', fontWeight: '700', letterSpacing: 0.5 },

  /* Status pill */
  statusRow: { alignItems: 'center', paddingTop: hp('2%') },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1%'),
    borderRadius: wp('2%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  statusText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  /* Day pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('8%'), paddingTop: hp('2.5%'),
  },
  arrowBtn: { padding: wp('1.5%') },
  pagerCenter: { alignItems: 'center', gap: hp('0.6%') },
  pagerDay: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },
  dotsRow: { flexDirection: 'row', gap: wp('1.5%') },
  dot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#D1D5DB' },
  dotActive: { backgroundColor: '#38BDF8', width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%') },

  /* Assessment list */
  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%'), gap: hp('1.3%') },

  aCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingVertical: hp('1.8%'), paddingHorizontal: wp('4%'),
    borderLeftWidth: 4, gap: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  aTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), flexWrap: 'wrap' },
  typeBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  typeBadgeText: { fontSize: wp('2.8%'), fontWeight: '700' },
  statusBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  statusBadgeText: { fontSize: wp('2.8%'), fontWeight: '600' },
  datePill: {
    marginLeft: 'auto',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'),
    borderRadius: wp('2%'),
  },
  datePillText: { fontSize: wp('2.8%'), color: '#0369A1', fontWeight: '700' },

  aTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginTop: hp('0.3%') },
  aSubInfo: { fontSize: wp('3.2%'), color: '#6B7280' },
  aMetaRow: { flexDirection: 'row', alignItems: 'center', gap: wp('4%'), marginTop: hp('0.4%') },
  aMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  aMetaText: { fontSize: wp('3%'), color: '#9CA3AF' },

  /* Empty */
  emptyState: { alignItems: 'center', paddingVertical: hp('5%'), gap: hp('1%') },
  emptyIconWrap: {
    width: wp('20%'), height: wp('20%'), borderRadius: wp('10%'),
    backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center',
    marginBottom: hp('1%'),
  },
  emptyTitle:    { fontSize: wp('4.2%'), fontWeight: '700', color: '#374151' },
  emptySubtitle: { fontSize: wp('3.4%'), color: '#9CA3AF', textAlign: 'center', paddingHorizontal: wp('8%') },

  /* FAB */
  fab: {
    position: 'absolute', right: wp('5%'), bottom: hp('3%'),
    borderRadius: wp('8%'), overflow: 'hidden',
    shadowColor: '#0369A1',
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  fabInner: {
    width: wp('14%'), height: wp('14%'), borderRadius: wp('7%'),
    justifyContent: 'center', alignItems: 'center',
  },

  /* Status modal */
  statusBackdrop: {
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
  statusModalOptionActive: { backgroundColor: '#E0F2FE' },
  statusModalText: { fontSize: wp('4%'), color: '#374151' },
  statusModalTextActive: { color: '#0369A1', fontWeight: '700' },

  /* Create modal */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalKAV: { maxHeight: '92%' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'), paddingHorizontal: wp('5%'), paddingBottom: hp('2%'), paddingTop: hp('1.5%'), maxHeight: '100%' },
  modalHandle: { width: wp('10%'), height: hp('0.5%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), alignSelf: 'center', marginBottom: hp('1.5%') },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%') },
  modalTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#1F2937' },
  closeBtn: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },

  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151', marginBottom: hp('0.6%'), marginTop: hp('1.5%') },
  fieldInput: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'), fontSize: wp('3.8%'), color: '#1F2937', backgroundColor: '#F9FAFB' },

  /* Form dropdowns (inside Create modal) */
  formDropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    backgroundColor: '#F9FAFB',
  },
  formDropdownText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },
  formDropdownPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  formDropdownMenu: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.5%'), paddingVertical: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  formDropdownItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.1%'),
  },
  formDropdownItemActive: { backgroundColor: '#E0F2FE' },
  formDropdownItemText: { fontSize: wp('3.7%'), color: '#1F2937' },
  formDropdownItemTextActive: { color: '#0369A1', fontWeight: '700' },

  /* Date field (calendar trigger) */
  dateField: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('3%'),
    paddingLeft: wp('4%'), paddingRight: wp('1.5%'),
    paddingVertical: hp('0.8%'),
    backgroundColor: '#F9FAFB',
  },
  dateFieldText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },
  dateFieldPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  dateIconWrap: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2%'),
    backgroundColor: '#E0F2FE',
    justifyContent: 'center', alignItems: 'center',
  },

  /* Inline calendar (within Create modal) */
  inlineCalWrap: {
    marginTop: hp('1%'),
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  inlineCal: {
    paddingBottom: hp('0.5%'),
  },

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
  qTypeBtnActive: { backgroundColor: '#38BDF8' },
  qTypeBtnText: { fontSize: wp('3.2%'), fontWeight: '700', color: '#6B7280' },

  optionRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.8%') },
  optionRadio: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  optionRadioActive: { backgroundColor: '#38BDF8' },
  optionRadioLabel: { fontSize: wp('3.5%'), fontWeight: '800', color: '#6B7280' },
  optionInput: { flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('2.5%'), paddingHorizontal: wp('3%'), paddingVertical: hp('1%'), fontSize: wp('3.5%'), color: '#1F2937', backgroundColor: '#FFFFFF' },
  correctHint: { fontSize: wp('2.8%'), color: '#9CA3AF', marginBottom: hp('1%') },

  qBuilderBtns: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('1.5%') },
  qCancelBtn: { flex: 1, paddingVertical: hp('1.5%'), borderRadius: wp('3%'), borderWidth: 1.5, borderColor: '#E5E7EB', alignItems: 'center' },
  qCancelText: { fontSize: wp('3.8%'), fontWeight: '600', color: '#6B7280' },
  qAddConfirmBtn: { flex: 2, paddingVertical: hp('1.5%'), borderRadius: wp('3%'), backgroundColor: '#38BDF8', alignItems: 'center' },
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

  /* Edit-mode Save button */
  saveChangesBtn: { marginTop: hp('2.5%'), borderRadius: wp('3.5%'), overflow: 'hidden' },
  saveChangesInner: { paddingVertical: hp('1.8%'), alignItems: 'center' },
  saveChangesText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },

  /* Detail modal */
  detailSheet: { maxHeight: '90%', marginTop: 'auto' },
  detailTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), flexWrap: 'wrap' },
  detailTitle: { fontSize: wp('5.2%'), fontWeight: '700', color: '#1F2937', marginTop: hp('1.2%') },
  detailSub: { fontSize: wp('3.6%'), color: '#6B7280', marginTop: hp('0.3%') },

  detailMetaGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    marginTop: hp('2%'), gap: wp('3%') as any,
  },
  detailMetaItem: {
    width: '47%', backgroundColor: '#F9FAFB',
    borderRadius: wp('3%'), padding: wp('3%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  detailMetaLabel: { fontSize: wp('2.8%'), color: '#9CA3AF', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  detailMetaValue: { fontSize: wp('3.7%'), color: '#1F2937', fontWeight: '700', marginTop: hp('0.4%') },

  detailSectionLabel: {
    fontSize: wp('3.5%'), fontWeight: '700', color: '#374151',
    marginTop: hp('2%'), marginBottom: hp('0.8%'),
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  detailBlock: {
    backgroundColor: '#F9FAFB', borderRadius: wp('3%'),
    padding: wp('3.5%'), borderWidth: 1, borderColor: '#F3F4F6',
  },
  detailBlockText: { fontSize: wp('3.6%'), color: '#374151', lineHeight: hp('2.4%') },

  detailQCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    padding: wp('3.5%'), borderWidth: 1, borderColor: '#E5E7EB',
    marginBottom: hp('1%'),
  },
  detailQHeader: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  detailQNum: { fontSize: wp('3%'), color: '#9CA3AF', fontWeight: '600' },
  detailQText: { fontSize: wp('3.8%'), color: '#1F2937', marginTop: hp('0.6%'), fontWeight: '500' },

  detailOptionRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    paddingVertical: hp('0.8%'), paddingHorizontal: wp('2%'),
    borderRadius: wp('2%'),
  },
  detailOptionRowCorrect: { backgroundColor: '#ECFDF5' },
  detailOptionLetter: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center',
  },
  detailOptionLetterCorrect: { backgroundColor: '#059669' },
  detailOptionLetterText: { fontSize: wp('3.2%'), fontWeight: '700', color: '#6B7280' },
  detailOptionText: { fontSize: wp('3.6%'), color: '#374151', flex: 1 },
  detailOptionTextCorrect: { color: '#065F46', fontWeight: '600' },

  detailActionRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2.5%') },
  detailDeleteBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('1.5%'),
    paddingVertical: hp('1.6%'), borderRadius: wp('3.5%'),
    borderWidth: 1.5, borderColor: '#FECACA', backgroundColor: '#FEF2F2',
  },
  detailDeleteText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#EF4444' },
  detailEditBtn: { flex: 2, borderRadius: wp('3.5%'), overflow: 'hidden' },
  detailEditInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('1.5%'), paddingVertical: hp('1.6%'),
  },
  detailEditText: { fontSize: wp('4.2%'), fontWeight: '700', color: '#FFFFFF' },
});
