import { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, ChevronDown, ChevronUp, Check, X, Send,
} from 'lucide-react-native';
import { addSentMessage } from '../../data/notificationsStore';

type RecipientType = 'Admin' | 'Parents' | 'Teachers';
type Recipient = { id: string; name: string; subtitle: string; email: string; avatar: string };

const RECIPIENT_TYPES: RecipientType[] = ['Admin', 'Parents', 'Teachers'];

const TEACHER_DEPARTMENTS = [
  'Mathematics', 'English', 'Science', 'Social Studies', 'ICT', 'Creative Arts',
];

const ADMIN_POSITIONS = [
  'Headteacher', 'Deputy Head', 'Bursar', 'Discipline Master', 'ICT Coordinator', 'Registrar',
];

const PARENT_CLASSES = [
  'Primary 4A', 'Primary 5A', 'JHS 1', 'JHS 2', 'Form 3A',
];

const pravatar = (seed: number) => `https://i.pravatar.cc/300?img=${(Math.abs(seed) % 70) + 1}`;
const emailFor = (name: string, domain = 'school.edu.gh') =>
  `${name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.+|\.+$/g, '')}@${domain}`;

const TEACHERS_BY_DEPT: Record<string, Recipient[]> = {
  'Mathematics': [
    { id: 't1', name: 'Mr. Kofi Adjei',  subtitle: 'Mathematics · 8 yrs', email: emailFor('kofi.adjei'),  avatar: pravatar(11) },
    { id: 't2', name: 'Mrs. Ama Owusu',  subtitle: 'Mathematics · 5 yrs', email: emailFor('ama.owusu'),  avatar: pravatar(12) },
  ],
  'English': [
    { id: 't3', name: 'Mrs. Esi Mensah', subtitle: 'English · 10 yrs',    email: emailFor('esi.mensah'),    avatar: pravatar(13) },
    { id: 't4', name: 'Mr. Yaw Boateng', subtitle: 'English · 6 yrs',     email: emailFor('yaw.boateng'),   avatar: pravatar(14) },
  ],
  'Science': [
    { id: 't5', name: 'Mr. Kweku Asante', subtitle: 'Science · 7 yrs',    email: emailFor('kweku.asante'),  avatar: pravatar(15) },
    { id: 't6', name: 'Mrs. Adwoa Nkrumah', subtitle: 'Science · 4 yrs',  email: emailFor('adwoa.nkrumah'), avatar: pravatar(16) },
  ],
  'Social Studies': [
    { id: 't7', name: 'Mr. Fiifi Darko',  subtitle: 'Social Studies · 9 yrs', email: emailFor('fiifi.darko'), avatar: pravatar(17) },
  ],
  'ICT': [
    { id: 't8', name: 'Mrs. Efua Tetteh', subtitle: 'ICT · 6 yrs',           email: emailFor('efua.tetteh'),  avatar: pravatar(18) },
    { id: 't9', name: 'Mr. Kwame Mensah', subtitle: 'ICT · 3 yrs',           email: emailFor('kwame.mensah'), avatar: pravatar(19) },
  ],
  'Creative Arts': [
    { id: 't10', name: 'Mrs. Abena Amoah', subtitle: 'Creative Arts · 5 yrs', email: emailFor('abena.amoah'), avatar: pravatar(20) },
  ],
};

const ADMINS_BY_POSITION: Record<string, Recipient[]> = {
  'Headteacher':       [{ id: 'a1', name: 'Mr. Akwasi Frimpong', subtitle: 'Headteacher',       email: emailFor('headteacher'),     avatar: pravatar(21) }],
  'Deputy Head':       [{ id: 'a2', name: 'Mrs. Akua Anane',     subtitle: 'Deputy Head',       email: emailFor('deputy.head'),     avatar: pravatar(22) }],
  'Bursar':            [{ id: 'a3', name: 'Mr. Kojo Osei',       subtitle: 'Bursar / Accounts', email: emailFor('bursar'),          avatar: pravatar(23) }],
  'Discipline Master': [{ id: 'a4', name: 'Mr. Nana Yeboah',     subtitle: 'Discipline Master', email: emailFor('discipline'),     avatar: pravatar(24) }],
  'ICT Coordinator':   [{ id: 'a5', name: 'Mrs. Akosua Asante',  subtitle: 'ICT Coordinator',   email: emailFor('ict.coord'),       avatar: pravatar(25) }],
  'Registrar':         [{ id: 'a6', name: 'Mr. Yaw Sarpong',     subtitle: 'Registrar',         email: emailFor('registrar'),       avatar: pravatar(26) }],
};

