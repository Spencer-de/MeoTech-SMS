import { useState, useMemo } from 'react';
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
  X, Check, Trash2, Plus,
} from 'lucide-react-native';

type Resource = { id: number; name: string; category: string; isRoom: boolean };

type Booking = {
  id: number;
  resourceId: number;
  date: string;       // YYYY-MM-DD
  startHour: number;  // 7..18
  endHour: number;    // exclusive
  title: string;
};

const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

const INIT_CATEGORIES = ['Rooms', 'Minibus', 'Computer rooms'];

const INIT_RESOURCES: Resource[] = [
  { id: 1,  name: 'Minibus 1',       category: 'Minibus',        isRoom: false },
  { id: 2,  name: 'Minibus 2',       category: 'Minibus',        isRoom: false },
  { id: 3,  name: 'Computer Room 1', category: 'Computer rooms', isRoom: true  },
  { id: 4,  name: 'Computer Room 2', category: 'Computer rooms', isRoom: true  },
  { id: 5,  name: 'Computer Room 3', category: 'Computer rooms', isRoom: true  },
  { id: 6,  name: 'Computer Room 4', category: 'Computer rooms', isRoom: true  },
  { id: 7,  name: 'Main Hall',       category: 'Rooms',          isRoom: true  },
  { id: 8,  name: 'Language Room 1', category: 'Rooms',          isRoom: true  },
  { id: 9,  name: 'Language Room 2', category: 'Rooms',          isRoom: true  },
  { id: 10, name: 'Language Room 3', category: 'Rooms',          isRoom: true  },
  { id: 11, name: 'Language Room 4', category: 'Rooms',          isRoom: true  },
];

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function pad(n: number): string { return n.toString().padStart(2, '0'); }
function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
}
function formatHour(h: number): string {
  const suffix = h < 12 ? 'am' : 'pm';
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}${suffix}`;
}

export default function ResourceBookingScreen() {
  const [resources, setResources]   = useState<Resource[]>(INIT_RESOURCES);
  const [categories, setCategories] = useState<string[]>(INIT_CATEGORIES);
  const [bookings, setBookings]     = useState<Booking[]>([]);
  const unread = 1;

  /* Filter state */
  const [searchName, setSearchName]     = useState('');
  const [filtersOpen, setFiltersOpen]   = useState(false);
  const [category, setCategory]         = useState<string | null>(null);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);

  /* Date state */
  const [date, setDate] = useState(new Date());
  const dateIso = isoDate(date);
  const goPrevDate = () => setDate(d => { const n = new Date(d); n.setDate(n.getDate() - 1); return n; });
  const goNextDate = () => setDate(d => { const n = new Date(d); n.setDate(n.getDate() + 1); return n; });

  /* Modals */
  const [manageResourcesOpen, setManageResourcesOpen] = useState(false);
  const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false);
  const [bookingModal, setBookingModal] = useState<{ resourceId: number; hour: number } | null>(null);
  const [draftBookingTitle, setDraftBookingTitle] = useState('');

  /* Manage form drafts */
  const [resDraftName, setResDraftName] = useState('');
  const [resDraftIsRoom, setResDraftIsRoom] = useState(false);
  const [catDraftName, setCatDraftName] = useState('');

  /* Derived: visible resources */
  const visibleResources = useMemo(() => {
    const q = searchName.trim().toLowerCase();
    return resources.filter(r => {
      if (q && !r.name.toLowerCase().includes(q)) return false;
      if (category && r.category !== category) return false;
      return true;
    });
  }, [resources, searchName, category]);

  const todayBookings = useMemo(
    () => bookings.filter(b => b.date === dateIso),
    [bookings, dateIso],
  );

  const bookingAt = (resourceId: number, hour: number): Booking | undefined =>
    todayBookings.find(b => b.resourceId === resourceId && hour >= b.startHour && hour < b.endHour);

  /* Actions */
  const clearFilters = () => {
    setSearchName('');
    setCategory(null);
  };

  const openBookingFor = (resourceId: number, hour: number) => {
    const existing = bookingAt(resourceId, hour);
    if (existing) {
      Alert.alert(
        existing.title,
        `Booked ${formatHour(existing.startHour)}–${formatHour(existing.endHour)}.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => setBookings(prev => prev.filter(b => b.id !== existing.id)) },
        ],
      );
      return;
    }
    setDraftBookingTitle('');
    setBookingModal({ resourceId, hour });
  };

  const saveBooking = () => {
    if (!bookingModal) return;
    if (!draftBookingTitle.trim()) {
      Alert.alert('Title required', 'Enter a short label for this booking.');
      return;
    }
    const newB: Booking = {
      id: Date.now(),
      resourceId: bookingModal.resourceId,
      date: dateIso,
      startHour: bookingModal.hour,
      endHour: bookingModal.hour + 1,
      title: draftBookingTitle.trim(),
    };
    setBookings(prev => [...prev, newB]);
    setBookingModal(null);
  };

  const addResource = () => {
    if (!resDraftName.trim()) {
      Alert.alert('Name required', 'Enter a name for the resource.');
      return;
    }
    if (!category && categories.length === 0) {
      Alert.alert('No categories', 'Create a category first.');
      return;
    }
    const cat = category ?? categories[0];
    const r: Resource = {
      id: Date.now(),
      name: resDraftName.trim(),
      category: cat,
      isRoom: resDraftIsRoom,
    };
    setResources(prev => [...prev, r]);
    setResDraftName('');
    setResDraftIsRoom(false);
  };

  const removeResource = (id: number) => {
    Alert.alert('Remove resource?', 'It will be removed and any bookings for it deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          setResources(prev => prev.filter(r => r.id !== id));
          setBookings(prev => prev.filter(b => b.resourceId !== id));
        },
      },
    ]);
  };

  const addCategory = () => {
    const name = catDraftName.trim();
    if (!name) { Alert.alert('Name required', 'Enter a category name.'); return; }
    if (categories.includes(name)) { Alert.alert('Already exists', 'That category already exists.'); return; }
    setCategories(prev => [...prev, name]);
    setCatDraftName('');
  };

  const removeCategory = (name: string) => {
    const inUse = resources.some(r => r.category === name);
    if (inUse) {
      Alert.alert('In use', 'Move or remove resources in this category first.');
      return;
    }
    setCategories(prev => prev.filter(c => c !== name));
    if (category === name) setCategory(null);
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

      <Text style={styles.pageTitle}>Bookings</Text>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* Filters panel */}
        <View style={styles.filterCard}>
          <Text style={styles.fieldLabel}>Resource Name</Text>
          <View style={styles.searchRow}>
            <View style={styles.searchPill}>
              <TextInput
                style={styles.searchInput}
                value={searchName}
                onChangeText={setSearchName}
                placeholder=""
                placeholderTextColor="#9CA3AF"
              />
            </View>
            <TouchableOpacity
              style={styles.greenToggle}
              activeOpacity={0.8}
              onPress={() => setFiltersOpen(o => !o)}
            >
              {filtersOpen
                ? <ChevronUp   size={wp('5%')} color="#1F2937" />
                : <ChevronDown size={wp('5%')} color="#1F2937" />}
            </TouchableOpacity>
          </View>

          {filtersOpen && (
            <View style={{ marginTop: hp('1.5%') }}>
              <Text style={styles.fieldLabel}>Resource Category</Text>
              <TouchableOpacity
                style={styles.categoryPill}
                activeOpacity={0.8}
                onPress={() => setCategoryMenuOpen(true)}
              >
                <Text style={[styles.categoryText, !category && styles.categoryTextPlaceholder]}>
                  {category ?? 'Computer rooms'}
                </Text>
                <ChevronDown size={wp('4.5%')} color="#9CA3AF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                activeOpacity={0.85}
                onPress={clearFilters}
              >
                <Text style={styles.actionBtnText}>CLEAR FILTERS</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { marginTop: hp('1.5%') }]}
                activeOpacity={0.85}
                onPress={() => setManageResourcesOpen(true)}
              >
                <Text style={styles.actionBtnText}>MANAGE RESOURCES</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { marginTop: hp('1%') }]}
                activeOpacity={0.85}
                onPress={() => setManageCategoriesOpen(true)}
              >
                <Text style={styles.actionBtnText}>MANAGE CATEGORIES</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Date pager */}
        <View style={styles.datePager}>
          <TouchableOpacity onPress={goPrevDate} hitSlop={10}>
            <ChevronLeft size={wp('5.5%')} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.dateText}>{formatDate(date)}</Text>
          <TouchableOpacity onPress={goNextDate} hitSlop={10}>
            <ChevronRight size={wp('5.5%')} color="#1F2937" />
          </TouchableOpacity>
        </View>

        {/* Booking grid */}
        <View style={styles.gridWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              {/* Header rows */}
              <View style={styles.gridRow}>
                <View style={[styles.cell, styles.cellLeft, styles.cellHead]}>
                  <Text style={styles.cellHeadText}>Periods</Text>
                </View>
                <View style={[styles.cellSpan, styles.cellHead]}>
                  <Text style={[styles.cellHeadText, { color: '#6B7280', fontWeight: '500' }]}>No periods</Text>
                </View>
              </View>
              <View style={styles.gridRow}>
                <View style={[styles.cell, styles.cellLeft, styles.cellHead]}>
                  <Text style={styles.cellHeadText}>Hours</Text>
                </View>
                {HOURS.map(h => (
                  <View key={h} style={[styles.cell, styles.cellHead]}>
                    <Text style={styles.hourText}>{formatHour(h)}</Text>
                  </View>
                ))}
              </View>

              {/* Resource rows */}
              {visibleResources.map((r, rowIdx) => (
                <View key={r.id} style={styles.gridRow}>
                  <View style={[styles.cell, styles.cellLeft, rowIdx % 2 === 1 && styles.cellAlt]}>
                    <Text style={styles.resourceName}>{r.name}</Text>
                  </View>
                  {HOURS.map(h => {
                    const bk = bookingAt(r.id, h);
                    return (
                      <TouchableOpacity
                        key={h}
                        style={[styles.cell, rowIdx % 2 === 1 && styles.cellAlt]}
                        activeOpacity={0.7}
                        onPress={() => openBookingFor(r.id, h)}
                      >
                        {bk && h === bk.startHour && (
                          <View
                            style={[
                              styles.bookingBlock,
                              { width: (bk.endHour - bk.startHour) * wp('14%') - 4 },
                            ]}
                          >
                            <Text style={styles.bookingText} numberOfLines={1}>{bk.title}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}

              {visibleResources.length === 0 && (
                <View style={styles.emptyRow}>
                  <Text style={styles.emptyText}>No resources match your filters.</Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>

        {/* If there are bookings today, summarize them so the user can confirm time/date */}
        {todayBookings.length > 0 && (
          <View style={styles.summaryWrap}>
            <Text style={styles.summaryTitle}>Today's Bookings — {formatDate(date)}</Text>
            {todayBookings.map(b => {
              const r = resources.find(x => x.id === b.resourceId);
              return (
                <View key={b.id} style={styles.summaryRow}>
                  <View style={styles.summaryDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.summaryRoom}>{r?.name ?? 'Resource'}</Text>
                    <Text style={styles.summaryTime}>
                      {formatHour(b.startHour)} – {formatHour(b.endHour)} · {b.title}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setBookings(prev => prev.filter(x => x.id !== b.id))}>
                    <Trash2 size={wp('4.5%')} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Category bottom-sheet */}
      <Modal
        visible={categoryMenuOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCategoryMenuOpen(false)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setCategoryMenuOpen(false)}>
          <Pressable style={styles.sheetCard} onPress={() => { /* swallow */ }}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetArrows}>
                <ChevronUp   size={wp('5%')} color="#6B7280" />
                <ChevronDown size={wp('5%')} color="#6B7280" />
              </View>
              <TouchableOpacity onPress={() => setCategoryMenuOpen(false)} style={styles.sheetClose}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            {categories.map((c, i) => {
              const selected = category === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.sheetItem, i < categories.length - 1 && styles.sheetItemBorder]}
                  onPress={() => { setCategory(c); setCategoryMenuOpen(false); }}
                >
                  <View style={[styles.radio, selected && styles.radioActive]}>
                    {selected && <Check size={wp('3.5%')} color="#FFFFFF" />}
                  </View>
                  <Text style={[styles.sheetText, selected && styles.sheetTextActive]}>{c}</Text>
                </TouchableOpacity>
              );
            })}
            {category && (
              <TouchableOpacity
                style={styles.sheetClear}
                onPress={() => { setCategory(null); setCategoryMenuOpen(false); }}
              >
                <Text style={styles.sheetClearText}>Clear selection</Text>
              </TouchableOpacity>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Manage Resources modal */}
      <Modal
        visible={manageResourcesOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setManageResourcesOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setManageResourcesOpen(false)}>
          <Pressable style={styles.manageCard} onPress={() => { /* swallow */ }}>
            <View style={styles.manageHeader}>
              <Text style={styles.manageTitle}>MANAGE RESOURCES</Text>
              <TouchableOpacity onPress={() => setManageResourcesOpen(false)}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { marginTop: hp('1%') }]}>Resources</Text>
            <ScrollView style={styles.manageList} nestedScrollEnabled>
              {resources.length === 0 && (
                <Text style={styles.emptyText}>No resources yet.</Text>
              )}
              {resources.map((r, i) => (
                <View
                  key={r.id}
                  style={[styles.manageRow, i % 2 === 1 && styles.manageRowAlt]}
                >
                  <Text style={styles.manageRowText}>{r.name}</Text>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => removeResource(r.id)}>
                    <X size={wp('4%')} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Resource Name *</Text>
            <TextInput
              style={styles.bigInput}
              value={resDraftName}
              onChangeText={setResDraftName}
              placeholder=""
              multiline
            />

            <TouchableOpacity
              style={styles.checkRow}
              activeOpacity={0.7}
              onPress={() => setResDraftIsRoom(v => !v)}
            >
              <View style={[styles.checkBox, resDraftIsRoom && styles.checkBoxActive]}>
                {resDraftIsRoom && <Check size={wp('3.5%')} color="#FFFFFF" />}
              </View>
              <Text style={styles.checkLabel}>Is a room?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.bigGreenBtn} activeOpacity={0.85} onPress={addResource}>
              <Text style={styles.bigGreenText}>ADD RESOURCE</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Manage Categories modal */}
      <Modal
        visible={manageCategoriesOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setManageCategoriesOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setManageCategoriesOpen(false)}>
          <Pressable style={styles.manageCard} onPress={() => { /* swallow */ }}>
            <View style={styles.manageHeader}>
              <Text style={styles.manageTitle}>MANAGE CATEGORIES</Text>
              <TouchableOpacity onPress={() => setManageCategoriesOpen(false)}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { marginTop: hp('1%') }]}>Categories</Text>
            <ScrollView style={styles.manageList} nestedScrollEnabled>
              {categories.map((c, i) => (
                <View key={c} style={[styles.manageRow, i % 2 === 1 && styles.manageRowAlt]}>
                  <Text style={styles.manageRowText}>{c}</Text>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => removeCategory(c)}>
                    <X size={wp('4%')} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Category Name *</Text>
            <TextInput
              style={styles.bigInput}
              value={catDraftName}
              onChangeText={setCatDraftName}
              placeholder=""
            />

            <TouchableOpacity style={styles.bigGreenBtn} activeOpacity={0.85} onPress={addCategory}>
              <Text style={styles.bigGreenText}>ADD CATEGORY</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Booking creation modal */}
      <Modal
        visible={bookingModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setBookingModal(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setBookingModal(null)}>
          <Pressable style={styles.bookCard} onPress={() => { /* swallow */ }}>
            <Text style={styles.manageTitle}>New booking</Text>
            {bookingModal && (
              <>
                <Text style={styles.bookMeta}>
                  {resources.find(r => r.id === bookingModal.resourceId)?.name}
                </Text>
                <Text style={styles.bookMetaSub}>
                  {formatDate(date)} · {formatHour(bookingModal.hour)} – {formatHour(bookingModal.hour + 1)}
                </Text>
              </>
            )}
            <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Title</Text>
            <TextInput
              style={styles.input}
              value={draftBookingTitle}
              onChangeText={setDraftBookingTitle}
              placeholder="e.g. ICT class with Form 2A"
              placeholderTextColor="#9CA3AF"
            />
            <View style={styles.bookBtnRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setBookingModal(null)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={saveBooking}>
                <Plus size={wp('4%')} color="#FFFFFF" />
                <Text style={styles.confirmBtnText}>Book</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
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
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  pageTitle: {
    fontSize: wp('5.5%'), color: '#1F2937', fontWeight: '500',
    textAlign: 'center', paddingVertical: hp('1.5%'),
  },

  /* Filter card */
  filterCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    borderRadius: wp('3%'),
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  fieldLabel: { fontSize: wp('3.6%'), color: '#1F2937', fontWeight: '500', marginBottom: hp('0.8%') },

  searchRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  searchPill: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  searchInput: { fontSize: wp('4%'), color: '#1F2937', padding: 0, minHeight: hp('2.5%') },
  greenToggle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#BBF7D0',
    justifyContent: 'center', alignItems: 'center',
  },

  categoryPill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  categoryText: { fontSize: wp('4%'), color: '#1F2937' },
  categoryTextPlaceholder: { color: '#9CA3AF' },

  actionBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('1.5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingVertical: hp('1.5%'),
    alignItems: 'center',
    marginTop: hp('1.5%'),
  },
  actionBtnText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '700', letterSpacing: 0.5 },

  /* Date pager */
  datePager: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('5%'), paddingVertical: hp('2.5%'),
  },
  dateText: { fontSize: wp('4.5%'), color: '#38BDF8', fontWeight: '600' },

  /* Grid */
  gridWrap: { marginHorizontal: wp('0%'), backgroundColor: '#FFFFFF' },
  gridRow: { flexDirection: 'row' },
  cell: {
    width: wp('14%'),
    height: hp('6%'),
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    paddingHorizontal: wp('1%'),
    backgroundColor: '#FFFFFF',
  },
  cellLeft: { width: wp('30%') },
  cellAlt: { backgroundColor: '#F0F4FF' },
  cellHead: { backgroundColor: '#F3F4F6' },
  cellHeadText: { fontSize: wp('3.5%'), color: '#1F2937', fontWeight: '700' },
  cellSpan: {
    flex: 1,
    minWidth: wp('60%'),
    height: hp('6%'),
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    paddingHorizontal: wp('3%'),
    backgroundColor: '#F3F4F6',
  },
  hourText: { fontSize: wp('3.3%'), color: '#374151' },
  resourceName: { fontSize: wp('3.5%'), color: '#1F2937', fontWeight: '700' },

  bookingBlock: {
    position: 'absolute',
    left: 2, top: hp('0.8%'),
    height: hp('4.4%'),
    borderRadius: wp('1.5%'),
    backgroundColor: '#38BDF8',
    justifyContent: 'center',
    paddingHorizontal: wp('2%'),
  },
  bookingText: { fontSize: wp('3%'), color: '#FFFFFF', fontWeight: '700' },

  emptyRow: { padding: hp('3%'), alignItems: 'center' },
  emptyText: { fontSize: wp('3.6%'), color: '#9CA3AF' },

  /* Today summary */
  summaryWrap: {
    marginHorizontal: wp('4%'), marginTop: hp('2%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    padding: wp('4%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  summaryTitle: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700', marginBottom: hp('1%') },
  summaryRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingVertical: hp('0.8%'),
  },
  summaryDot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#38BDF8' },
  summaryRoom: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '700' },
  summaryTime: { fontSize: wp('3.3%'), color: '#6B7280', marginTop: hp('0.2%') },

  /* Category bottom sheet */
  sheetBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: '#F3F4F6',
    borderTopLeftRadius: wp('4%'), borderTopRightRadius: wp('4%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('2%'),
    paddingBottom: hp('4%'),
  },
  sheetHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: hp('1.5%'),
  },
  sheetArrows: { flexDirection: 'row', gap: wp('3%') },
  sheetClose: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: 'rgba(0,0,0,0.06)',
    justifyContent: 'center', alignItems: 'center',
  },
  sheetItem: {
    flexDirection: 'row', alignItems: 'center', gap: wp('4%'),
    paddingVertical: hp('1.8%'), paddingHorizontal: wp('2%'),
  },
  sheetItemBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.06)' },
  radio: {
    width: wp('6%'), height: wp('6%'), borderRadius: wp('3%'),
    borderWidth: 2, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  radioActive: { borderColor: '#2563EB', backgroundColor: '#2563EB' },
  sheetText: { fontSize: wp('4.5%'), color: '#374151' },
  sheetTextActive: { color: '#1F2937', fontWeight: '700' },
  sheetClear: {
    marginTop: hp('1%'), alignItems: 'center',
    paddingVertical: hp('1.2%'),
  },
  sheetClearText: { fontSize: wp('3.8%'), color: '#EF4444', fontWeight: '700' },

  /* Manage modal */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  manageCard: {
    width: '100%', maxHeight: hp('85%'),
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    padding: wp('5%'),
  },
  manageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  manageTitle: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700', letterSpacing: 0.5 },
  manageList: {
    maxHeight: hp('25%'),
    backgroundColor: '#FFFFFF',
    borderRadius: wp('2%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.8%'),
  },
  manageRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.4%'),
    backgroundColor: '#FFFFFF',
  },
  manageRowAlt: { backgroundColor: '#F0F4FF' },
  manageRowText: { flex: 1, fontSize: wp('3.8%'), color: '#1F2937' },
  deleteBtn: {
    width: wp('9%'), height: wp('8%'), borderRadius: wp('1.5%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
  },

  bigInput: {
    minHeight: hp('10%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    fontSize: wp('4%'), color: '#1F2937',
    backgroundColor: '#FFFFFF',
    textAlignVertical: 'top',
    marginTop: hp('0.4%'),
  },
  checkRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    marginTop: hp('1.5%'),
  },
  checkBox: {
    width: wp('5%'), height: wp('5%'), borderRadius: wp('1%'),
    borderWidth: 1.5, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  checkBoxActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
  checkLabel: { fontSize: wp('3.8%'), color: '#374151' },

  bigGreenBtn: {
    backgroundColor: '#86EFAC',
    paddingVertical: hp('1.8%'),
    borderRadius: wp('2%'),
    alignItems: 'center',
    marginTop: hp('2%'),
  },
  bigGreenText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 1 },

  /* Booking creation modal */
  bookCard: {
    width: '100%', backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'), padding: wp('5%'),
  },
  bookMeta: { fontSize: wp('4.5%'), color: '#1F2937', fontWeight: '700', marginTop: hp('1%') },
  bookMetaSub: { fontSize: wp('3.5%'), color: '#6B7280', marginTop: hp('0.4%') },
  input: {
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.4%'),
    fontSize: wp('4%'), color: '#1F2937',
    backgroundColor: '#FAFAFA',
  },
  bookBtnRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2%') },
  cancelBtn: {
    flex: 1, backgroundColor: '#F3F4F6',
    paddingVertical: hp('1.5%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: wp('3.8%'), color: '#374151', fontWeight: '600' },
  confirmBtn: {
    flex: 1, backgroundColor: '#10B981',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'),
    paddingVertical: hp('1.5%'), borderRadius: wp('2%'),
  },
  confirmBtnText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },
});
