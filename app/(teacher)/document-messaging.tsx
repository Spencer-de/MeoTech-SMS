import { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Modal, Pressable, Image, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronDown, ChevronUp, ChevronLeft, GraduationCap,
  Check, Bold, Italic, Underline, Strikethrough, AlignLeft, Link, X,
  Calendar,
} from 'lucide-react-native';
import { CLASS_LIST, getProfilesByClass } from '../../data/studentProfiles';

/* ── Photos ── */
const PHOTO_POOL = [
  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1462630/pexels-photo-1462630.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1391498/pexels-photo-1391498.jpeg?auto=compress&cs=tinysrgb&w=300',
];

function photoFor(id: number): string | null {
  if (id % 4 === 0) return null;
  return PHOTO_POOL[id % PHOTO_POOL.length];
}

const DOC_TYPES = [
  'AM Individual Report',
  'Adopted from Care',
  'Attendance letters',
  'Authorised Statutory Returns output files',
  'C&LP Document',
  'Communication Documents',
  'Course Manager outcome files',
  'EMA Appeal Document',
  'Enquiry Documents',
  'Fees',
  'Plan Doc',
  'Autumn Report 17/18',
  'Exclusion Letter',
  'Individual Achievement Listing Report',
  'Invitation',
  'Review Invitation',
];

// Fake status per learner — would be computed by matching docType against records
const FAKE_STATUSES = [
  { label: 'Multiple documents found', sub: 'Exclusion Letter for {name}', color: '#F59E0B', sub_color: '#10B981' },
  { label: 'Plan Doc',                 sub: '',                            color: '#10B981', sub_color: '#10B981' },
  { label: 'Autumn Report 17/18',      sub: '',                            color: '#10B981', sub_color: '#10B981' },
  { label: 'No matches found',         sub: '',                            color: '#DC2626', sub_color: '#DC2626' },
  { label: 'Multiple documents found', sub: 'Individual Achievement Listing Report', color: '#F59E0B', sub_color: '#10B981' },
  { label: 'Invitation',               sub: '',                            color: '#10B981', sub_color: '#10B981' },
  { label: 'Review Invitation',        sub: '',                            color: '#10B981', sub_color: '#10B981' },
];

function statusFor(id: number) {
  return FAKE_STATUSES[id % FAKE_STATUSES.length];
}

type Step = 'select' | 'configure' | 'review';