const PARENTS_BY_CLASS: Record<string, Recipient[]> = {
  'Primary 4A': [
    { id: 'p1', name: 'Mr. Kofi Asante',    subtitle: 'Parent · Primary 4A', email: emailFor('kofi.asante', 'mail.com'),    avatar: pravatar(31) },
    { id: 'p2', name: 'Mrs. Ama Owusu',     subtitle: 'Parent · Primary 4A', email: emailFor('ama.owusu', 'mail.com'),      avatar: pravatar(32) },
    { id: 'p3', name: 'Mr. Yaw Boateng',    subtitle: 'Parent · Primary 4A', email: emailFor('yaw.boateng', 'mail.com'),    avatar: pravatar(33) },
  ],
  'Primary 5A': [
    { id: 'p4', name: 'Mrs. Adwoa Agyemang', subtitle: 'Parent · Primary 5A', email: emailFor('adwoa.agyemang', 'mail.com'), avatar: pravatar(34) },
    { id: 'p5', name: 'Mr. Kweku Darko',     subtitle: 'Parent · Primary 5A', email: emailFor('kweku.darko', 'mail.com'),    avatar: pravatar(35) },
  ],
  'JHS 1': [
    { id: 'p6', name: 'Mrs. Efua Tetteh',    subtitle: 'Parent · JHS 1', email: emailFor('efua.tetteh', 'mail.com'),    avatar: pravatar(36) },
    { id: 'p7', name: 'Mr. Fiifi Adjei',     subtitle: 'Parent · JHS 1', email: emailFor('fiifi.adjei', 'mail.com'),    avatar: pravatar(37) },
  ],
  'JHS 2': [
    { id: 'p8', name: 'Mrs. Akua Nkrumah',   subtitle: 'Parent · JHS 2', email: emailFor('akua.nkrumah', 'mail.com'),   avatar: pravatar(38) },
    { id: 'p9', name: 'Mr. Kwame Mensah',    subtitle: 'Parent · JHS 2', email: emailFor('kwame.mensah', 'mail.com'),   avatar: pravatar(39) },
  ],
  'Form 3A': [
    { id: 'p10', name: 'Mrs. Abena Amoah',   subtitle: 'Parent · Form 3A', email: emailFor('abena.amoah', 'mail.com'), avatar: pravatar(40) },
    { id: 'p11', name: 'Mr. Kwesi Owusu',    subtitle: 'Parent · Form 3A', email: emailFor('kwesi.owusu', 'mail.com'), avatar: pravatar(41) },
  ],
};

