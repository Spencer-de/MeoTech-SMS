import { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Modal, TextInput, Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, BookOpen, FileText, Download, Link, Video, Plus,
  X, ChevronRight, ChevronLeft, ChevronDown, ChevronUp, Share2, Send,
  CheckCircle, Clock, User, UploadCloud, FolderOpen, Trash2, Check,
} from 'lucide-react-native';

const TYPE_FILTERS = ['Documents', 'Videos', 'Links'];
const TYPES        = ['Documents', 'Videos', 'Links'];
const SUBJECTS     = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'];
const CLASSES      = ['Primary 4A', 'Primary 5A', 'Primary 6A', 'JHS 1', 'JHS 2', 'JHS 3'];

const DAY_KEYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
type DayKey = typeof DAY_KEYS[number];

type Resource = {
  id: number; title: string; type: string; subject: string;
  size: string; date: string; description: string;
  icon: typeof FileText; color: string; bg: string;
  sharedWith: string[];
  fileUri?: string;
  linkUrl?: string;
};

const TYPE_META: Record<string, { icon: typeof FileText; color: string; bg: string }> = {
  Documents: { icon: FileText, color: '#059669', bg: '#D1FAE5' },
  Videos:    { icon: Video,    color: '#3B82F6', bg: '#DBEAFE' },
  Links:     { icon: Link,     color: '#8B5CF6', bg: '#EDE9FE' },
};

const initialResources: Resource[] = [
  {
    id: 1, title: 'Fractions & Decimals Cheat Sheet', type: 'Documents',
    subject: 'Mathematics', size: '1.2 MB', date: 'Apr 21',
    description: 'A comprehensive cheat sheet covering fractions, decimals, and their conversions. Ideal for Primary 4–6 students preparing for end-of-term assessments.',
    icon: FileText, color: '#059669', bg: '#D1FAE5', sharedWith: ['Primary 4A'],
  },
  {
    id: 2, title: 'States of Matter – Visual Guide', type: 'Videos',
    subject: 'Integrated Science', size: '45 MB', date: 'Apr 22',
    description: 'An animated video explaining solids, liquids, and gases with real-world examples from Ghana. Duration: 12 minutes.',
    icon: Video, color: '#3B82F6', bg: '#DBEAFE', sharedWith: [],
  },
  {
    id: 3, title: 'Ghana Map & Regions PDF', type: 'Documents',
    subject: 'Social Studies', size: '800 KB', date: 'Apr 23',
    description: 'Full-colour map of Ghana showing all 16 regions, regional capitals, and major rivers. Printable A4 format.',
    icon: FileText, color: '#EF4444', bg: '#FEE2E2', sharedWith: ['JHS 1', 'JHS 2'],
  },
  {
    id: 4, title: 'GES Math Curriculum Link', type: 'Links',
    subject: 'Mathematics', size: 'Online', date: 'Apr 24',
    description: 'Official GES curriculum link for Mathematics B4–B9. Contains all strands, sub-strands, indicators, and content standards.',
    icon: Link, color: '#8B5CF6', bg: '#EDE9FE', sharedWith: [],
  },
  {
    id: 5, title: 'Comprehension Passages PDF', type: 'Documents',
    subject: 'English Language', size: '2.1 MB', date: 'Apr 25',
    description: 'A collection of 10 comprehension passages with questions and model answers. Suitable for JHS 1–3.',
    icon: FileText, color: '#F59E0B', bg: '#FEF3C7', sharedWith: ['JHS 1'],
  },
  {
    id: 6, title: 'Creative Arts – Tie & Dye', type: 'Videos',
    subject: 'Creative Arts', size: '120 MB', date: 'Apr 21',
    description: 'Step-by-step tutorial video on traditional Ghanaian tie and dye techniques. Duration: 28 minutes.',
    icon: Video, color: '#10B981', bg: '#D1FAE5', sharedWith: [],
  },
  // Previous-week resources
  {
    id: 7, title: 'Algebra Past Questions', type: 'Documents',
    subject: 'Mathematics', size: '780 KB', date: 'Apr 14',
    description: 'Compilation of BECE algebra past questions with answers.',
    icon: FileText, color: '#059669', bg: '#D1FAE5', sharedWith: ['JHS 3'],
  },
  {
    id: 8, title: 'Photosynthesis Diagram', type: 'Links',
    subject: 'Integrated Science', size: 'Online', date: 'Apr 15',
    description: 'Interactive diagram explaining photosynthesis.',
    icon: Link, color: '#8B5CF6', bg: '#EDE9FE', sharedWith: ['JHS 2'],
  },
];