export default function DocumentMessagingScreen() {
  const [step, setStep] = useState<Step>('select');

  /* ── Step 1: selection ── */
  const [search, setSearch]               = useState('');
  const [filtersOpen, setFiltersOpen]     = useState(false);
  const [year, setYear]                   = useState<string | null>(null);
  const [form, setForm]                   = useState<string | null>(null);
  const [classFilter, setClassFilter]     = useState<string | null>(null);
  const [gender, setGender]               = useState<string | null>(null);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [selectedIds, setSelectedIds]     = useState<Set<string>>(new Set());

  /* ── Step 2: configure ── */
  const [docType, setDocType]             = useState<string | null>(null);
  const [docMenuOpen, setDocMenuOpen]     = useState(false);
  const [summary, setSummary]             = useState('');
  const [includeParents, setIncludeParents]   = useState(true);
  const [includeLearners, setIncludeLearners] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  /* ── Step 3: review ── */
  const [sendOn, setSendOn]               = useState('');
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [draftDate, setDraftDate]         = useState('');
  const [draftTime, setDraftTime]         = useState('');

  /* ── Message ── */
  const [subject, setSubject] = useState('{{report.summary}} for {{learner.forename}}');
  const [body, setBody]       = useState(
    '{{parent.title}} {{parent.forename}} {{parent.surname}} Please find the report {{document.filenamepdf}} attached for {{learner.forename}} {{learner.surname}}\n\nDocument summary: {{document.summary}}'
  );

  const unread = 1;

  const allStudents = useMemo(
    () => CLASS_LIST.flatMap(c => getProfilesByClass(c)),
    [],
  );

  const yearOptions  = useMemo(() => uniq(allStudents.map(s => yearOf(s.classId))), [allStudents]);
  const formOptions  = useMemo(() => uniq(allStudents.map(s => formOf(s.classId))), [allStudents]);
  const classOptions = useMemo(() => uniq(allStudents.map(s => s.classId)),       [allStudents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allStudents.filter(s => {
      const key = `${s.classId}-${s.id}`;
      if (showSelectedOnly && !selectedIds.has(key)) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      if (year && yearOf(s.classId) !== year) return false;
      if (form && formOf(s.classId) !== form) return false;
      if (classFilter && s.classId !== classFilter) return false;
      if (gender && s.gender !== gender) return false;
      return true;
    });
  }, [allStudents, search, year, form, classFilter, gender, showSelectedOnly, selectedIds]);

  const allShownKeys = filtered.map(s => `${s.classId}-${s.id}`);
  const allSelected  = allShownKeys.length > 0 && allShownKeys.every(k => selectedIds.has(k));
  const selectedCount = selectedIds.size;

  const toggleStudent = (key: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (allSelected) {
        allShownKeys.forEach(k => next.delete(k));
      } else {
        allShownKeys.forEach(k => next.add(k));
      }
      return next;
    });
  };

  const goNextFromSelect = () => {
    if (selectedCount === 0) {
      Alert.alert('No learners selected', 'Tap one or more student photos before continuing.');
      return;
    }
    setStep('configure');
  };

  const goNextFromConfigure = () => {
    if (!docType) {
      Alert.alert('Select document type', 'Choose a document type before sending.');
      return;
    }
    setStep('review');
  };

  const handleSend = () => {
    Alert.alert(
      'Message sent',
      `Your ${docType} document message has been queued for ${selectedCount} learner${selectedCount !== 1 ? 's' : ''}${sendOn ? ` (scheduled for ${sendOn})` : ''}.`,
      [{ text: 'Done', onPress: () => router.push('/(teacher)') }],
    );
  };

  /* ── selected learners (across all filters) for steps 2/3 ── */
  const selectedLearners = useMemo(
    () => allStudents.filter(s => selectedIds.has(`${s.classId}-${s.id}`)),
    [allStudents, selectedIds],
  );

  /* ── Render ── */
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header — shared across steps */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={() => router.push('/(teacher)')}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          {step !== 'select' && (
            <TouchableOpacity
              style={styles.backArrow}
              activeOpacity={0.8}
              onPress={() => setStep(step === 'review' ? 'configure' : 'select')}
            >
              <ChevronLeft size={wp('5%')} color="#1F2937" />
            </TouchableOpacity>
          )}

          <View style={{ flex: 1 }} />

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

      {step === 'select'    && <SelectStep />}
      {step === 'configure' && <ConfigureStep />}
      {step === 'review'    && <ReviewStep />}

      {/* Document type modal */}
      <Modal visible={docMenuOpen} transparent animationType="fade" onRequestClose={() => setDocMenuOpen(false)}>
        <Pressable style={styles.docMenuBackdrop} onPress={() => setDocMenuOpen(false)}>
          <Pressable style={styles.docMenuCard} onPress={() => { /* swallow */ }}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.docMenuRow}>
                <Check size={wp('4.5%')} color="#1F2937" />
                <Text style={styles.docMenuTextActive}>Document type</Text>
              </View>
              {DOC_TYPES.map(t => (
                <TouchableOpacity
                  key={t}
                  style={styles.docMenuRow}
                  activeOpacity={0.7}
                  onPress={() => { setDocType(t); setDocMenuOpen(false); }}
                >
                  <View style={{ width: wp('4.5%') }} />
                  <Text style={[styles.docMenuText, docType === t && styles.docMenuTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Edit message modal */}
      <Modal visible={editModalOpen} transparent animationType="fade" onRequestClose={() => setEditModalOpen(false)}>
        <Pressable style={styles.editBackdrop} onPress={() => setEditModalOpen(false)}>
          <Pressable style={styles.editCard} onPress={() => { /* swallow */ }}>
            <View style={styles.editHeaderRow}>
              <Text style={styles.editTitle}>EDIT MESSAGE</Text>
              <TouchableOpacity onPress={() => setEditModalOpen(false)} style={styles.editClose}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.editFieldRow}>
              <Text style={styles.editLabel}>Subject:</Text>
              <TextInput
                style={styles.editSubjectInput}
                value={subject}
                onChangeText={setSubject}
              />
            </View>

            <View style={styles.editDivider} />

            <Text style={[styles.editLabel, { marginTop: hp('1%') }]}>Body:</Text>
            <View style={styles.toolbar}>
              <ToolbarBtn icon={Bold} />
              <ToolbarBtn icon={Italic} />
              <ToolbarBtn icon={Underline} />
              <ToolbarBtn icon={Strikethrough} />
              <View style={styles.toolbarColor}>
                <Text style={styles.toolbarColorA}>A</Text>
                <ChevronDown size={wp('3%')} color="#6B7280" />
              </View>
              <View style={styles.toolbarMenu}>
                <AlignLeft size={wp('4%')} color="#6B7280" />
                <ChevronDown size={wp('3%')} color="#6B7280" />
              </View>
              <ToolbarBtn icon={Link} />
            </View>

            <TextInput
              style={styles.editBodyInput}
              value={body}
              onChangeText={setBody}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={styles.editSaveBtn}
              activeOpacity={0.85}
              onPress={() => setEditModalOpen(false)}
            >
              <Text style={styles.editSaveText}>SAVE</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Date/time modal */}
      <Modal visible={dateModalOpen} transparent animationType="fade" onRequestClose={() => setDateModalOpen(false)}>
        <Pressable style={styles.dateBackdrop} onPress={() => setDateModalOpen(false)}>
          <Pressable style={styles.dateCard} onPress={() => { /* swallow */ }}>
            <Text style={styles.dateTitle}>Schedule send</Text>
            <Text style={styles.dateLabel}>Date</Text>
            <TextInput
              style={styles.dateInput}
              value={draftDate}
              onChangeText={setDraftDate}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#9CA3AF"
              keyboardType="numbers-and-punctuation"
            />
            <Text style={styles.dateLabel}>Time</Text>
            <TextInput
              style={styles.dateInput}
              value={draftTime}
              onChangeText={setDraftTime}
              placeholder="HH:MM"
              placeholderTextColor="#9CA3AF"
              keyboardType="numbers-and-punctuation"
            />
            <View style={styles.dateBtnRow}>
              <TouchableOpacity
                style={styles.dateCancelBtn}
                onPress={() => setDateModalOpen(false)}
              >
                <Text style={styles.dateCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dateSetBtn}
                onPress={() => {
                  const value = `${draftDate || '—'} ${draftTime || '—'}`.trim();
                  setSendOn(value);
                  setDateModalOpen(false);
                }}
              >
                <Text style={styles.dateSetText}>Set</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );

  /* ─────────────────────────────────────────────────────────────────────────
     STEP 1 — Learner selection
     ───────────────────────────────────────────────────────────────────────── */
  function SelectStep() {
    return (
      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('14%') }}>

          {/* Search row */}
          <View style={styles.searchRow}>
            <View style={styles.searchPill}>
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Learner Name"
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

          {/* Filters */}
          {filtersOpen && (
            <View style={styles.filterGrid}>
              <FilterDropdown label="Year"       value={year}        options={yearOptions}                  onChange={setYear} />
              <FilterDropdown label="Form"       value={form}        options={formOptions}                  onChange={setForm} />
              <FilterDropdown label="Class"      value={classFilter} options={classOptions}                 onChange={setClassFilter} />
              <FilterDropdown label="Gender"     value={gender}      options={['Male', 'Female']}           onChange={setGender} />
              <FilterDropdown label="MIS Groups" value={null}        options={['SEN', 'EAL', 'Pupil Premium']} onChange={() => {}} />
              <FilterDropdown label="Groups"     value={null}        options={['Football', 'Debate', 'Music']} onChange={() => {}} />
              <FilterDropdown label="House"      value={null}        options={['Red', 'Blue', 'Green', 'Yellow']} onChange={() => {}} />
              <Checkbox
                label="Selected"
                checked={showSelectedOnly}
                onToggle={() => setShowSelectedOnly(v => !v)}
              />
            </View>
          )}

          {/* Grid card */}
          <View style={styles.gridCard}>
            <View style={styles.gridHeader}>
              <Checkbox
                label="Select All"
                checked={allSelected}
                onToggle={toggleSelectAll}
              />
              <Text style={styles.studentsCountLabel}>
                Students selected: <Text style={{ fontWeight: '700', color: '#1F2937' }}>{selectedCount}</Text>
              </Text>
            </View>

            {filtered.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyText}>No learners match your search.</Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {filtered.map(s => {
                  const key = `${s.classId}-${s.id}`;
                  const photo = photoFor(s.id);
                  const isSelected = selectedIds.has(key);
                  return (
                    <TouchableOpacity
                      key={key}
                      style={styles.tile}
                      activeOpacity={0.8}
                      onPress={() => toggleStudent(key)}
                    >
                      <View style={[styles.tilePhotoWrap, isSelected && styles.tilePhotoSelected]}>
                        {photo
                          ? <Image source={{ uri: photo }} style={styles.tilePhoto} />
                          : (
                            <View style={styles.tileFallback}>
                              <GraduationCap size={wp('8%')} color="#FFFFFF" />
                            </View>
                          )}
                        {isSelected && (
                          <View style={styles.tileCheck}>
                            <Check size={wp('3.5%')} color="#FFFFFF" />
                          </View>
                        )}
                      </View>
                      <Text style={styles.tileName} numberOfLines={2}>{s.name.toUpperCase()}</Text>
                      <Text style={styles.tileMeta}>({formatYearClass(s.classId)})</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>

        {/* NEXT STEP floating button */}
        <View style={styles.nextStepWrap} pointerEvents="box-none">
          <TouchableOpacity
            style={[styles.nextStepBtn, selectedCount === 0 && styles.nextStepBtnDisabled]}
            activeOpacity={0.85}
            onPress={goNextFromSelect}
          >
            <Text style={styles.nextStepText}>NEXT STEP</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  /* ─────────────────────────────────────────────────────────────────────────
     STEP 2 — Configure
     ───────────────────────────────────────────────────────────────────────── */
  function ConfigureStep() {
    const total = selectedLearners.length;
    const oneDoc      = selectedLearners.filter(s => statusFor(s.id).label === 'Plan Doc'              || statusFor(s.id).label === 'Autumn Report 17/18' || statusFor(s.id).label === 'Invitation' || statusFor(s.id).label === 'Review Invitation').length;
    const multiDoc    = selectedLearners.filter(s => statusFor(s.id).label === 'Multiple documents found').length;
    const noDoc       = selectedLearners.filter(s => statusFor(s.id).label === 'No matches found').length;

    return (
      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('14%') }}>

          {/* Document type pill */}
          <TouchableOpacity
            style={styles.cfgPill}
            activeOpacity={0.85}
            onPress={() => setDocMenuOpen(true)}
          >
            <Text style={[styles.cfgPillText, !docType && styles.cfgPillPlaceholder]}>
              {docType ?? 'Document type'}
            </Text>
            <ChevronDown size={wp('5%')} color="#6B7280" />
          </TouchableOpacity>

          {/* Summary */}
          <View style={[styles.cfgPill, { marginTop: hp('1.5%') }]}>
            <TextInput
              style={styles.cfgPillInput}
              value={summary}
              onChangeText={setSummary}
              placeholder="Summary..."
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Checkboxes */}
          <View style={styles.cfgCheckCol}>
            <Checkbox label="Parents"  checked={includeParents}  onToggle={() => setIncludeParents(v => !v)} />
            <Checkbox label="Learners" checked={includeLearners} onToggle={() => setIncludeLearners(v => !v)} />
          </View>

          {/* Count summary */}
          <View style={styles.cfgCountSection}>
            <Text style={styles.cfgCountTitle}>Learners ({total})</Text>
            <Text style={styles.cfgCountLine}>
              <Text style={{ color: '#10B981', fontWeight: '700' }}>{oneDoc} </Text>
              <Text>(one document)  </Text>
              <Text style={{ color: '#F59E0B', fontWeight: '700' }}>{multiDoc} </Text>
              <Text>(more then one document)  </Text>
              <Text style={{ color: '#DC2626', fontWeight: '700' }}>{noDoc} </Text>
              <Text style={{ color: '#DC2626' }}>(no matching document)</Text>
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Learner rows */}
          {selectedLearners.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No learners selected. Go back and pick some.</Text>
            </View>
          ) : (
            selectedLearners.map(s => {
              const photo = photoFor(s.id);
              const status = statusFor(s.id);
              const sub = status.sub.replace('{name}', firstWord(s.name));
              return (
                <View key={`${s.classId}-${s.id}`} style={styles.learnerRow}>
                  {photo
                    ? <Image source={{ uri: photo }} style={styles.learnerAvatar} />
                    : <View style={[styles.learnerAvatar, styles.learnerAvatarFallback]}>
                        <GraduationCap size={wp('5%')} color="#FFFFFF" />
                      </View>}
                  <View style={styles.learnerInfo}>
                    <View style={styles.learnerNameRow}>
                      <Text style={styles.learnerName}>{s.name}</Text>
                      <Text style={[styles.learnerStatus, { color: status.color }]}>
                        {' '}{status.label}
                      </Text>
                    </View>
                    {!!sub && (
                      <Text style={[styles.learnerSub, { color: status.sub_color }]}>{sub}</Text>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Bottom actions */}
        <View style={styles.cfgActionBar}>
          <TouchableOpacity
            style={styles.cfgEditBtn}
            activeOpacity={0.85}
            onPress={() => setEditModalOpen(true)}
          >
            <Text style={styles.cfgEditText}>EDIT MESSAGE</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cfgSendBtn}
            activeOpacity={0.85}
            onPress={goNextFromConfigure}
          >
            <Text style={styles.cfgSendText}>SEND</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  /* ─────────────────────────────────────────────────────────────────────────
     STEP 3 — Review & Send
     ───────────────────────────────────────────────────────────────────────── */
  function ReviewStep() {
    const sample = selectedLearners[0];
    const resolvedSubject = subject
      .replace('{{report.summary}}', summary || 'Autumn Report')
      .replace('{{learner.forename}}', sample ? firstWord(sample.name) : 'Learner');
    const resolvedBody = body
      .replace('{{parent.title}}', 'Mr')
      .replace('{{parent.forename}}', 'David')
      .replace('{{parent.surname}}', sample ? lastWord(sample.name) : '')
      .replace('{{document.filenamepdf}}', sample ? `"3c18d16c_${sample.name.replace(/\s+/g, '_')}.pdf"` : '"document.pdf"')
      .replace('{{learner.forename}}', sample ? firstWord(sample.name) : 'Learner')
      .replace(/\{\{learner\.surname\}\}/g, sample ? lastWord(sample.name) : '')
      .replace('{{document.summary}}', summary || docType || 'Autumn Report 17/18');

    return (
      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('14%'), paddingHorizontal: wp('4%') }}>
          <Text style={styles.reviewLabel}><Text style={{ fontWeight: '700' }}>Subject:</Text> {resolvedSubject}</Text>

          <Text style={[styles.reviewLabel, { marginTop: hp('1.5%') }]}><Text style={{ fontWeight: '700' }}>Body:</Text></Text>
          <Text style={styles.reviewBody}>{resolvedBody}</Text>
          <Text style={[styles.reviewBody, { marginTop: hp('1%') }]}>Regards Anita Abell{'\n'}Head of year 11</Text>

          {/* Date/time picker */}
          <TouchableOpacity
            style={styles.dateField}
            activeOpacity={0.85}
            onPress={() => setDateModalOpen(true)}
          >
            <Text style={[styles.dateFieldText, !sendOn && { color: '#9CA3AF' }]}>
              {sendOn ? `Send on: ${sendOn}` : 'Send on: Date/Time'}
            </Text>
            <Calendar size={wp('5%')} color="#6B7280" />
          </TouchableOpacity>

          <Text style={[styles.reviewLabel, { marginTop: hp('2%') }]}>
            Selected learners: ({selectedLearners.length})
          </Text>

          {selectedLearners.map(s => {
            const photo = photoFor(s.id);
            return (
              <View key={`${s.classId}-${s.id}`} style={styles.recipientRow}>
                {photo
                  ? <Image source={{ uri: photo }} style={styles.recipientAvatar} />
                  : <View style={[styles.recipientAvatar, styles.learnerAvatarFallback]}>
                      <GraduationCap size={wp('5%')} color="#FFFFFF" />
                    </View>}
                <View style={{ flex: 1 }}>
                  <Text style={styles.recipientName}>{s.name}</Text>
                  <Text style={styles.recipientWarn}>Can't send to any recipients</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Bottom actions */}
        <View style={styles.reviewActionBar}>
          <TouchableOpacity
            style={styles.reviewCancelBtn}
            activeOpacity={0.85}
            onPress={() => setStep('configure')}
          >
            <Text style={styles.reviewCancelText}>CANCEL</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reviewSendBtn}
            activeOpacity={0.85}
            onPress={handleSend}
          >
            <Text style={styles.reviewSendText}>SEND</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

/* ── Reusable bits ── */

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
        {open ? <ChevronUp size={wp('4%')} color="#9CA3AF" /> : <ChevronDown size={wp('4%')} color="#9CA3AF" />}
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

function ToolbarBtn({ icon: Icon }: { icon: any }) {
  return (
    <View style={styles.toolbarBtn}>
      <Icon size={wp('4%')} color="#6B7280" />
    </View>
  );
}

/* ── helpers ── */
function uniq(arr: string[]): string[] { return Array.from(new Set(arr)); }
function yearOf(classId: string): string {
  const match = classId.match(/^(.+?)\s*[A-Z]?$/i);
  return match ? match[1].trim() : classId;
}
function formOf(classId: string): string {
  const match = classId.match(/(\d+\w*)$/);
  return match ? match[1] : classId;
}
function formatYearClass(classId: string): string {
  const year = classId.match(/\d+/)?.[0];
  const code = formOf(classId);
  return year ? `Year ${year} ${code}` : classId;
}
function firstWord(s: string): string { return s.split(' ')[0]; }
function lastWord(s: string): string  { const parts = s.split(' '); return parts[parts.length - 1]; }

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3.5%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  iconCircle: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  /* Step 1 */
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
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB',
    justifyContent: 'center', alignItems: 'center',
  },

  filterGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'),
    gap: wp('3%') as any,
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

  gridCard: {
    backgroundColor: '#FFFFFF', marginHorizontal: wp('4%'),
    marginTop: hp('2.5%'), borderRadius: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('2%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  gridHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('2%'), paddingBottom: hp('1.5%'),
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6', marginBottom: hp('1.5%'),
  },
  studentsCountLabel: { fontSize: wp('3.5%'), color: '#6B7280' },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: { width: '33.333%', alignItems: 'center', paddingHorizontal: wp('1%'), marginBottom: hp('2.5%') },
  tilePhotoWrap: {
    width: wp('18%'), height: wp('18%'), borderRadius: wp('9%'),
    position: 'relative',
    borderWidth: 3, borderColor: 'transparent',
  },
  tilePhotoSelected: { borderColor: '#38BDF8' },
  tilePhoto: { width: '100%', height: '100%', borderRadius: wp('9%'), backgroundColor: '#E5E7EB' },
  tileFallback: {
    width: '100%', height: '100%', borderRadius: wp('9%'),
    backgroundColor: '#7DD3FC', justifyContent: 'center', alignItems: 'center',
  },
  tileCheck: {
    position: 'absolute', top: -hp('0.4%'), right: -wp('1%'),
    width: wp('6%'), height: wp('6%'), borderRadius: wp('3%'),
    backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#FFFFFF',
  },
  tileName: {
    fontSize: wp('3.2%'), color: '#9CA3AF', fontWeight: '700',
    textAlign: 'center', marginTop: hp('1%'), letterSpacing: 0.3,
  },
  tileMeta: { fontSize: wp('3%'), color: '#9CA3AF', textAlign: 'center', marginTop: hp('0.3%') },

  emptyWrap: { alignItems: 'center', paddingVertical: hp('6%') },
  emptyText: { fontSize: wp('3.8%'), color: '#9CA3AF' },

  nextStepWrap: {
    position: 'absolute', left: 0, right: 0, bottom: hp('2%'),
    alignItems: 'center',
  },
  nextStepBtn: {
    backgroundColor: '#A5B4FC',
    paddingHorizontal: wp('15%'),
    paddingVertical: hp('1.5%'),
    borderRadius: wp('8%'),
    shadowColor: '#1F2937',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 3,
  },
  nextStepBtnDisabled: { opacity: 0.6 },
  nextStepText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },

  /* Checkbox */
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  checkBox: {
    width: wp('5%'), height: wp('5%'), borderRadius: wp('1%'),
    borderWidth: 1.5, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
  checkLabel: { fontSize: wp('3.8%'), color: '#374151' },

  /* Step 2 */
  cfgPill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.4%'),
    marginHorizontal: wp('4%'), marginTop: hp('2%'),
  },
  cfgPillText: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '500' },
  cfgPillPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  cfgPillInput: { flex: 1, fontSize: wp('4%'), color: '#1F2937', padding: 0 },

  cfgCheckCol: {
    paddingHorizontal: wp('6%'), paddingTop: hp('2%'), gap: hp('1.2%'),
  },
  cfgCountSection: {
    paddingHorizontal: wp('6%'), paddingTop: hp('1.5%'), gap: hp('0.5%'),
  },
  cfgCountTitle: { fontSize: wp('4%'), color: '#2563EB', fontWeight: '600' },
  cfgCountLine: { fontSize: wp('3.4%'), color: '#374151' },

  divider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: hp('1.5%'), marginHorizontal: wp('4%') },

  learnerRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: wp('3%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
  },
  learnerAvatar: { width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'), backgroundColor: '#E5E7EB' },
  learnerAvatarFallback: { backgroundColor: '#7DD3FC', justifyContent: 'center', alignItems: 'center' },
  learnerInfo: { flex: 1 },
  learnerNameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  learnerName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  learnerStatus: { fontSize: wp('3.6%'), fontWeight: '700' },
  learnerSub: { fontSize: wp('3.5%'), marginTop: hp('0.3%') },

  cfgActionBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    flexDirection: 'row', backgroundColor: '#FFFFFF',
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    gap: wp('3%'),
  },
  cfgEditBtn: {
    flex: 1, paddingVertical: hp('1.5%'), borderRadius: wp('2%'),
    borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cfgEditText: { fontSize: wp('3.6%'), color: '#1F2937', fontWeight: '700' },
  cfgSendBtn: {
    flex: 1, paddingVertical: hp('1.5%'), borderRadius: wp('2%'),
    borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cfgSendText: { fontSize: wp('3.6%'), color: '#1F2937', fontWeight: '700' },

  /* Document type modal */
  docMenuBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('10%'),
  },
  docMenuCard: {
    width: '100%', maxHeight: hp('70%'),
    backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    paddingVertical: hp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 12, elevation: 6,
  },
  docMenuRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
  },
  docMenuText: { fontSize: wp('4%'), color: '#374151', flex: 1 },
  docMenuTextActive: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700', flex: 1 },

  /* Edit modal */
  editBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  editCard: {
    width: '100%', backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'), padding: wp('5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 12, elevation: 8,
  },
  editHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editTitle: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700' },
  editClose: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center', alignItems: 'center',
  },
  editFieldRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginTop: hp('2%') },
  editLabel: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  editSubjectInput: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: wp('5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1%'),
    fontSize: wp('3.6%'), color: '#1F2937',
  },
  editDivider: { height: 1, backgroundColor: '#E5E7EB', marginTop: hp('2%') },
  toolbar: {
    flexDirection: 'row', flexWrap: 'wrap', gap: wp('1.5%'),
    backgroundColor: '#F9FAFB', padding: wp('1%'),
    borderRadius: wp('2%'), marginTop: hp('1%'),
  },
  toolbarBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('1.5%'),
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB',
    justifyContent: 'center', alignItems: 'center',
  },
  toolbarColor: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1%'),
    backgroundColor: '#FEF3C7', borderRadius: wp('1.5%'),
    paddingHorizontal: wp('1.5%'),
    height: wp('9%'),
  },
  toolbarColorA: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  toolbarMenu: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1%'),
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('1.5%'), borderRadius: wp('1.5%'),
    height: wp('9%'),
  },
  editBodyInput: {
    marginTop: hp('1.5%'),
    minHeight: hp('15%'),
    fontSize: wp('3.6%'), color: '#1F2937',
    padding: 0,
  },
  editSaveBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: wp('10%'),
    paddingVertical: hp('1.3%'),
    borderRadius: wp('1.5%'),
    alignSelf: 'center',
    marginTop: hp('2%'),
  },
  editSaveText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },

  /* Review (step 3) */
  reviewLabel: { fontSize: wp('4%'), color: '#1F2937', marginTop: hp('1.5%') },
  reviewBody: { fontSize: wp('3.8%'), color: '#374151', lineHeight: wp('6%'), marginTop: hp('0.5%') },

  dateField: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.4%'),
    marginTop: hp('2%'),
  },
  dateFieldText: { fontSize: wp('4%'), color: '#1F2937' },

  recipientRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingVertical: hp('1%'),
  },
  recipientAvatar: { width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'), backgroundColor: '#E5E7EB' },
  recipientName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  recipientWarn: { fontSize: wp('3.5%'), color: '#DC2626', marginTop: hp('0.2%') },

  reviewActionBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    gap: wp('3%'),
  },
  reviewCancelBtn: {
    flex: 1, backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingVertical: hp('1.5%'), borderRadius: wp('1.5%'),
    alignItems: 'center',
  },
  reviewCancelText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '700' },
  reviewSendBtn: {
    flex: 1, backgroundColor: '#10B981',
    paddingVertical: hp('1.5%'), borderRadius: wp('1.5%'),
    alignItems: 'center',
  },
  reviewSendText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },

  /* Date modal */
  dateBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('8%'),
  },
  dateCard: {
    width: '100%', backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'), padding: wp('5%'),
    gap: hp('0.8%'),
  },
  dateTitle: { fontSize: wp('4.5%'), color: '#1F2937', fontWeight: '700', marginBottom: hp('1%') },
  dateLabel: { fontSize: wp('3.5%'), color: '#374151', fontWeight: '600' },
  dateInput: {
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    fontSize: wp('4%'), color: '#1F2937',
    backgroundColor: '#FAFAFA',
  },
  dateBtnRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('1.5%') },
  dateCancelBtn: {
    flex: 1, backgroundColor: '#F3F4F6',
    paddingVertical: hp('1.3%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  dateCancelText: { fontSize: wp('3.8%'), color: '#374151', fontWeight: '600' },
  dateSetBtn: {
    flex: 1, backgroundColor: '#10B981',
    paddingVertical: hp('1.3%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  dateSetText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },
});
