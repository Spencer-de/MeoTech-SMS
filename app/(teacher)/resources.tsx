import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Modal, TextInput, Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, BookOpen, FileText, Download, Link, Video, Plus,
  X, ChevronRight, Share2, Send, CheckCircle, Clock, User,
  UploadCloud, FolderOpen, Layers, Trash2,
} from 'lucide-react-native';

const FILTERS  = ['All', 'Documents', 'Videos', 'Links'];
const TYPES    = ['Documents', 'Videos', 'Links'];
const SUBJECTS = ['Mathematics', 'English Language', 'Integrated Science', 'Social Studies', 'RME', 'Creative Arts', 'ICT'];
const CLASSES  = ['Primary 4A', 'Primary 5A', 'Primary 6A', 'JHS 1', 'JHS 2', 'JHS 3'];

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

const FILTER_ICONS: Record<string, typeof FileText> = {
  All: Layers, Documents: FileText, Videos: Video, Links: Link,
};

const initialResources: Resource[] = [
  {
    id: 1, title: 'Fractions & Decimals Cheat Sheet', type: 'Documents',
    subject: 'Mathematics', size: '1.2 MB', date: 'Apr 18',
    description: 'A comprehensive cheat sheet covering fractions, decimals, and their conversions. Ideal for Primary 4–6 students preparing for end-of-term assessments.',
    icon: FileText, color: '#059669', bg: '#D1FAE5', sharedWith: ['Primary 4A'],
  },
  {
    id: 2, title: 'States of Matter – Visual Guide', type: 'Videos',
    subject: 'Integrated Science', size: '45 MB', date: 'Apr 17',
    description: 'An animated video explaining solids, liquids, and gases with real-world examples from Ghana. Duration: 12 minutes.',
    icon: Video, color: '#3B82F6', bg: '#DBEAFE', sharedWith: [],
  },
  {
    id: 3, title: 'Ghana Map & Regions PDF', type: 'Documents',
    subject: 'Social Studies', size: '800 KB', date: 'Apr 16',
    description: 'Full-colour map of Ghana showing all 16 regions, regional capitals, and major rivers. Printable A4 format.',
    icon: FileText, color: '#EF4444', bg: '#FEE2E2', sharedWith: ['JHS 1', 'JHS 2'],
  },
  {
    id: 4, title: 'GES Math Curriculum Link', type: 'Links',
    subject: 'Mathematics', size: 'Online', date: 'Apr 15',
    description: 'Official GES curriculum link for Mathematics B4–B9. Contains all strands, sub-strands, indicators, and content standards.',
    icon: Link, color: '#8B5CF6', bg: '#EDE9FE', sharedWith: [],
  },
  {
    id: 5, title: 'Comprehension Passages PDF', type: 'Documents',
    subject: 'English Language', size: '2.1 MB', date: 'Apr 14',
    description: 'A collection of 10 comprehension passages with questions and model answers. Suitable for JHS 1–3.',
    icon: FileText, color: '#F59E0B', bg: '#FEF3C7', sharedWith: ['JHS 1'],
  },
  {
    id: 6, title: 'Creative Arts – Tie & Dye', type: 'Videos',
    subject: 'Creative Arts', size: '120 MB', date: 'Apr 13',
    description: 'Step-by-step tutorial video on traditional Ghanaian tie and dye techniques. Duration: 28 minutes.',
    icon: Video, color: '#10B981', bg: '#D1FAE5', sharedWith: [],
  },
];

