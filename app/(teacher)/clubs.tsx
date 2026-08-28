import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Image, Modal, Pressable, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronLeft, ChevronRight, Search, Plus, GraduationCap,
  Check, ChevronDown, ChevronUp, X, Send,
} from 'lucide-react-native';
import { CLASS_LIST, getProfilesByClass } from '../../data/studentProfiles';
import { getClubs, addClub, subscribe, type Club } from '../../data/clubsStore';

type Page = 'All Clubs' | 'My Clubs';
type Step = 'list' | 'select';

const PAGES: Page[] = ['All Clubs', 'My Clubs'];

const LOCATIONS = [
  'Room 1', 'Room 2', 'Room 3', 'Room 4',
  'Science Lab', 'Computer Lab', 'Library', 'Sports Hall',
  'Music Room', 'Art Studio', 'Auditorium', 'Staff Room',
];

const TEACHERS = [
  'Mr. Adjei', 'Mrs. Owusu', 'Mrs. Mensah', 'Mr. Boateng',
  'Mr. Asante', 'Mrs. Nkrumah', 'Mr. Darko', 'Mrs. Tetteh',
  'Mr. Kwame Mensah', 'Mrs. Amoah',
];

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

const CLUB_AVATARS = Array.from({ length: 8 }, (_, i) => `https://i.pravatar.cc/300?img=${(i + 1) * 7}`);

function photoFor(id: number): string | null {
  if (id % 4 === 0) return null;
  return PHOTO_POOL[id % PHOTO_POOL.length];
}

