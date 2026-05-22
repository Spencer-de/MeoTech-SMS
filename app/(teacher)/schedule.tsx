import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Calendar, AlertTriangle, CheckCircle2,
  Edit3, Clock, MapPin, Users, ChevronDown, ChevronUp,
  Plus, Trash2,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import {
  ClassItem, getClasses, updateClass, addClass, deleteClass, subscribe,
  findConflicts, TIME_SLOTS, DAYS, CLASS_NAMES, SUBJECTS,
} from '../../data/teacherSchedule';

type NewSchedule = {
  name: string; subject: string; days: string[];
  startTime: string; endTime: string; room: string; students: string;
};

const BLANK: NewSchedule = {
  name: CLASS_NAMES[0], subject: SUBJECTS[0], days: [],
  startTime: '07:30', endTime: '09:00', room: '', students: '30',
};

export default function ScheduleScreen() {
  const [classes, setClasses]       = useState<ClassItem[]>(getClasses());
  const [conflicts, setConflicts]   = useState<Set<number>>(new Set());
  const [editing, setEditing]       = useState<ClassItem | null>(null);
  const [showTimeModal, setShowTimeModal] = useState<'start' | 'end' | null>(null);
  const [filter, setFilter]         = useState<'all' | 'conflicts'>('all');

  // create modal
  const [creating, setCreating]         = useState(false);
  const [newSched, setNewSched]         = useState<NewSchedule>(BLANK);
  const [showCreateTime, setShowCreateTime] = useState<'start' | 'end' | null>(null);

  // Sync with store on mount and whenever store updates
  const refresh = useCallback(() => {
    const fresh = getClasses();
    setClasses([...fresh]);
    setConflicts(findConflicts(fresh));
  }, []);

  useEffect(() => {
    refresh();
    return subscribe(refresh);
  }, [refresh]);

  const conflictCount = conflicts.size;
  const displayed = filter === 'conflicts'
    ? classes.filter(c => conflicts.has(c.id))
    : classes;

  // ── Edit helpers ────────────────────────────────────────────────────

  const openEdit = (cls: ClassItem) => setEditing({ ...cls });

  const toggleDay = (day: string) => {
    if (!editing) return;
    const days = editing.days.includes(day)
      ? editing.days.filter(d => d !== day)
      : [...editing.days, day];
    setEditing({ ...editing, days });
  };

  const saveEdit = () => {
    if (!editing) return;
    if (!editing.days.length) {
      Alert.alert('No Days Selected', 'Please select at least one day.');
      return;
    }
    // Check for new conflicts before saving
    const preview = getClasses().map(c => c.id === editing.id ? editing : c);
    const newConflicts = findConflicts(preview);
    if (newConflicts.has(editing.id)) {
      Alert.alert(
        'Time Conflict Detected',
        'This schedule overlaps with another class. Do you still want to save?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Save Anyway', style: 'destructive', onPress: () => commitEdit() },
        ]
      );
    } else {
      commitEdit();
    }
  };

  const commitEdit = () => {
    if (!editing) return;
    updateClass(editing.id, {
      days:      editing.days,
      startTime: editing.startTime,
      endTime:   editing.endTime,
      room:      editing.room,
    });
    setEditing(null);
    Alert.alert('Saved', 'Schedule updated successfully.');
  };

  const confirmDelete = (cls: ClassItem) => {
    Alert.alert(
      'Remove Class',
      `Remove ${cls.name} – ${cls.subject} from your schedule?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => deleteClass(cls.id) },
      ]
    );
  };

  // ── Create helpers ───────────────────────────────────────────────────

  const toggleCreateDay = (day: string) => {
    setNewSched(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day],
    }));
  };

  const saveCreate = () => {
    if (!newSched.days.length) { Alert.alert('No Days', 'Please select at least one day.'); return; }
    if (!newSched.room.trim()) { Alert.alert('No Room', 'Please enter a room number.'); return; }
    const preview: ClassItem[] = [
      ...getClasses(),
      {
        id: -1, name: newSched.name, subject: newSched.subject,
        days: newSched.days, startTime: newSched.startTime, endTime: newSched.endTime,
        room: newSched.room, students: parseInt(newSched.students) || 0,
        avgGrade: 'N/A', color: '#059669', gradientColors: ['#059669', '#047857'],
      },
    ];
    const newConflicts = findConflicts(preview);
    const proceed = () => {
      addClass({
        name: newSched.name, subject: newSched.subject, days: newSched.days,
        startTime: newSched.startTime, endTime: newSched.endTime,
        room: newSched.room, students: parseInt(newSched.students) || 0,
      });
      setCreating(false);
      setNewSched(BLANK);
      setShowCreateTime(null);
      Alert.alert('Created', `${newSched.name} – ${newSched.subject} added to your schedule.`);
    };
    if (newConflicts.has(-1)) {
      Alert.alert(
        'Time Conflict',
        'This class overlaps with an existing one. Add anyway?',
        [{ text: 'Cancel', style: 'cancel' }, { text: 'Add Anyway', style: 'destructive', onPress: proceed }]
      );
    } else {
      proceed();
    }
  };

  // ── Render ───────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Calendar size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.headerTitle}>My Schedule</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => { setNewSched(BLANK); setCreating(true); }}>
            <Plus size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{classes.length}</Text>
            <Text style={styles.statLabel}>Classes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNum}>
              {[...new Set(classes.flatMap(c => c.days))].length}
            </Text>
            <Text style={styles.statLabel}>Active Days</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={[styles.statNum, conflictCount > 0 && styles.conflictNum]}>
              {conflictCount}
            </Text>
            <Text style={styles.statLabel}>Conflicts</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Conflict banner */}
      {conflictCount > 0 && (
        <View style={styles.conflictBanner}>
          <AlertTriangle size={wp('4%')} color="#DC2626" />
          <Text style={styles.conflictBannerText}>
            {conflictCount} class{conflictCount > 1 ? 'es have' : ' has'} a time conflict. Tap Edit to resolve.
          </Text>
        </View>
      )}

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All ({classes.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'conflicts' && styles.filterTabConflict]}
          onPress={() => setFilter('conflicts')}
        >
          <Text style={[styles.filterText, filter === 'conflicts' && styles.filterTextConflict]}>
            Conflicts ({conflictCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Class list */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {displayed.length === 0 && (
          <View style={styles.emptyState}>
            <CheckCircle2 size={wp('12%')} color="#D1FAE5" />
            <Text style={styles.emptyText}>No conflicts found!</Text>
            <Text style={styles.emptySubText}>Your schedule is clear.</Text>
          </View>
        )}

        {displayed.map(cls => {
          const hasConflict = conflicts.has(cls.id);
          return (
            <Card
              key={cls.id}
              style={[
                styles.classCard,
                { borderLeftColor: hasConflict ? '#DC2626' : cls.color, borderLeftWidth: wp('1.2%') },
              ]}
            >
              <View style={styles.classRow}>
                <View style={[styles.classIconWrap, { backgroundColor: `${cls.color}18` }]}>
                  <Users size={wp('5%')} color={cls.color} />
                </View>
                <View style={styles.classInfo}>
                  <View style={styles.classTitleRow}>
                    <Text style={styles.className}>{cls.name}</Text>
                    {hasConflict && (
                      <View style={styles.conflictPill}>
                        <AlertTriangle size={wp('2.8%')} color="#DC2626" />
                        <Text style={styles.conflictPillText}>Conflict</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.classSubject}>{cls.subject}</Text>

                  <View style={styles.metaGrid}>
                    <View style={styles.metaItem}>
                      <Clock size={wp('3%')} color="#6B7280" />
                      <Text style={styles.metaText}>{cls.startTime} – {cls.endTime}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <MapPin size={wp('3%')} color="#6B7280" />
                      <Text style={styles.metaText}>{cls.room}</Text>
                    </View>
                  </View>

                  {/* Day chips */}
                  <View style={styles.dayChips}>
                    {DAYS.map(d => (
                      <View
                        key={d}
                        style={[
                          styles.dayChip,
                          cls.days.includes(d)
                            ? { backgroundColor: hasConflict ? '#FEE2E2' : `${cls.color}18` }
                            : styles.dayChipOff,
                        ]}
                      >
                        <Text style={[
                          styles.dayChipText,
                          cls.days.includes(d)
                            ? { color: hasConflict ? '#DC2626' : cls.color }
                            : styles.dayChipTextOff,
                        ]}>
                          {d}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={[styles.editBtn, { backgroundColor: `${cls.color}18` }]}
                    onPress={() => openEdit(cls)}
                  >
                    <Edit3 size={wp('4%')} color={cls.color} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => confirmDelete(cls)}
                  >
                    <Trash2 size={wp('4%')} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            </Card>
          );
        })}
        <View style={{ height: hp('4%') }} />
      </ScrollView>

      {/* ── Create Modal ── */}
      <Modal visible={creating} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>New Class Schedule</Text>

              {/* Class name */}
              <Text style={styles.fieldLabel}>Class</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
                {CLASS_NAMES.map(n => (
                  <TouchableOpacity
                    key={n}
                    style={[styles.selectorChip, newSched.name === n && styles.selectorChipActive]}
                    onPress={() => setNewSched(prev => ({ ...prev, name: n }))}
                  >
                    <Text style={[styles.selectorChipText, newSched.name === n && styles.selectorChipTextActive]}>{n}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Subject */}
              <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Subject</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
                {SUBJECTS.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.selectorChip, newSched.subject === s && styles.selectorChipActive]}
                    onPress={() => setNewSched(prev => ({ ...prev, subject: s }))}
                  >
                    <Text style={[styles.selectorChipText, newSched.subject === s && styles.selectorChipTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Days */}
              <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Class Days</Text>
              <View style={styles.dayRow}>
                {DAYS.map(d => {
                  const active = newSched.days.includes(d);
                  return (
                    <TouchableOpacity
                      key={d}
                      style={[styles.modalDayChip, active && styles.modalDayChipActive]}
                      onPress={() => toggleCreateDay(d)}
                    >
                      <Text style={[styles.modalDayText, active && styles.modalDayTextActive]}>{d}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Times */}
              <View style={styles.timeRow}>
                <View style={styles.timeCol}>
                  <Text style={styles.fieldLabel}>Start Time</Text>
                  <TouchableOpacity
                    style={styles.timeBtn}
                    onPress={() => setShowCreateTime(showCreateTime === 'start' ? null : 'start')}
                  >
                    <Clock size={wp('4%')} color="#059669" />
                    <Text style={styles.timeBtnText}>{newSched.startTime}</Text>
                    {showCreateTime === 'start' ? <ChevronUp size={wp('4%')} color="#6B7280" /> : <ChevronDown size={wp('4%')} color="#6B7280" />}
                  </TouchableOpacity>
                  {showCreateTime === 'start' && (
                    <ScrollView style={styles.timeDropdown} nestedScrollEnabled>
                      {TIME_SLOTS.map(t => (
                        <TouchableOpacity
                          key={t}
                          style={[styles.timeOption, newSched.startTime === t && styles.timeOptionActive]}
                          onPress={() => { setNewSched(p => ({ ...p, startTime: t })); setShowCreateTime(null); }}
                        >
                          <Text style={[styles.timeOptionText, newSched.startTime === t && styles.timeOptionTextActive]}>{t}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
                <View style={styles.timeCol}>
                  <Text style={styles.fieldLabel}>End Time</Text>
                  <TouchableOpacity
                    style={styles.timeBtn}
                    onPress={() => setShowCreateTime(showCreateTime === 'end' ? null : 'end')}
                  >
                    <Clock size={wp('4%')} color="#059669" />
                    <Text style={styles.timeBtnText}>{newSched.endTime}</Text>
                    {showCreateTime === 'end' ? <ChevronUp size={wp('4%')} color="#6B7280" /> : <ChevronDown size={wp('4%')} color="#6B7280" />}
                  </TouchableOpacity>
                  {showCreateTime === 'end' && (
                    <ScrollView style={styles.timeDropdown} nestedScrollEnabled>
                      {TIME_SLOTS.map(t => (
                        <TouchableOpacity
                          key={t}
                          style={[styles.timeOption, newSched.endTime === t && styles.timeOptionActive]}
                          onPress={() => { setNewSched(p => ({ ...p, endTime: t })); setShowCreateTime(null); }}
                        >
                          <Text style={[styles.timeOptionText, newSched.endTime === t && styles.timeOptionTextActive]}>{t}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              </View>

              {/* Room & Students */}
              <View style={styles.timeRow}>
                <View style={styles.timeCol}>
                  <Text style={styles.fieldLabel}>Room</Text>
                  <TextInput
                    style={styles.roomInput}
                    value={newSched.room}
                    onChangeText={v => setNewSched(p => ({ ...p, room: v }))}
                    placeholder="e.g. Room 8"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View style={styles.timeCol}>
                  <Text style={styles.fieldLabel}>No. of Students</Text>
                  <TextInput
                    style={styles.roomInput}
                    value={newSched.students}
                    onChangeText={v => setNewSched(p => ({ ...p, students: v }))}
                    placeholder="e.g. 35"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={3}
                  />
                </View>
              </View>

              {/* Buttons */}
              <View style={styles.modalBtns}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => { setCreating(false); setNewSched(BLANK); setShowCreateTime(null); }}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={saveCreate}>
                  <LinearGradient colors={['#059669', '#047857']} style={styles.saveBtnInner}>
                    <Text style={styles.saveBtnText}>Add to Schedule</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              <View style={{ height: hp('2%') }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── Edit Modal ── */}
      <Modal visible={!!editing} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>
              Edit Schedule — {editing?.name}
            </Text>

            {/* Days */}
            <Text style={styles.fieldLabel}>Class Days</Text>
            <View style={styles.dayRow}>
              {DAYS.map(d => {
                const active = editing?.days.includes(d) ?? false;
                return (
                  <TouchableOpacity
                    key={d}
                    style={[styles.modalDayChip, active && styles.modalDayChipActive]}
                    onPress={() => toggleDay(d)}
                  >
                    <Text style={[styles.modalDayText, active && styles.modalDayTextActive]}>{d}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Times */}
            <View style={styles.timeRow}>
              <View style={styles.timeCol}>
                <Text style={styles.fieldLabel}>Start Time</Text>
                <TouchableOpacity
                  style={styles.timeBtn}
                  onPress={() => setShowTimeModal(showTimeModal === 'start' ? null : 'start')}
                >
                  <Clock size={wp('4%')} color="#059669" />
                  <Text style={styles.timeBtnText}>{editing?.startTime}</Text>
                  {showTimeModal === 'start'
                    ? <ChevronUp size={wp('4%')} color="#6B7280" />
                    : <ChevronDown size={wp('4%')} color="#6B7280" />}
                </TouchableOpacity>
                {showTimeModal === 'start' && (
                  <ScrollView style={styles.timeDropdown} nestedScrollEnabled>
                    {TIME_SLOTS.map(t => (
                      <TouchableOpacity
                        key={t}
                        style={[styles.timeOption, editing?.startTime === t && styles.timeOptionActive]}
                        onPress={() => { setEditing(prev => prev ? { ...prev, startTime: t } : prev); setShowTimeModal(null); }}
                      >
                        <Text style={[styles.timeOptionText, editing?.startTime === t && styles.timeOptionTextActive]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              <View style={styles.timeCol}>
                <Text style={styles.fieldLabel}>End Time</Text>
                <TouchableOpacity
                  style={styles.timeBtn}
                  onPress={() => setShowTimeModal(showTimeModal === 'end' ? null : 'end')}
                >
                  <Clock size={wp('4%')} color="#059669" />
                  <Text style={styles.timeBtnText}>{editing?.endTime}</Text>
                  {showTimeModal === 'end'
                    ? <ChevronUp size={wp('4%')} color="#6B7280" />
                    : <ChevronDown size={wp('4%')} color="#6B7280" />}
                </TouchableOpacity>
                {showTimeModal === 'end' && (
                  <ScrollView style={styles.timeDropdown} nestedScrollEnabled>
                    {TIME_SLOTS.map(t => (
                      <TouchableOpacity
                        key={t}
                        style={[styles.timeOption, editing?.endTime === t && styles.timeOptionActive]}
                        onPress={() => { setEditing(prev => prev ? { ...prev, endTime: t } : prev); setShowTimeModal(null); }}
                      >
                        <Text style={[styles.timeOptionText, editing?.endTime === t && styles.timeOptionTextActive]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            </View>

            {/* Room */}
            <Text style={styles.fieldLabel}>Room</Text>
            <TextInput
              style={styles.roomInput}
              value={editing?.room ?? ''}
              onChangeText={v => setEditing(prev => prev ? { ...prev, room: v } : prev)}
              placeholder="e.g. Room 8"
              placeholderTextColor="#9CA3AF"
            />

            {/* Buttons */}
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => { setEditing(null); setShowTimeModal(null); }}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveEdit}>
                <LinearGradient colors={['#059669', '#047857']} style={styles.saveBtnInner}>
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  /* Header */
  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  addBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: wp('3%'), paddingVertical: hp('1.5%'),
  },
  statCard: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: 'rgba(255,255,255,0.3)' },
  statNum: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  conflictNum: { color: '#FCA5A5' },
  statLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  /* Conflict Banner */
  conflictBanner: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    backgroundColor: '#FEE2E2', paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    borderBottomWidth: 1, borderBottomColor: '#FECACA',
  },
  conflictBannerText: { flex: 1, fontSize: wp('3.3%'), color: '#DC2626', fontWeight: '600' },

  /* Filter */
  filterRow: {
    flexDirection: 'row', backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#E5E7EB',
  },
  filterTab: {
    flex: 1, alignItems: 'center', paddingVertical: hp('1.5%'),
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  filterTabActive: { borderBottomColor: '#059669' },
  filterTabConflict: { borderBottomColor: '#DC2626' },
  filterText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  filterTextActive: { color: '#059669', fontWeight: '700' },
  filterTextConflict: { color: '#DC2626', fontWeight: '700' },

  /* List */
  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },

  emptyState: { alignItems: 'center', paddingTop: hp('8%'), gap: hp('1%') },
  emptyText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937' },
  emptySubText: { fontSize: wp('3.5%'), color: '#6B7280' },

  classCard: { marginBottom: hp('1.2%'), padding: hp('1.5%'), borderRadius: wp('4%') },
  classRow: { flexDirection: 'row', gap: wp('3%') },
  classIconWrap: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('2.8%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  classInfo: { flex: 1 },
  classTitleRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.2%') },
  className: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  conflictPill: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1%'),
    backgroundColor: '#FEE2E2', paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'),
    borderRadius: wp('2%'),
  },
  conflictPillText: { fontSize: wp('2.8%'), color: '#DC2626', fontWeight: '700' },
  classSubject: { fontSize: wp('3.2%'), color: '#6B7280', marginBottom: hp('0.8%') },

  metaGrid: { flexDirection: 'row', gap: wp('4%'), marginBottom: hp('0.8%') },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  metaText: { fontSize: wp('3%'), color: '#6B7280' },

  dayChips: { flexDirection: 'row', gap: wp('1.5%') },
  dayChip: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  dayChipOff: { backgroundColor: '#F3F4F6' },
  dayChipText: { fontSize: wp('2.8%'), fontWeight: '700' },
  dayChipTextOff: { color: '#9CA3AF' },

  cardActions: { gap: hp('0.8%'), alignSelf: 'flex-start', flexShrink: 0 },
  editBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  deleteBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center',
  },

  /* Modal */
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'),
    paddingHorizontal: wp('5%'), paddingTop: hp('1%'), paddingBottom: hp('4%'),
  },
  modalHandle: {
    width: wp('12%'), height: hp('0.5%'), borderRadius: wp('2%'),
    backgroundColor: '#E5E7EB', alignSelf: 'center', marginBottom: hp('2%'),
  },
  modalTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('2%') },

  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '700', color: '#374151', marginBottom: hp('0.8%') },

  dayRow: { flexDirection: 'row', gap: wp('2%'), marginBottom: hp('2%') },
  modalDayChip: {
    flex: 1, alignItems: 'center', paddingVertical: hp('1%'),
    borderRadius: wp('3%'), backgroundColor: '#F3F4F6',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  modalDayChipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  modalDayText: { fontSize: wp('3.2%'), fontWeight: '700', color: '#6B7280' },
  modalDayTextActive: { color: '#FFFFFF' },

  timeRow: { flexDirection: 'row', gap: wp('4%'), marginBottom: hp('2%') },
  timeCol: { flex: 1 },
  timeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#D1FAE5',
    borderRadius: wp('3%'), paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
  },
  timeBtnText: { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  timeDropdown: {
    maxHeight: hp('20%'), backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D1FAE5', borderRadius: wp('3%'),
    marginTop: hp('0.5%'),
  },
  timeOption: { paddingHorizontal: wp('4%'), paddingVertical: hp('1%') },
  timeOptionActive: { backgroundColor: '#D1FAE5' },
  timeOptionText: { fontSize: wp('3.5%'), color: '#374151' },
  timeOptionTextActive: { color: '#059669', fontWeight: '700' },

  roomInput: {
    backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#D1FAE5',
    borderRadius: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
    fontSize: wp('3.8%'), color: '#1F2937', marginBottom: hp('2.5%'),
  },

  /* Create modal selectors */
  selectorRow: { flexDirection: 'row', gap: wp('2%'), paddingBottom: hp('0.5%') },
  selectorChip: {
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.7%'),
    borderRadius: wp('5%'), backgroundColor: '#F0FDF4',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  selectorChipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  selectorChipText: { fontSize: wp('3.2%'), color: '#374151', fontWeight: '500' },
  selectorChipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  modalBtns: { flexDirection: 'row', gap: wp('3%') },
  cancelBtn: {
    flex: 1, alignItems: 'center', paddingVertical: hp('1.8%'),
    borderRadius: wp('3%'), backgroundColor: '#F3F4F6',
  },
  cancelBtnText: { fontSize: wp('4%'), fontWeight: '600', color: '#374151' },
  saveBtn: { flex: 2, borderRadius: wp('3%'), overflow: 'hidden' },
  saveBtnInner: {
    paddingVertical: hp('1.8%'), alignItems: 'center', justifyContent: 'center',
  },
  saveBtnText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },
});