export default function ResourcesScreen() {
  const [resources, setResources]       = useState<Resource[]>(initialResources);
  const [activeFilter, setActiveFilter] = useState('All');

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

  const filtered = activeFilter === 'All' ? resources : resources.filter(r => r.type === activeFilter);
  const counts: Record<string, number> = {
    All: resources.length,
    Documents: resources.filter(r => r.type === 'Documents').length,
    Videos:    resources.filter(r => r.type === 'Videos').length,
    Links:     resources.filter(r => r.type === 'Links').length,
  };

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
    } catch {
      // dismissed
    }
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
    const newResource: Resource = {
      id: Date.now(),
      title: newTitle.trim(),
      type: newType,
      subject: newSubject,
      size: newType === 'Links' ? 'Online' : (pickedFile?.size ?? 'Unknown'),
      date: 'Today',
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
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerIconWrap}>
              <BookOpen size={wp('5.5%')} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Resources</Text>
              <Text style={styles.headerSub}>Teaching materials library</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
            <Plus size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { label: 'Total', value: resources.length, Icon: Layers, color: '#FFFFFF' },
            { label: 'Docs',  value: counts.Documents,  Icon: FileText, color: '#D1FAE5' },
            { label: 'Videos',value: counts.Videos,     Icon: Video,    color: '#BFDBFE' },
            { label: 'Links', value: counts.Links,      Icon: Link,     color: '#DDD6FE' },
          ].map(({ label, value, Icon, color }, i, arr) => (
            <View key={label} style={styles.statItem}>
              <View style={[styles.statIconWrap, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Icon size={wp('3.8%')} color={color} />
              </View>
              <Text style={styles.statNum}>{value}</Text>
              <Text style={styles.statLabel}>{label}</Text>
              {i < arr.length - 1 && <View style={styles.statDivider} />}
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* ── Filter Tabs ── */}
      <View style={styles.filterWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {FILTERS.map(f => {
            const FilterIcon = FILTER_ICONS[f];
            const isActive = activeFilter === f;
            const meta = TYPE_META[f];
            const activeColor = f === 'All' ? '#059669' : meta?.color ?? '#059669';
            const activeBg   = f === 'All' ? '#D1FAE5'  : meta?.bg   ?? '#D1FAE5';
            return (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, isActive && { backgroundColor: activeColor, borderColor: activeColor }]}
                onPress={() => setActiveFilter(f)}
              >
                <FilterIcon size={wp('3.8%')} color={isActive ? '#FFFFFF' : (meta?.color ?? '#059669')} />
                <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>{f}</Text>
                <View style={[styles.filterBadge, isActive ? { backgroundColor: 'rgba(255,255,255,0.3)' } : { backgroundColor: activeBg }]}>
                  <Text style={[styles.filterBadgeText, isActive && { color: '#FFFFFF' }]}>{counts[f]}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Resource List ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <BookOpen size={wp('10%')} color="#D1FAE5" />
            </View>
            <Text style={styles.emptyTitle}>No {activeFilter === 'All' ? '' : activeFilter} Yet</Text>
            <Text style={styles.emptySubtitle}>Tap the + button to add your first resource</Text>
          </View>
        )}

        {filtered.map(r => {
          const TypeIcon = r.icon;
          return (
            <TouchableOpacity key={r.id} activeOpacity={0.88} onPress={() => openDetail(r)}>
              <View style={[styles.resourceCard, { borderLeftColor: r.color }]}>
                {/* Icon */}
                <View style={[styles.resourceIconWrap, { backgroundColor: r.bg }]}>
                  <TypeIcon size={wp('5.5%')} color={r.color} />
                </View>

                {/* Content */}
                <View style={styles.resourceContent}>
                  <Text style={styles.resourceTitle} numberOfLines={2}>{r.title}</Text>

                  <View style={styles.resourceMetaRow}>
                    <View style={[styles.subjectPill, { backgroundColor: `${r.color}18` }]}>
                      <Text style={[styles.subjectPillText, { color: r.color }]}>{r.subject}</Text>
                    </View>
                    <Text style={styles.dotSep}>·</Text>
                    <Text style={styles.resourceMeta}>{r.size}</Text>
                    <Text style={styles.dotSep}>·</Text>
                    <Text style={styles.resourceMeta}>{r.date}</Text>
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

                {/* Actions */}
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
        })}

        <View style={{ height: hp('4%') }} />
      </ScrollView>

      {/* ── Detail Modal ── */}
      <Modal visible={showDetail} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            {selected && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Coloured header banner */}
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

                  {/* Meta chips */}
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

                  {/* Description */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionLabel}>About this resource</Text>
                    <Text style={styles.detailDesc}>{selected.description}</Text>
                  </View>

                  {/* Shared with */}
                  {selected.sharedWith.length > 0 && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionLabel}>Shared with</Text>
                      <View style={styles.sharedClassRow}>
                        {selected.sharedWith.map(cls => (
                          <View key={cls} style={styles.sharedClassPill}>
                            <CheckCircle size={wp('3%')} color="#059669" />
                            <Text style={styles.sharedClassText}>{cls}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* Action buttons */}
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

                  {/* Share to class */}
                  <TouchableOpacity style={styles.shareToClassBtn} onPress={() => openShare(selected)}>
                    <LinearGradient colors={['#059669', '#047857']} style={styles.shareToClassInner}>
                      <Send size={wp('4.5%')} color="#FFFFFF" />
                      <Text style={styles.shareToClassText}>Share to Class</Text>
                      <ChevronRight size={wp('4.5%')} color="#FFFFFF" />
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Delete */}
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
              <LinearGradient colors={['#059669', '#047857']} style={styles.confirmShareInner}>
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
              {/* Modal header */}
              <View style={styles.addHeader}>
                <View style={styles.addHeaderLeft}>
                  <View style={styles.addHeaderIcon}>
                    <Plus size={wp('4.5%')} color="#059669" />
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

              {/* Type selector */}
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

              {/* Title */}
              <Text style={styles.addFieldLabel}>Title</Text>
              <TextInput
                style={styles.addInput}
                placeholder="e.g. Algebra Worksheet"
                placeholderTextColor="#9CA3AF"
                value={newTitle}
                onChangeText={setNewTitle}
              />

              {/* Subject */}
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

              {/* File picker — Documents */}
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

              {/* File picker — Videos */}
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

              {/* Link URL */}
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

              {/* Description */}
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
                <LinearGradient colors={['#059669', '#047857']} style={styles.addSaveBtnInner}>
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

/* ── Styles ── */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  /* Header */
  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  headerIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },
  addBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },

  /* Stats */
  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp('3%'), paddingVertical: hp('1.5%'),
  },
  statItem: {
    flex: 1, alignItems: 'center', gap: hp('0.3%'), position: 'relative',
  },
  statIconWrap: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.3%'),
  },
  statNum:     { fontSize: wp('4.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel:   { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.8)' },
  statDivider: { position: 'absolute', right: 0, top: '15%', width: 1, height: '70%', backgroundColor: 'rgba(255,255,255,0.3)' },

  /* Filter */
  filterWrapper: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  filterScroll:  { paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'), gap: wp('2.5%') },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.9%'),
    borderRadius: wp('5%'), backgroundColor: '#F9FAFB',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  filterChipText:       { fontSize: wp('3.3%'), color: '#6B7280', fontWeight: '600' },
  filterChipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  filterBadge: {
    paddingHorizontal: wp('1.8%'), paddingVertical: hp('0.15%'),
    borderRadius: wp('3%'), minWidth: wp('5%'), alignItems: 'center',
  },
  filterBadgeText: { fontSize: wp('2.8%'), color: '#059669', fontWeight: '700' },

  /* Resource cards */
  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2%'), gap: hp('1.3%') },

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
  resourceTitle:   { fontSize: wp('3.8%'), fontWeight: '700', color: '#111827', lineHeight: wp('5.5%') },
  resourceMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: wp('1%') },
  subjectPill:     { paddingHorizontal: wp('2%'), paddingVertical: hp('0.15%'), borderRadius: wp('2%') },
  subjectPillText: { fontSize: wp('2.8%'), fontWeight: '700' },
  dotSep:          { fontSize: wp('2.8%'), color: '#D1D5DB' },
  resourceMeta:    { fontSize: wp('2.8%'), color: '#9CA3AF', fontWeight: '500' },
  sharedRow:       { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  sharedDot:       { width: wp('1.8%'), height: wp('1.8%'), borderRadius: wp('1%'), backgroundColor: '#059669' },
  sharedText:      { fontSize: wp('2.8%'), color: '#059669', fontWeight: '600' },

  cardActions:    { alignItems: 'center', gap: hp('0.6%') },
  actionIconBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },

  /* Empty state */
  emptyState: { alignItems: 'center', paddingVertical: hp('8%'), gap: hp('1.5%') },
  emptyIconWrap: {
    width: wp('20%'), height: wp('20%'), borderRadius: wp('10%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
    marginBottom: hp('1%'),
  },
  emptyTitle:    { fontSize: wp('4.5%'), fontWeight: '700', color: '#374151' },
  emptySubtitle: { fontSize: wp('3.5%'), color: '#9CA3AF', textAlign: 'center' },

  /* Modal base */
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

  /* Detail modal */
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
    backgroundColor: '#D1FAE5', paddingHorizontal: wp('3%'), paddingVertical: hp('0.5%'), borderRadius: wp('3%'),
  },
  sharedClassText: { fontSize: wp('3.2%'), color: '#059669', fontWeight: '600' },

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

  /* Share modal */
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
  shareClassChipActive: { backgroundColor: '#059669', borderColor: '#059669' },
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
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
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
    borderRadius: wp('5%'), backgroundColor: '#F0FDF4',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  addSubjectChipActive:  { backgroundColor: '#059669', borderColor: '#059669' },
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