export default function ComposeMessageScreen() {
  const [recipientType, setRecipientType] = useState<RecipientType>('Teachers');
  const [subFilter, setSubFilter]         = useState<string>('Mathematics');
  const [selectedIds, setSelectedIds]     = useState<Set<string>>(new Set());
  const [subject, setSubject]             = useState('');
  const [message, setMessage]             = useState('');
  const [typeOpen, setTypeOpen]           = useState(false);
  const [subOpen,  setSubOpen]            = useState(false);

  // When type changes, reset sub-filter to first option of that category
  const subOptions = useMemo(() => {
    if (recipientType === 'Teachers') return TEACHER_DEPARTMENTS;
    if (recipientType === 'Admin')    return ADMIN_POSITIONS;
    return PARENT_CLASSES;
  }, [recipientType]);

  const subLabel = recipientType === 'Teachers' ? 'Department'
                 : recipientType === 'Admin'    ? 'Position'
                 : 'Class';

  const recipients: Recipient[] = useMemo(() => {
    if (recipientType === 'Teachers') return TEACHERS_BY_DEPT[subFilter] ?? [];
    if (recipientType === 'Admin')    return ADMINS_BY_POSITION[subFilter] ?? [];
    return PARENTS_BY_CLASS[subFilter] ?? [];
  }, [recipientType, subFilter]);

  // All-selected emails across the full data, so changing filter doesn't drop them
  const allRecipientsById = useMemo(() => {
    const map = new Map<string, Recipient>();
    [...Object.values(TEACHERS_BY_DEPT), ...Object.values(ADMINS_BY_POSITION), ...Object.values(PARENTS_BY_CLASS)]
      .flat()
      .forEach(r => map.set(r.id, r));
    return map;
  }, []);

  const selectedRecipients = useMemo(
    () => Array.from(selectedIds).map(id => allRecipientsById.get(id)).filter(Boolean) as Recipient[],
    [selectedIds, allRecipientsById],
  );

  const changeType = (t: RecipientType) => {
    setRecipientType(t);
    const opts = t === 'Teachers' ? TEACHER_DEPARTMENTS : t === 'Admin' ? ADMIN_POSITIONS : PARENT_CLASSES;
    setSubFilter(opts[0]);
    setTypeOpen(false);
    setSubOpen(false);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const removeSelected = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const allSelected = recipients.length > 0 && recipients.every(r => selectedIds.has(r.id));
  const toggleSelectAll = () => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (allSelected) recipients.forEach(r => next.delete(r.id));
      else             recipients.forEach(r => next.add(r.id));
      return next;
    });
  };

  const handleCancel = () => router.canGoBack() ? router.back() : router.push('/(teacher)/notifications' as any);

  const handleSubmit = () => {
    if (selectedRecipients.length === 0) {
      Alert.alert('No Recipients', 'Please select at least one recipient.');
      return;
    }
    if (!subject.trim()) {
      Alert.alert('Missing Subject', 'Please enter a subject.');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Missing Message', 'Please write a message before sending.');
      return;
    }
    addSentMessage({
      recipientType: recipientType === 'Admin' ? 'admin' : recipientType === 'Teachers' ? 'teacher' : 'parent',
      recipients: selectedRecipients.map(r => ({ name: r.name, email: r.email })),
      subject: subject.trim(),
      message: message.trim(),
    });
    Alert.alert(
      'Message Sent',
      `Your message was sent to ${selectedRecipients.length} recipient${selectedRecipients.length > 1 ? 's' : ''}.`,
      [{ text: 'OK', onPress: handleCancel }],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >

        {/* Coral header */}
        <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.iconCircle}
              activeOpacity={0.8}
              onPress={handleCancel}
            >
              <ArrowLeft size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>New Message</Text>

            <View style={{ width: wp('11%') }} />
          </View>
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: hp('3%') }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Recipient type dropdown */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Recipient Type</Text>
            <FormDropdown
              placeholder="Select type"
              value={recipientType}
              options={RECIPIENT_TYPES as unknown as string[]}
              open={typeOpen}
              onToggle={() => { setTypeOpen(o => !o); setSubOpen(false); }}
              onSelect={v => changeType(v as RecipientType)}
            />
          </View>

          {/* Sub-filter dropdown */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>{subLabel}</Text>
            <FormDropdown
              placeholder={`Select ${subLabel.toLowerCase()}`}
              value={subFilter}
              options={subOptions}
              open={subOpen}
              onToggle={() => { setSubOpen(o => !o); setTypeOpen(false); }}
              onSelect={v => { setSubFilter(v); setSubOpen(false); }}
            />
          </View>

          {/* Select All + count */}
          <View style={styles.selectAllRow}>
            <TouchableOpacity
              style={styles.selectAllLeft}
              activeOpacity={0.7}
              onPress={toggleSelectAll}
            >
              <View style={[styles.checkBox, allSelected && styles.checkBoxActive]}>
                {allSelected && <Check size={wp('3.5%')} color="#FFFFFF" />}
              </View>
              <Text style={styles.selectAllText}>Select All</Text>
            </TouchableOpacity>
            <Text style={styles.selectedCount}>
              Selected: <Text style={styles.selectedCountBold}>{selectedIds.size}</Text>
            </Text>
          </View>

          {/* Recipient grid */}
          <View style={styles.gridWrap}>
            {recipients.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No recipients in this {subLabel.toLowerCase()}.</Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {recipients.map(r => {
                  const selected = selectedIds.has(r.id);
                  return (
                    <TouchableOpacity
                      key={r.id}
                      style={styles.gridCell}
                      activeOpacity={0.85}
                      onPress={() => toggleSelect(r.id)}
                    >
                      <View style={[styles.avatarWrap, selected && styles.avatarWrapSelected]}>
                        <Image source={{ uri: r.avatar }} style={styles.avatarImg} />
                        {selected && (
                          <View style={styles.selectedTick}>
                            <Check size={wp('3.5%')} color="#FFFFFF" />
                          </View>
                        )}
                      </View>
                      <Text style={styles.recipientName} numberOfLines={2}>{r.name}</Text>
                      <Text style={styles.recipientSub} numberOfLines={1}>{r.subtitle}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* To: email chips */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>To</Text>
            <View style={styles.emailField}>
              {selectedRecipients.length === 0 ? (
                <Text style={styles.emailPlaceholder}>Select recipients above…</Text>
              ) : (
                <View style={styles.chipsRow}>
                  {selectedRecipients.map(r => (
                    <View key={r.id} style={styles.emailChip}>
                      <Text style={styles.emailChipText} numberOfLines={1}>{r.email}</Text>
                      <TouchableOpacity onPress={() => removeSelected(r.id)} hitSlop={8}>
                        <X size={wp('3.5%')} color="#6B7280" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Subject */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Subject</Text>
            <TextInput
              style={styles.input}
              value={subject}
              onChangeText={setSubject}
              placeholder="Enter a subject"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Message */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Message</Text>
            <TextInput
              style={[styles.input, styles.messageInput]}
              value={message}
              onChangeText={setMessage}
              placeholder="Type your message…"
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Cancel + Submit */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.cancelBtn} activeOpacity={0.85} onPress={handleCancel}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitBtn} activeOpacity={0.85} onPress={handleSubmit}>
              <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.submitBtnInner}>
                <Send size={wp('4%')} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Submit</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
      <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.8} onPress={onToggle}>
        <Text style={[styles.dropdownText, !value && styles.dropdownPlaceholder]}>
          {value || placeholder}
        </Text>
        {open
          ? <ChevronUp   size={wp('4.5%')} color="#6B7280" />
          : <ChevronDown size={wp('4.5%')} color="#6B7280" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          <ScrollView style={{ maxHeight: hp('30%') }} nestedScrollEnabled>
            {options.map(opt => {
              const selected = opt === value;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.dropdownItem, selected && styles.dropdownItemActive]}
                  onPress={() => onSelect(opt)}
                >
                  <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextActive]}>
                    {opt}
                  </Text>
                  {selected && <Check size={wp('4%')} color="#EF4444" />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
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

  /* Fields */
  fieldWrap: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  fieldLabel: { fontSize: wp('3.5%'), color: '#374151', fontWeight: '700', marginBottom: hp('0.7%') },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },
  messageInput: { height: hp('15%'), paddingTop: hp('1.3%') },

  /* Dropdown */
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.4%'),
  },
  dropdownText: { fontSize: wp('3.9%'), color: '#1F2937', fontWeight: '600' },
  dropdownPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.5%'), paddingVertical: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
  },
  dropdownItemActive: { backgroundColor: '#FEE2E2' },
  dropdownItemText: { fontSize: wp('3.7%'), color: '#1F2937' },
  dropdownItemTextActive: { color: '#B91C1C', fontWeight: '700' },

  /* Select all */
  selectAllRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'), marginTop: hp('2%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  selectAllLeft: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  checkBox: {
    width: wp('5%'), height: wp('5%'), borderRadius: wp('1%'),
    borderWidth: 1.5, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxActive: { backgroundColor: '#EF4444', borderColor: '#EF4444' },
  selectAllText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '600' },
  selectedCount: { fontSize: wp('3.6%'), color: '#6B7280' },
  selectedCountBold: { fontWeight: '800', color: '#1F2937' },

  /* Grid */
  gridWrap: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%') as any },
  gridCell: {
    width: '31%', alignItems: 'center', paddingVertical: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    paddingHorizontal: wp('1.5%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  avatarWrap: {
    width: wp('18%'), height: wp('18%'), borderRadius: wp('9%'),
    overflow: 'hidden', position: 'relative',
    borderWidth: 2, borderColor: 'transparent',
    marginBottom: hp('0.8%'),
  },
  avatarWrapSelected: { borderColor: '#EF4444' },
  avatarImg: { width: '100%', height: '100%' },
  selectedTick: {
    position: 'absolute', bottom: 0, right: 0,
    width: wp('6%'), height: wp('6%'), borderRadius: wp('3%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#FFFFFF',
  },
  recipientName: { fontSize: wp('3.2%'), fontWeight: '700', color: '#374151', textAlign: 'center' },
  recipientSub: { fontSize: wp('2.8%'), color: '#9CA3AF', textAlign: 'center', marginTop: hp('0.2%') },

  /* Empty */
  emptyState: { alignItems: 'center', paddingVertical: hp('4%') },
  emptyText: { fontSize: wp('3.6%'), color: '#9CA3AF' },

  /* Email chips */
  emailField: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.3%'),
    minHeight: hp('5.5%'),
  },
  emailPlaceholder: { fontSize: wp('3.6%'), color: '#9CA3AF' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%') as any },
  emailChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: '#FEE2E2', borderRadius: wp('3%'),
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.5%'),
    maxWidth: wp('70%'),
  },
  emailChipText: { fontSize: wp('3%'), color: '#B91C1C', fontWeight: '600' },

  /* Actions */
  actionRow: {
    flexDirection: 'row', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingTop: hp('3%'),
  },
  cancelBtn: {
    flex: 1, paddingVertical: hp('1.7%'),
    borderRadius: wp('3%'),
    borderWidth: 1.5, borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: wp('4%'), color: '#6B7280', fontWeight: '700' },
  submitBtn: { flex: 2, borderRadius: wp('3%'), overflow: 'hidden' },
  submitBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.7%'),
  },
  submitBtnText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },
});