export default function ClubsScreen() {
  const [step, setStep] = useState<Step>('list');
  const [pageIdx, setPageIdx] = useState(0);
  const [clubs, setClubs] = useState<Club[]>(getClubs());
  const unread = 1;

  const refresh = useCallback(() => setClubs(getClubs()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const page = PAGES[pageIdx];
  const shown = page === 'My Clubs' ? clubs.filter(c => c.mine) : clubs;

  // Create flow state
  const [search, setSearch]             = useState('');
  const [filtersOpen, setFiltersOpen]   = useState(false);
  const [year, setYear]                 = useState<string | null>(null);
  const [form, setForm]                 = useState<string | null>(null);
  const [classFilter, setClassFilter]   = useState<string | null>(null);
  const [gender, setGender]             = useState<string | null>(null);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [selectedIds, setSelectedIds]   = useState<Set<string>>(new Set());

  // Create-club modal state
  const [createOpen,  setCreateOpen]   = useState(false);
  const [cName,       setCName]        = useState('');
  const [cCapacity,   setCCapacity]    = useState('');
  const [cLocation,   setCLocation]    = useState<string | null>(null);
  const [cLeaders,    setCLeaders]     = useState<string[]>([]);
  const [cDescription, setCDescription] = useState('');
  const [cAvatar,     setCAvatar]      = useState(CLUB_AVATARS[0]);
  const [cNextSession, setCNextSession] = useState('');
  const [openInModal, setOpenInModal]  = useState<null | 'location' | 'leader'>(null);

  const allStudents = useMemo(() => CLASS_LIST.flatMap(c => getProfilesByClass(c)), []);
  const yearOptions  = useMemo(() => uniq(allStudents.map(s => yearOf(s.classId))), [allStudents]);
  const formOptions  = useMemo(() => uniq(allStudents.map(s => formOf(s.classId))), [allStudents]);
  const classOptions = useMemo(() => uniq(allStudents.map(s => s.classId)),       [allStudents]);

  const filteredStudents = useMemo(() => {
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

  const allShownKeys = filteredStudents.map(s => `${s.classId}-${s.id}`);
  const allSelected = allShownKeys.length > 0 && allShownKeys.every(k => selectedIds.has(k));
  const selectedCount = selectedIds.size;

  const toggleStudent = (key: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (allSelected) allShownKeys.forEach(k => next.delete(k));
      else             allShownKeys.forEach(k => next.add(k));
      return next;
    });
  };

  const openCreateFlow = () => {
    setSelectedIds(new Set());
    setSearch(''); setYear(null); setForm(null); setClassFilter(null); setGender(null);
    setShowSelectedOnly(false); setFiltersOpen(false);
    setStep('select');
  };

  const goToCreateForm = () => {
    if (selectedCount === 0) {
      Alert.alert('No learners selected', 'Please pick at least one student before continuing.');
      return;
    }
    setCName(''); setCCapacity(''); setCLocation(null); setCLeaders([]);
    setCDescription(''); setCAvatar(CLUB_AVATARS[0]); setCNextSession('');
    setOpenInModal(null);
    setCreateOpen(true);
  };

  const submitClub = () => {
    if (!cName.trim())     { Alert.alert('Missing', 'Please enter a club name.'); return; }
    if (!cLocation)        { Alert.alert('Missing', 'Please pick a location.');   return; }
    if (cLeaders.length === 0) { Alert.alert('Missing', 'Please pick at least one leader.'); return; }
    const cap = cCapacity.trim() === '' ? 0 : parseInt(cCapacity);
    if (cap < 0 || isNaN(cap)) {
      Alert.alert('Invalid capacity', 'Capacity must be a whole number (0 for unlimited).');
      return;
    }
    if (cap > 0 && selectedCount > cap) {
      Alert.alert('Over capacity', `You selected ${selectedCount} students but capacity is ${cap}.`);
      return;
    }

    addClub({
      name: cName.trim(),
      location: cLocation,
      capacity: cap,
      enrolled: selectedCount,
      nextSession: cNextSession.trim() || 'To be scheduled',
      members: Array.from(selectedIds),
      leaders: cLeaders,
      description: cDescription.trim(),
      avatar: cAvatar,
    });

    setCreateOpen(false);
    setStep('list');
    setPageIdx(1); // jump to My Clubs
    Alert.alert('Club created', `"${cName.trim()}" added to My Clubs.`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* Header */}
        <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.iconCircle}
              activeOpacity={0.8}
              onPress={() => router.push('/(teacher)' as any)}
            >
              <Home size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>

            {step === 'select' && (
              <TouchableOpacity
                style={styles.backArrow}
                activeOpacity={0.8}
                onPress={() => setStep('list')}
              >
                <ChevronLeft size={wp('5%')} color="#1F2937" />
              </TouchableOpacity>
            )}

            <Text style={styles.headerTitle}>
              {step === 'select' ? 'Bookable Learners' : 'Clubs'}
            </Text>

            <TouchableOpacity
              style={styles.mailWrap}
              activeOpacity={0.8}
              onPress={() => router.push('/(teacher)/notifications' as any)}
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

        {step === 'list' ? (
          <>
            {/* Pager */}
            <View style={styles.pagerRow}>
              <TouchableOpacity
                style={styles.arrowBtn}
                activeOpacity={0.7}
                onPress={() => setPageIdx((pageIdx - 1 + PAGES.length) % PAGES.length)}
              >
                <ChevronLeft size={wp('6%')} color="#6B7280" />
              </TouchableOpacity>
              <View style={styles.pagerCenter}>
                <Text style={styles.pagerLabel}>{page}</Text>
                <View style={styles.dotsRow}>
                  {PAGES.map((_, i) => (
                    <View key={i} style={[styles.dot, i === pageIdx && styles.dotActive]} />
                  ))}
                </View>
              </View>
              <TouchableOpacity
                style={styles.arrowBtn}
                activeOpacity={0.7}
                onPress={() => setPageIdx((pageIdx + 1) % PAGES.length)}
              >
                <ChevronRight size={wp('6%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('14%') }}>
              <View style={styles.clubsList}>
                {shown.length === 0 ? (
                  <View style={styles.emptyWrap}>
                    <Text style={styles.emptyText}>
                      {page === 'My Clubs' ? 'You have not created any clubs yet.' : 'No clubs to show.'}
                    </Text>
                  </View>
                ) : (
                  shown.map(c => (
                    <View key={c.id} style={styles.clubCard}>
                      <ClubField label="Name:" value={c.name} />
                      <ClubField label="Location:" value={c.location} />
                      <ClubField label="Capacity:" value={`${c.enrolled}/${c.capacity === 0 ? 'Unlimited' : c.capacity}`} />
                      <ClubField label="Next session:" value={c.nextSession} last />
                    </View>
                  ))
                )}
              </View>
            </ScrollView>

            {/* Bottom CREATE + Search */}
            <View style={styles.bottomBar}>
              <TouchableOpacity style={styles.createBtn} activeOpacity={0.85} onPress={openCreateFlow}>
                <LinearGradient colors={['#A5B4FC', '#7C8DD3'] as const} style={styles.createBtnInner}>
                  <Text style={styles.createBtnText}>CREATE</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={styles.searchCircle} activeOpacity={0.85}>
                <Search size={wp('5%')} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          /* ── Step: Bookable Learners ── */
          <>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('14%') }}>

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

              {filtersOpen && (
                <View style={styles.filterGrid}>
                  <FilterDropdown label="Year"       value={year}        options={yearOptions}                  onChange={setYear} />
                  <FilterDropdown label="Form"       value={form}        options={formOptions}                  onChange={setForm} />
                  <FilterDropdown label="Class"      value={classFilter} options={classOptions}                 onChange={setClassFilter} />
                  <FilterDropdown label="Gender"     value={gender}      options={['Male', 'Female']}           onChange={setGender} />
                  <FilterDropdown label="MIS Groups" value={null}        options={['SEN', 'EAL', 'Pupil Premium']} onChange={() => {}} />
                  <FilterDropdown label="Groups"     value={null}        options={['Football', 'Debate', 'Music']} onChange={() => {}} />
                  <FilterDropdown label="House"      value={null}        options={['Red', 'Blue', 'Green', 'Yellow']} onChange={() => {}} />
                  <Checkbox label="Selected" checked={showSelectedOnly} onToggle={() => setShowSelectedOnly(v => !v)} />
                </View>
              )}

              {/* Grid card */}
              <View style={styles.gridCard}>
                <View style={styles.gridHeader}>
                  <Checkbox label="Select All" checked={allSelected} onToggle={toggleSelectAll} />
                  <Text style={styles.studentsCountLabel}>
                    Students selected: <Text style={{ fontWeight: '700', color: '#1F2937' }}>{selectedCount}</Text>
                  </Text>
                </View>

                {filteredStudents.length === 0 ? (
                  <View style={styles.emptyWrap}>
                    <Text style={styles.emptyText}>No learners match your search.</Text>
                  </View>
                ) : (
                  <View style={styles.studentGrid}>
                    {filteredStudents.map(s => {
                      const key = `${s.classId}-${s.id}`;
                      const photo = photoFor(s.id);
                      const isSelected = selectedIds.has(key);
                      return (
                        <TouchableOpacity
                          key={key}
                          style={styles.studentTile}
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

            <View style={styles.nextStepWrap}>
              <TouchableOpacity
                style={[styles.nextStepBtn, selectedCount === 0 && styles.nextStepBtnDisabled]}
                activeOpacity={0.85}
                onPress={goToCreateForm}
              >
                <Text style={styles.nextStepText}>NEXT</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Create Club modal */}
        <Modal visible={createOpen} transparent animationType="fade" onRequestClose={() => setCreateOpen(false)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setCreateOpen(false)}>
            <Pressable style={styles.modalCard} onPress={() => { /* swallow */ }}>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>New Club</Text>
                  <TouchableOpacity onPress={() => setCreateOpen(false)} style={styles.modalCloseBtn}>
                    <X size={wp('5%')} color="#6B7280" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.fieldLabel}>Club Avatar</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: wp('2.5%') }}>
                  {CLUB_AVATARS.map(uri => (
                    <TouchableOpacity
                      key={uri}
                      style={[styles.avatarChoice, cAvatar === uri && styles.avatarChoiceActive]}
                      activeOpacity={0.85}
                      onPress={() => setCAvatar(uri)}
                    >
                      <Image source={{ uri }} style={styles.avatarChoiceImg} />
                      {cAvatar === uri && (
                        <View style={styles.avatarChoiceTick}>
                          <Check size={wp('3.5%')} color="#FFFFFF" />
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={styles.fieldLabel}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={cName}
                  onChangeText={setCName}
                  placeholder="e.g. Chess Club"
                  placeholderTextColor="#9CA3AF"
                />

                <Text style={styles.fieldLabel}>Capacity</Text>
                <TextInput
                  style={styles.input}
                  value={cCapacity}
                  onChangeText={setCCapacity}
                  placeholder="e.g. 30 (leave blank for unlimited)"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                />

                <Text style={styles.fieldLabel}>Location</Text>
                <InlineDropdown
                  placeholder="Pick a classroom or facility"
                  value={cLocation}
                  options={LOCATIONS}
                  open={openInModal === 'location'}
                  onToggle={() => setOpenInModal(openInModal === 'location' ? null : 'location')}
                  onSelect={v => { setCLocation(v); setOpenInModal(null); }}
                />

                <Text style={styles.fieldLabel}>Leader (select one or more)</Text>
                <MultiInlineDropdown
                  placeholder="Select teachers"
                  values={cLeaders}
                  options={TEACHERS}
                  open={openInModal === 'leader'}
                  onToggle={() => setOpenInModal(openInModal === 'leader' ? null : 'leader')}
                  onToggleOption={opt => setCLeaders(prev => prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt])}
                  onClear={() => setCLeaders([])}
                />
                {cLeaders.length > 0 && (
                  <View style={styles.leaderChipsRow}>
                    {cLeaders.map(l => (
                      <View key={l} style={styles.leaderChip}>
                        <Text style={styles.leaderChipText}>{l}</Text>
                        <TouchableOpacity
                          onPress={() => setCLeaders(prev => prev.filter(o => o !== l))}
                          hitSlop={8}
                        >
                          <X size={wp('3.5%')} color="#0369A1" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

                <Text style={styles.fieldLabel}>Next session (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={cNextSession}
                  onChangeText={setCNextSession}
                  placeholder="e.g. 14:00 Friday, 28 March"
                  placeholderTextColor="#9CA3AF"
                />

                <Text style={styles.fieldLabel}>Description</Text>
                <TextInput
                  style={[styles.input, { height: hp('10%'), textAlignVertical: 'top' }]}
                  value={cDescription}
                  onChangeText={setCDescription}
                  placeholder="A short description of the club…"
                  placeholderTextColor="#9CA3AF"
                  multiline
                />

                <Text style={styles.studentsCountLine}>
                  Students selected: <Text style={{ fontWeight: '800', color: '#1F2937' }}>{selectedCount}</Text>
                </Text>

                <View style={styles.modalActionRow}>
                  <TouchableOpacity style={styles.modalCancelBtn} activeOpacity={0.85} onPress={() => setCreateOpen(false)}>
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.modalSubmitBtn} activeOpacity={0.85} onPress={submitClub}>
                    <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.modalSubmitInner}>
                      <Send size={wp('4%')} color="#FFFFFF" />
                      <Text style={styles.modalSubmitText}>Submit</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                <View style={{ height: hp('1%') }} />
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ── Helpers ── */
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

/* ── Sub-components ── */

function ClubField({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={{ marginBottom: last ? 0 : hp('1.2%') }}>
      <Text style={styles.clubFieldLabel}>{label}</Text>
      <Text style={styles.clubFieldValue}>{value}</Text>
    </View>
  );
}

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

function InlineDropdown({ placeholder, value, options, open, onToggle, onSelect }: {
  placeholder: string;
  value: string | null;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onSelect: (v: string) => void;
}) {
  return (
    <View>
      <TouchableOpacity style={styles.input} activeOpacity={0.8} onPress={onToggle}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[styles.dropdownText, value && styles.dropdownTextActive]}>{value ?? placeholder}</Text>
          {open ? <ChevronUp size={wp('4.5%')} color="#6B7280" /> : <ChevronDown size={wp('4.5%')} color="#6B7280" />}
        </View>
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          <ScrollView style={{ maxHeight: hp('22%') }} nestedScrollEnabled>
            {options.map(opt => {
              const selected = opt === value;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.dropdownItem, selected && { backgroundColor: '#E0F2FE' }]}
                  onPress={() => onSelect(opt)}
                >
                  <Text style={[styles.dropdownItemText, selected && { color: '#0369A1', fontWeight: '700' }]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

function MultiInlineDropdown({ placeholder, values, options, open, onToggle, onToggleOption, onClear }: {
  placeholder: string;
  values: string[];
  options: string[];
  open: boolean;
  onToggle: () => void;
  onToggleOption: (v: string) => void;
  onClear: () => void;
}) {
  const display =
    values.length === 0 ? placeholder :
    values.length === 1 ? values[0] :
    `${values[0]} + ${values.length - 1} more`;
  return (
    <View>
      <TouchableOpacity style={styles.input} activeOpacity={0.8} onPress={onToggle}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[styles.dropdownText, values.length > 0 && styles.dropdownTextActive]}>{display}</Text>
          {open ? <ChevronUp size={wp('4.5%')} color="#6B7280" /> : <ChevronDown size={wp('4.5%')} color="#6B7280" />}
        </View>
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          <ScrollView style={{ maxHeight: hp('22%') }} nestedScrollEnabled>
            {values.length > 0 && (
              <TouchableOpacity style={styles.dropdownItem} onPress={onClear}>
                <Text style={[styles.dropdownItemText, { color: '#EF4444' }]}>Clear all</Text>
              </TouchableOpacity>
            )}
            {options.map(opt => {
              const selected = values.includes(opt);
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.dropdownItem, selected && { backgroundColor: '#E0F2FE' }, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
                  onPress={() => onToggleOption(opt)}
                >
                  <Text style={[styles.dropdownItemText, selected && { color: '#0369A1', fontWeight: '700' }]}>{opt}</Text>
                  {selected && <Check size={wp('4%')} color="#38BDF8" />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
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
    paddingBottom: hp('3.5%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  backArrow: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 2, elevation: 2,
  },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  /* Pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('8%'), paddingTop: hp('2.5%'),
  },
  arrowBtn: { padding: wp('1.5%') },
  pagerCenter: { alignItems: 'center', gap: hp('0.6%') },
  pagerLabel: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },
  dotsRow: { flexDirection: 'row', gap: wp('1.5%') },
  dot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#D1D5DB' },
  dotActive: { backgroundColor: '#38BDF8', width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%') },

  /* Clubs list */
  clubsList: { paddingHorizontal: wp('4%'), paddingTop: hp('3%'), gap: hp('1.5%') },
  clubCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    padding: wp('4.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  clubFieldLabel: { fontSize: wp('3.6%'), color: '#1F2937', fontWeight: '700' },
  clubFieldValue: { fontSize: wp('3.6%'), color: '#374151', marginTop: hp('0.3%') },

  emptyWrap: { alignItems: 'center', paddingVertical: hp('6%') },
  emptyText: { fontSize: wp('3.8%'), color: '#9CA3AF' },

  /* Bottom bar */
  bottomBar: {
    position: 'absolute', left: 0, right: 0, bottom: hp('2%'),
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'),
    paddingHorizontal: wp('4%'),
  },
  createBtn: { flex: 1, borderRadius: wp('8%'), overflow: 'hidden' },
  createBtnInner: { paddingVertical: hp('1.7%'), alignItems: 'center' },
  createBtnText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 1 },
  searchCircle: {
    width: wp('13%'), height: wp('13%'), borderRadius: wp('6.5%'),
    backgroundColor: '#38BDF8',
    justifyContent: 'center', alignItems: 'center',
  },

  /* Step: select learners */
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

  checkRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), width: '48%' },
  checkBox: {
    width: wp('5%'), height: wp('5%'), borderRadius: wp('1%'),
    borderWidth: 1.5, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxActive: { backgroundColor: '#38BDF8', borderColor: '#38BDF8' },
  checkLabel: { fontSize: wp('3.8%'), color: '#374151' },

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
  studentGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  studentTile: { width: '33.333%', alignItems: 'center', paddingHorizontal: wp('1%'), marginBottom: hp('2.5%') },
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

  nextStepWrap: {
    position: 'absolute', left: 0, right: 0, bottom: hp('2%'),
    alignItems: 'center',
  },
  nextStepBtn: {
    backgroundColor: '#A5B4FC',
    paddingHorizontal: wp('18%'),
    paddingVertical: hp('1.6%'),
    borderRadius: wp('8%'),
    shadowColor: '#1F2937',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 3,
  },
  nextStepBtnDisabled: { opacity: 0.55 },
  nextStepText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 1 },

  /* Create club modal */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  modalCard: {
    width: '100%', maxHeight: '90%', backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'), padding: wp('5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 12, elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: hp('1.5%'),
  },
  modalTitle: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '800' },
  modalCloseBtn: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center', alignItems: 'center',
  },
  fieldLabel: { fontSize: wp('3.6%'), color: '#374151', fontWeight: '700', marginTop: hp('1.5%'), marginBottom: hp('0.6%') },
  input: {
    backgroundColor: '#F9FAFB', borderRadius: wp('3%'),
    borderWidth: 1.5, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },

  avatarChoice: {
    width: wp('15%'), height: wp('15%'), borderRadius: wp('7.5%'),
    overflow: 'hidden',
    borderWidth: 2, borderColor: 'transparent',
    position: 'relative',
  },
  avatarChoiceActive: { borderColor: '#38BDF8' },
  avatarChoiceImg: { width: '100%', height: '100%' },
  avatarChoiceTick: {
    position: 'absolute', bottom: 0, right: 0,
    width: wp('5.5%'), height: wp('5.5%'), borderRadius: wp('2.75%'),
    backgroundColor: '#38BDF8',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#FFFFFF',
  },

  studentsCountLine: { fontSize: wp('3.5%'), color: '#6B7280', marginTop: hp('1.5%') },

  modalActionRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2%') },
  modalCancelBtn: {
    flex: 1, paddingVertical: hp('1.5%'),
    borderRadius: wp('3%'),
    borderWidth: 1.5, borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  modalCancelText: { fontSize: wp('4%'), color: '#6B7280', fontWeight: '700' },
  modalSubmitBtn: { flex: 2, borderRadius: wp('3%'), overflow: 'hidden' },
  modalSubmitInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.5%'),
  },
  modalSubmitText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },

  /* Leader chips */
  leaderChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%'), marginTop: hp('1%') },
  leaderChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: '#E0F2FE', borderRadius: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.5%'),
  },
  leaderChipText: { fontSize: wp('3.2%'), color: '#0369A1', fontWeight: '700' },
});