type Status = 'current' | 'previous';

const MONTH_INDEX: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

function parseResourceDate(dateStr: string): Date | null {
  if (dateStr === 'Today') return new Date();
  const m = dateStr.match(/^([A-Za-z]{3})\s+(\d{1,2})$/);
  if (!m) return null;
  const month = MONTH_INDEX[m[1]];
  if (month === undefined) return null;
  const day = parseInt(m[2], 10);
  return new Date(new Date().getFullYear(), month, day);
}

function dayKeyFor(dateStr: string): DayKey {
  const d = parseResourceDate(dateStr);
  if (!d) return 'Mon';
  const idx = d.getDay(); // 0=Sun..6=Sat
  return idx >= 1 && idx <= 5 ? DAY_KEYS[idx - 1] : 'Mon';
}

function isCurrentWeek(dateStr: string): boolean {
  const d = parseResourceDate(dateStr);
  if (!d) return true;
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return d >= monday && d <= sunday;
}

const STATUS_LABEL: Record<Status, string> = {
  current:  'Current',
  previous: 'Previous',
};

const SHORT_DAY: Record<DayKey, string> = {
  Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri',
};

export default function ResourcesScreen() {
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const unread = 1;

  // Filters
  const [search, setSearch]             = useState('');
  const [filtersOpen, setFiltersOpen]   = useState(false);
  const [typeFilter, setTypeFilter]     = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const [classFilter, setClassFilter]     = useState<string | null>(null);
  const [showShared, setShowShared]     = useState(false);

  // Status + day pager
  const [status, setStatus] = useState<Status>('current');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [dayIdx, setDayIdx] = useState(() => {
    const idx = new Date().getDay();
    return idx >= 1 && idx <= 5 ? idx - 1 : 0;
  });

  // Detail / share / add modals (unchanged behavior)
  const [selected, setSelected]         = useState<Resource | null>(null);
  const [showDetail, setShowDetail]     = useState(false);

  const [showShare, setShowShare]       = useState(false);
  const [shareTarget, setShareTarget]   = useState<Resource | null>(null);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);

  const [showAdd, setShowAdd]           = useState(false);
  const [newTitle, setNewTitle]         = useState('');
  const [newType, setNewType]           = useState('Documents');
  const [newSubject, setNewSubject]     = useState('Mathematics');
  const [newDesc, setNewDesc]           = useState('');
  const [newLink, setNewLink]           = useState('');
  const [pickedFile, setPickedFile]     = useState<{ name: string; uri: string; size: string } | null>(null);

  const [downloading, setDownloading]   = useState<number | null>(null);

  const day = DAY_KEYS[dayIdx];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter(r => {
      if (q && !r.title.toLowerCase().includes(q)) return false;
      if (typeFilter && r.type !== typeFilter) return false;
      if (subjectFilter && r.subject !== subjectFilter) return false;
      if (classFilter && !r.sharedWith.includes(classFilter)) return false;
      if (showShared && r.sharedWith.length === 0) return false;

      const inWeek = isCurrentWeek(r.date);
      if (status === 'current' && !inWeek) return false;
      if (status === 'previous' && inWeek) return false;

      if (dayKeyFor(r.date) !== day) return false;
      return true;
    });
  }, [resources, search, typeFilter, subjectFilter, classFilter, showShared, status, day]);

  const clearFilters = () => {
    setSearch('');
    setTypeFilter(null);
    setSubjectFilter(null);
    setClassFilter(null);
    setShowShared(false);
  };

  const goPrevDay = () => setDayIdx(i => (i - 1 + DAY_KEYS.length) % DAY_KEYS.length);
  const goNextDay = () => setDayIdx(i => (i + 1) % DAY_KEYS.length);

  /* ── Actions (preserved from previous version) ── */
  const openDetail = (r: Resource) => { setSelected(r); setShowDetail(true); };

  const handleDelete = (r: Resource) => {
    Alert.alert(
      'Delete Resource',
      `Are you sure you want to delete "${r.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => {
            setResources(prev => prev.filter(res => res.id !== r.id));
            setShowDetail(false);
          },
        },
      ],
    );
  };

  const handleDownload = (r: Resource) => {
    if (r.type === 'Links') {
      Alert.alert('Open Link', `This will open "${r.title}" in your browser.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open', onPress: () => Alert.alert('Opening…', r.title) },
      ]);
      return;
    }
    setDownloading(r.id);
    setTimeout(() => {
      setDownloading(null);
      Alert.alert('Download Complete', `"${r.title}" has been saved to your device.`);
    }, 1800);
  };

  const openShare = (r: Resource) => {
    setShareTarget(r);
    setSelectedClasses([...r.sharedWith]);
    setShowShare(true);
    if (showDetail) setShowDetail(false);
  };

  const toggleClass = (cls: string) =>
    setSelectedClasses(prev => prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]);

  const confirmShare = () => {
    if (!shareTarget) return;
    if (selectedClasses.length === 0) {
      Alert.alert('No Class Selected', 'Please select at least one class to share with.');
      return;
    }
    setResources(prev => prev.map(r =>
      r.id === shareTarget.id ? { ...r, sharedWith: selectedClasses } : r,
    ));
    setShowShare(false);
    Alert.alert('Shared!', `"${shareTarget.title}" shared with ${selectedClasses.join(', ')}.`);
  };

  const handleSystemShare = async (r: Resource) => {
    try {
      await Share.share({ message: `${r.title}\n${r.subject} · ${r.size}\n\n${r.description}` });
    } catch { /* dismissed */ }
  };

  const pickDocument = () => {
    const mockDocs = [
      { name: 'Worksheet_Chapter7.pdf',  size: '1.2 MB' },
      { name: 'Lesson_Notes.docx',       size: '540 KB' },
      { name: 'Assignment_Sheet.pptx',   size: '2.8 MB' },
      { name: 'Practice_Problems.xlsx',  size: '320 KB' },
    ];
    const mock = mockDocs[Math.floor(Math.random() * mockDocs.length)];
    setPickedFile({ name: mock.name, uri: `file://${mock.name}`, size: mock.size });
    if (!newTitle.trim()) setNewTitle(mock.name.replace(/\.[^.]+$/, '').replace(/_/g, ' '));
  };

  const pickVideo = () => {
    const mockVideos = [
      { name: 'Lesson_Introduction.mp4',  size: '45 MB'  },
      { name: 'Tutorial_Demo.mov',         size: '120 MB' },
      { name: 'Lab_Demonstration.mp4',     size: '28 MB'  },
      { name: 'Classroom_Recording.mp4',   size: '85 MB'  },
    ];
    const mock = mockVideos[Math.floor(Math.random() * mockVideos.length)];
    setPickedFile({ name: mock.name, uri: `file://${mock.name}`, size: mock.size });
    if (!newTitle.trim()) setNewTitle(mock.name.replace(/\.[^.]+$/, '').replace(/_/g, ' '));
  };

  const handleAddResource = () => {
    if (!newTitle.trim()) { Alert.alert('Missing Title', 'Please enter a resource title.'); return; }
    if (newType !== 'Links' && !pickedFile) {
      Alert.alert('No File Selected', `Please pick a ${newType === 'Documents' ? 'document' : 'video'} from your device.`);
      return;
    }
    if (newType === 'Links' && !newLink.trim()) {
      Alert.alert('No Link Entered', 'Please paste the URL for this resource.');
      return;
    }
    const meta = TYPE_META[newType];
    const today = new Date();
    const dateStr = `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][today.getMonth()]} ${today.getDate()}`;
    const newResource: Resource = {
      id: Date.now(),
      title: newTitle.trim(),
      type: newType,
      subject: newSubject,
      size: newType === 'Links' ? 'Online' : (pickedFile?.size ?? 'Unknown'),
      date: dateStr,
      description: newDesc.trim() || 'No description provided.',
      icon: meta.icon,
      color: meta.color,
      bg: meta.bg,
      sharedWith: [],
      fileUri: newType !== 'Links' ? pickedFile?.uri : undefined,
      linkUrl: newType === 'Links' ? newLink.trim() : undefined,
    };
    setResources(prev => [newResource, ...prev]);
    setNewTitle(''); setNewType('Documents'); setNewSubject('Mathematics');
    setNewDesc(''); setNewLink(''); setPickedFile(null);
    setShowAdd(false);
    Alert.alert('Added!', `"${newResource.title}" has been added to your resources.`);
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

          <Text style={styles.headerTitle}>Resources</Text>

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
              placeholder="Resource Name"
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
            <FilterDropdown label="Type"    value={typeFilter}    options={TYPE_FILTERS} onChange={setTypeFilter} />
            <FilterDropdown label="Subject" value={subjectFilter} options={SUBJECTS}     onChange={setSubjectFilter} />
            <FilterDropdown label="Class"   value={classFilter}   options={CLASSES}      onChange={setClassFilter} />
            <Checkbox       label="Shared"  checked={showShared}  onToggle={() => setShowShared(v => !v)} />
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

        {/* Resource cards */}
        <View style={styles.list}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrap}>
                <BookOpen size={wp('10%')} color="#BAE6FD" />
              </View>
              <Text style={styles.emptyTitle}>No resources for {SHORT_DAY[day]}</Text>
              <Text style={styles.emptySubtitle}>
                Try a different day, or tap the + button to add a new resource.
              </Text>
            </View>
          ) : (
            filtered.map(r => {
              const TypeIcon = r.icon;
              return (
                <TouchableOpacity key={r.id} activeOpacity={0.88} onPress={() => openDetail(r)}>
                  <View style={[styles.resourceCard, { borderLeftColor: r.color }]}>
                    <View style={[styles.resourceIconWrap, { backgroundColor: r.bg }]}>
                      <TypeIcon size={wp('5.5%')} color={r.color} />
                    </View>

                    <View style={styles.resourceContent}>
                      <View style={styles.titleRow}>
                        <Text style={styles.resourceTitle} numberOfLines={2}>{r.title}</Text>
                        <View style={styles.datePill}>
                          <Text style={styles.datePillText}>{r.date}</Text>
                        </View>
                      </View>

                      <View style={styles.resourceMetaRow}>
                        <View style={[styles.subjectPill, { backgroundColor: `${r.color}18` }]}>
                          <Text style={[styles.subjectPillText, { color: r.color }]}>{r.subject}</Text>
                        </View>
                        <Text style={styles.dotSep}>·</Text>
                        <Text style={styles.resourceMeta}>{r.type}</Text>
                        <Text style={styles.dotSep}>·</Text>
                        <Text style={styles.resourceMeta}>{r.size}</Text>
                      </View>

                      {r.sharedWith.length > 0 ? (
                        <View style={styles.sharedRow}>
                          <View style={styles.sharedDot} />
                          <Text style={styles.sharedText}>
                            Shared with {r.sharedWith.length > 2
                              ? `${r.sharedWith.slice(0, 2).join(', ')} +${r.sharedWith.length - 2}`
                              : r.sharedWith.join(', ')}
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.sharedRow}>
                          <View style={[styles.sharedDot, { backgroundColor: '#D1D5DB' }]} />
                          <Text style={[styles.sharedText, { color: '#9CA3AF' }]}>Not shared yet</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        style={[styles.actionIconBtn, { backgroundColor: r.bg }, downloading === r.id && { opacity: 0.6 }]}
                        onPress={() => handleDownload(r)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        {downloading === r.id
                          ? <Clock size={wp('4%')} color={r.color} />
                          : <Download size={wp('4%')} color={r.color} />}
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionIconBtn, { backgroundColor: '#FEE2E2' }]}
                        onPress={() => handleDelete(r)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Trash2 size={wp('4%')} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Floating add button */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={() => setShowAdd(true)}>
        <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.fabInner}>
          <Plus size={wp('6%')} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Status modal */}
      <Modal visible={statusMenuOpen} transparent animationType="fade" onRequestClose={() => setStatusMenuOpen(false)}>
        <TouchableOpacity activeOpacity={1} style={styles.statusBackdrop} onPress={() => setStatusMenuOpen(false)}>
          <View style={styles.statusModalCard}>
            <Text style={styles.statusModalTitle}>Resources</Text>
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
                    {STATUS_LABEL[opt]} Resources
                  </Text>
                  {selected && <Check size={wp('4.5%')} color="#38BDF8" />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── Detail Modal ── */}
      <Modal visible={showDetail} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            {selected && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <LinearGradient
                  colors={[selected.color, `${selected.color}CC`]}
                  style={styles.detailBanner}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                >
                  <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowDetail(false)}>
                    <View style={styles.closeBtnCircle}>
                      <X size={wp('4.5%')} color="#FFFFFF" />
                    </View>
                  </TouchableOpacity>
                  <View style={styles.detailBannerIconWrap}>
                    <selected.icon size={wp('9%')} color="#FFFFFF" />
                  </View>
                  <View style={[styles.detailTypePill, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                    <Text style={styles.detailTypePillText}>{selected.type}</Text>
                  </View>
                </LinearGradient>

                <View style={styles.detailBody}>
                  <Text style={styles.detailTitle}>{selected.title}</Text>

                  <View style={styles.detailMetaRow}>
                    <View style={[styles.metaChip, { backgroundColor: selected.bg }]}>
                      <BookOpen size={wp('3.2%')} color={selected.color} />
                      <Text style={[styles.metaChipText, { color: selected.color }]}>{selected.subject}</Text>
                    </View>
                    <View style={styles.metaChip}>
                      <User size={wp('3.2%')} color="#6B7280" />
                      <Text style={styles.metaChipText}>{selected.size}</Text>
                    </View>
                    <View style={styles.metaChip}>
                      <Clock size={wp('3.2%')} color="#6B7280" />
                      <Text style={styles.metaChipText}>{selected.date}</Text>
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionLabel}>About this resource</Text>
                    <Text style={styles.detailDesc}>{selected.description}</Text>
                  </View>

                  {selected.sharedWith.length > 0 && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionLabel}>Shared with</Text>
                      <View style={styles.sharedClassRow}>
                        {selected.sharedWith.map(cls => (
                          <View key={cls} style={styles.sharedClassPill}>
                            <CheckCircle size={wp('3%')} color="#0369A1" />
                            <Text style={styles.sharedClassText}>{cls}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  <View style={styles.detailActions}>
                    <TouchableOpacity
                      style={[styles.detailActionBtn, { backgroundColor: selected.bg }]}
                      onPress={() => handleDownload(selected)}
                    >
                      <Download size={wp('4.5%')} color={selected.color} />
                      <Text style={[styles.detailActionText, { color: selected.color }]}>
                        {selected.type === 'Links' ? 'Open Link' : 'Download'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.detailActionBtn, { backgroundColor: '#EDE9FE' }]}
                      onPress={() => handleSystemShare(selected)}
                    >
                      <Share2 size={wp('4.5%')} color="#7C3AED" />
                      <Text style={[styles.detailActionText, { color: '#7C3AED' }]}>Share</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity style={styles.shareToClassBtn} onPress={() => openShare(selected)}>
                    <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.shareToClassInner}>
                      <Send size={wp('4.5%')} color="#FFFFFF" />
                      <Text style={styles.shareToClassText}>Share to Class</Text>
                      <ChevronRight size={wp('4.5%')} color="#FFFFFF" />
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(selected)}>
                    <Trash2 size={wp('4.5%')} color="#EF4444" />
                    <Text style={styles.deleteBtnText}>Delete Resource</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Share to Class Modal ── */}
      <Modal visible={showShare} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, styles.modalSheetShort]}>
            <View style={styles.modalHandle} />
            <View style={styles.shareHeader}>
              <View>
                <Text style={styles.shareHeaderTitle}>Share to Class</Text>
                {shareTarget && (
                  <Text style={styles.shareResourceName} numberOfLines={1}>{shareTarget.title}</Text>
                )}
              </View>
              <TouchableOpacity style={styles.closeBtnSmall} onPress={() => setShowShare(false)}>
                <X size={wp('4.5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.sharePickLabel}>Select classes to share with:</Text>
            <View style={styles.shareClassGrid}>
              {CLASSES.map(cls => {
                const active = selectedClasses.includes(cls);
                return (
                  <TouchableOpacity
                    key={cls}
                    style={[styles.shareClassChip, active && styles.shareClassChipActive]}
                    onPress={() => toggleClass(cls)}
                  >
                    {active
                      ? <CheckCircle size={wp('3.5%')} color="#FFFFFF" />
                      : <View style={styles.emptyCircle} />}
                    <Text style={[styles.shareClassText, active && styles.shareClassTextActive]}>{cls}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.confirmShareBtn} onPress={confirmShare}>
              <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.confirmShareInner}>
                <Send size={wp('4.5%')} color="#FFFFFF" />
                <Text style={styles.confirmShareText}>
                  Share{selectedClasses.length > 0 ? ` to ${selectedClasses.length} class${selectedClasses.length > 1 ? 'es' : ''}` : ''}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Add Resource Modal ── */}
      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.addHeader}>
                <View style={styles.addHeaderLeft}>
                  <View style={styles.addHeaderIcon}>
                    <Plus size={wp('4.5%')} color="#38BDF8" />
                  </View>
                  <View>
                    <Text style={styles.addHeaderTitle}>Add Resource</Text>
                    <Text style={styles.addHeaderSub}>Upload or link teaching material</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.closeBtnSmall} onPress={() => setShowAdd(false)}>
                  <X size={wp('4.5%')} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <Text style={styles.addFieldLabel}>Type</Text>
              <View style={styles.typeGrid}>
                {TYPES.map(t => {
                  const meta = TYPE_META[t];
                  const isActive = newType === t;
                  return (
                    <TouchableOpacity
                      key={t}
                      style={[styles.typeCard, isActive && { borderColor: meta.color, backgroundColor: meta.bg }]}
                      onPress={() => { setNewType(t); setPickedFile(null); }}
                    >
                      <View style={[styles.typeCardIcon, { backgroundColor: isActive ? meta.color : '#F3F4F6' }]}>
                        <meta.icon size={wp('4.5%')} color={isActive ? '#FFFFFF' : '#9CA3AF'} />
                      </View>
                      <Text style={[styles.typeCardText, isActive && { color: meta.color, fontWeight: '700' }]}>{t}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.addFieldLabel}>Title</Text>
              <TextInput
                style={styles.addInput}
                placeholder="e.g. Algebra Worksheet"
                placeholderTextColor="#9CA3AF"
                value={newTitle}
                onChangeText={setNewTitle}
              />

              <Text style={styles.addFieldLabel}>Subject</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.addChipRow}>
                {SUBJECTS.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.addSubjectChip, newSubject === s && styles.addSubjectChipActive]}
                    onPress={() => setNewSubject(s)}
                  >
                    <Text style={[styles.addSubjectText, newSubject === s && styles.addSubjectTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {newType === 'Documents' && (
                <>
                  <Text style={styles.addFieldLabel}>File</Text>
                  {pickedFile ? (
                    <View style={styles.pickedFileCard}>
                      <View style={styles.pickedFileIcon}>
                        <FileText size={wp('5%')} color="#059669" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.pickedFileName} numberOfLines={1}>{pickedFile.name}</Text>
                        <Text style={styles.pickedFileSize}>{pickedFile.size}</Text>
                      </View>
                      <TouchableOpacity onPress={() => setPickedFile(null)} style={styles.pickedFileRemove}>
                        <X size={wp('4%')} color="#9CA3AF" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.pickBtn} onPress={pickDocument}>
                      <View style={styles.pickBtnIconWrap}>
                        <FolderOpen size={wp('6%')} color="#059669" />
                      </View>
                      <Text style={styles.pickBtnText}>Choose Document from Device</Text>
                      <Text style={styles.pickBtnSub}>PDF, DOC, PPT, XLSX…</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}

              {newType === 'Videos' && (
                <>
                  <Text style={styles.addFieldLabel}>Video File</Text>
                  {pickedFile ? (
                    <View style={[styles.pickedFileCard, { borderColor: '#BFDBFE' }]}>
                      <View style={[styles.pickedFileIcon, { backgroundColor: '#DBEAFE' }]}>
                        <Video size={wp('5%')} color="#3B82F6" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.pickedFileName} numberOfLines={1}>{pickedFile.name}</Text>
                        <Text style={styles.pickedFileSize}>{pickedFile.size}</Text>
                      </View>
                      <TouchableOpacity onPress={() => setPickedFile(null)} style={styles.pickedFileRemove}>
                        <X size={wp('4%')} color="#9CA3AF" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity style={[styles.pickBtn, { borderColor: '#BFDBFE', backgroundColor: '#EFF6FF' }]} onPress={pickVideo}>
                      <View style={[styles.pickBtnIconWrap, { backgroundColor: '#DBEAFE' }]}>
                        <UploadCloud size={wp('6%')} color="#3B82F6" />
                      </View>
                      <Text style={[styles.pickBtnText, { color: '#3B82F6' }]}>Choose Video from Device</Text>
                      <Text style={styles.pickBtnSub}>MP4, MOV, AVI…</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}

              {newType === 'Links' && (
                <>
                  <Text style={styles.addFieldLabel}>URL / Link</Text>
                  <TextInput
                    style={[styles.addInput, { borderColor: '#DDD6FE' }]}
                    placeholder="https://..."
                    placeholderTextColor="#9CA3AF"
                    value={newLink}
                    onChangeText={setNewLink}
                    autoCapitalize="none"
                    keyboardType="url"
                  />
                </>
              )}

              <Text style={styles.addFieldLabel}>Description</Text>
              <TextInput
                style={[styles.addInput, styles.addTextArea]}
                placeholder="Brief description of this resource..."
                placeholderTextColor="#9CA3AF"
                value={newDesc}
                onChangeText={setNewDesc}
                multiline
                textAlignVertical="top"
              />

              <TouchableOpacity style={styles.addSaveBtn} onPress={handleAddResource}>
                <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.addSaveBtnInner}>
                  <Plus size={wp('4.5%')} color="#FFFFFF" />
                  <Text style={styles.addSaveBtnText}>Add Resource</Text>
                </LinearGradient>
              </TouchableOpacity>
              <View style={{ height: hp('3%') }} />
            </ScrollView>
          </View>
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

  /* Resource list */
  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%'), gap: hp('1.3%') },

  resourceCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingVertical: hp('1.8%'), paddingHorizontal: wp('4%'),
    borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  resourceIconWrap: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  resourceContent: { flex: 1, gap: hp('0.4%') },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: wp('2%') },
  resourceTitle: { flex: 1, fontSize: wp('3.8%'), fontWeight: '700', color: '#111827', lineHeight: wp('5.5%') },
  datePill: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'),
    borderRadius: wp('2%'),
  },
  datePillText: { fontSize: wp('2.8%'), color: '#0369A1', fontWeight: '700' },

  resourceMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: wp('1%') },
  subjectPill:     { paddingHorizontal: wp('2%'), paddingVertical: hp('0.15%'), borderRadius: wp('2%') },
  subjectPillText: { fontSize: wp('2.8%'), fontWeight: '700' },
  dotSep:          { fontSize: wp('2.8%'), color: '#D1D5DB' },
  resourceMeta:    { fontSize: wp('2.8%'), color: '#9CA3AF', fontWeight: '500' },
  sharedRow:       { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  sharedDot:       { width: wp('1.8%'), height: wp('1.8%'), borderRadius: wp('1%'), backgroundColor: '#38BDF8' },
  sharedText:      { fontSize: wp('2.8%'), color: '#0369A1', fontWeight: '600' },

  cardActions:    { alignItems: 'center', gap: hp('0.6%') },
  actionIconBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },

  /* Empty state */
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

  /* Detail modal */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'),
    paddingHorizontal: wp('5%'), paddingTop: hp('1%'), paddingBottom: hp('5%'),
    maxHeight: '92%',
  },
  modalSheetShort: { maxHeight: '78%' },
  modalHandle: {
    width: wp('12%'), height: hp('0.5%'), borderRadius: wp('2%'),
    backgroundColor: '#E5E7EB', alignSelf: 'center', marginBottom: hp('1.5%'),
  },
  modalCloseBtn:  { position: 'absolute', top: hp('1.5%'), right: 0, zIndex: 10 },
  closeBtnCircle: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', alignItems: 'center',
  },
  closeBtnSmall: {
    width: wp('8.5%'), height: wp('8.5%'), borderRadius: wp('4.25%'),
    backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center',
  },

  detailBanner: {
    borderRadius: wp('4%'), paddingVertical: hp('4%'), alignItems: 'center',
    marginBottom: hp('2%'), position: 'relative', overflow: 'hidden',
  },
  detailBannerIconWrap: {
    width: wp('20%'), height: wp('20%'), borderRadius: wp('5%'),
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center', marginBottom: hp('1.2%'),
  },
  detailTypePill: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.4%'), borderRadius: wp('4%'),
  },
  detailTypePillText: { fontSize: wp('3.2%'), fontWeight: '700', color: '#FFFFFF' },

  detailBody:  { paddingBottom: hp('2%') },
  detailTitle: { fontSize: wp('5%'), fontWeight: '800', color: '#111827', marginBottom: hp('1.5%') },

  detailMetaRow: { flexDirection: 'row', gap: wp('2%'), flexWrap: 'wrap', marginBottom: hp('1.5%') },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: '#F3F4F6', paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.5%'),
    borderRadius: wp('2%'),
  },
  metaChipText: { fontSize: wp('3%'), color: '#6B7280', fontWeight: '600' },

  detailSection:      { marginBottom: hp('1.5%') },
  detailSectionLabel: { fontSize: wp('3.3%'), fontWeight: '700', color: '#374151', marginBottom: hp('0.6%'), textTransform: 'uppercase', letterSpacing: 0.5 },
  detailDesc:         { fontSize: wp('3.8%'), color: '#4B5563', lineHeight: wp('6%') },

  sharedClassRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%') },
  sharedClassPill: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: '#E0F2FE', paddingHorizontal: wp('3%'), paddingVertical: hp('0.5%'), borderRadius: wp('3%'),
  },
  sharedClassText: { fontSize: wp('3.2%'), color: '#0369A1', fontWeight: '600' },

  detailActions:    { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2%'), marginBottom: hp('1.5%') },
  detailActionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.6%'), borderRadius: wp('3%'),
  },
  detailActionText: { fontSize: wp('3.8%'), fontWeight: '700' },

  shareToClassBtn:   { borderRadius: wp('3%'), overflow: 'hidden' },
  shareToClassInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.8%'),
  },
  shareToClassText: { flex: 1, textAlign: 'center', fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },

  shareHeader:       { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: hp('1.5%') },
  shareHeaderTitle:  { fontSize: wp('4.5%'), fontWeight: '700', color: '#111827' },
  shareResourceName: { fontSize: wp('3.3%'), color: '#6B7280', marginTop: hp('0.3%') },
  sharePickLabel:    { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151', marginBottom: hp('1%') },
  shareClassGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%'), marginBottom: hp('2.5%') },
  shareClassChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1%'),
    borderRadius: wp('3%'), backgroundColor: '#F9FAFB',
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  shareClassChipActive: { backgroundColor: '#38BDF8', borderColor: '#38BDF8' },
  shareClassText:       { fontSize: wp('3.5%'), color: '#374151', fontWeight: '500' },
  shareClassTextActive: { color: '#FFFFFF', fontWeight: '700' },
  emptyCircle: {
    width: wp('3.5%'), height: wp('3.5%'), borderRadius: wp('1.75%'),
    borderWidth: 1.5, borderColor: '#D1D5DB',
  },
  confirmShareBtn:   { borderRadius: wp('3%'), overflow: 'hidden' },
  confirmShareInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.8%'),
  },
  confirmShareText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },

  /* Add modal */
  addHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%'),
  },
  addHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  addHeaderIcon: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center',
  },
  addHeaderTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#111827' },
  addHeaderSub:   { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.2%') },

  addFieldLabel: { fontSize: wp('3.5%'), fontWeight: '700', color: '#374151', marginBottom: hp('0.8%'), marginTop: hp('1.2%') },

  typeGrid: { flexDirection: 'row', gap: wp('2.5%'), marginBottom: hp('0.5%') },
  typeCard: {
    flex: 1, alignItems: 'center', gap: hp('0.8%'),
    paddingVertical: hp('1.5%'), borderRadius: wp('3%'),
    borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB',
  },
  typeCardIcon: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  typeCardText: { fontSize: wp('3.2%'), color: '#6B7280', fontWeight: '600' },

  addInput: {
    backgroundColor: '#F9FAFB', borderRadius: wp('2.5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },
  addTextArea: { minHeight: hp('10%'), textAlignVertical: 'top' },

  addChipRow: { flexDirection: 'row', gap: wp('2%'), marginBottom: hp('0.5%') },
  addSubjectChip: {
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'), backgroundColor: '#F0F9FF',
    borderWidth: 1, borderColor: '#BAE6FD',
  },
  addSubjectChipActive:  { backgroundColor: '#38BDF8', borderColor: '#38BDF8' },
  addSubjectText:        { fontSize: wp('3.2%'), color: '#374151', fontWeight: '500' },
  addSubjectTextActive:  { color: '#FFFFFF', fontWeight: '700' },

  pickBtn: {
    alignItems: 'center', gap: hp('0.8%'),
    borderWidth: 1.5, borderColor: '#D1FAE5', borderStyle: 'dashed',
    borderRadius: wp('3%'), paddingVertical: hp('3%'),
    backgroundColor: '#F0FDF4',
  },
  pickBtnIconWrap: {
    width: wp('13%'), height: wp('13%'), borderRadius: wp('3%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
    marginBottom: hp('0.3%'),
  },
  pickBtnText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#059669' },
  pickBtnSub:  { fontSize: wp('3%'), color: '#9CA3AF' },

  pickedFileCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#F0FDF4', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#D1FAE5',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
  },
  pickedFileIcon: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
  },
  pickedFileName:   { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  pickedFileSize:   { fontSize: wp('3%'), color: '#6B7280', marginTop: hp('0.2%') },
  pickedFileRemove: { padding: wp('1%') },

  addSaveBtn:      { borderRadius: wp('3%'), overflow: 'hidden', marginTop: hp('2.5%') },
  addSaveBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.8%'),
  },
  addSaveBtnText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },

  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), marginTop: hp('1.5%'), paddingVertical: hp('1.6%'),
    borderRadius: wp('3%'), borderWidth: 1.5, borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  deleteBtnText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#EF4444' },
});
