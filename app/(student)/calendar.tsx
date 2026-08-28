import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, Switch, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Notifications from 'expo-notifications';
import {
  Home, Mail, Settings as SettingsIcon, ChevronLeft, ChevronRight,
  Plus, X, Bell, Trash2, Clock,
} from 'lucide-react-native';
import {
  addEvent, removeEvent, getEvents, subscribe, type CalendarEvent,
} from '../../data/calendarEvents';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function pad2(n: number) { return n.toString().padStart(2, '0'); }
function toISO(year: number, month: number, day: number) {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}
function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

export default function CalendarScreen() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(toISO(today.getFullYear(), today.getMonth(), today.getDate()));
  const [events, setEvents] = useState<CalendarEvent[]>(getEvents());

  // Add event modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTime, setDraftTime] = useState('09:00');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftReminder, setDraftReminder] = useState(true);

  const refresh = useCallback(() => setEvents(getEvents()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const grid = useMemo(() => buildGrid(year, month), [year, month]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach(e => { (map[e.date] = map[e.date] ?? []).push(e); });
    return map;
  }, [events]);

  const dayEvents = (eventsByDate[selected] ?? []).sort((a, b) => a.time.localeCompare(b.time));

  const goPrev = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const goNext = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const openAdd = () => {
    setDraftTitle('');
    setDraftTime('09:00');
    setDraftNotes('');
    setDraftReminder(true);
    setModalOpen(true);
  };

  const handleSave = async () => {
    const title = draftTitle.trim();
    if (!title) {
      Alert.alert('Missing title', 'Please give your event a title.');
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(draftTime)) {
      Alert.alert('Invalid time', 'Use HH:MM format (e.g. 09:30).');
      return;
    }

    let notificationId: string | null = null;
    if (draftReminder) {
      notificationId = await scheduleReminder(selected, draftTime, title, draftNotes);
    }

    addEvent({
      title,
      date: selected,
      time: draftTime,
      notes: draftNotes.trim(),
      reminder: draftReminder,
      notificationId,
    });

    setModalOpen(false);

    Alert.alert(
      'Event saved',
      draftReminder && notificationId
        ? 'Your event has been added and a reminder is set.'
        : draftReminder
          ? 'Your event has been added, but the reminder could not be scheduled (notifications permission denied).'
          : 'Your event has been added.',
    );
  };

  const handleDelete = (ev: CalendarEvent) => {
    Alert.alert(
      `Delete "${ev.title}"?`,
      'This will remove the event and cancel its reminder.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          if (ev.notificationId) {
            try { await Notifications.cancelScheduledNotificationAsync(ev.notificationId); } catch {}
          }
          removeEvent(ev.id);
        } },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#5EEAD4', '#14B8A6'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(student)')}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My Calendar</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(student)/messages')}
          >
            <Mail size={wp('6%')} color="#FFFFFF" />
            <View style={styles.mailBadge}>
              <Text style={styles.mailBadgeText}>1</Text>
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>
        {/* Top action row */}
        <View style={styles.topActions}>
          <TouchableOpacity style={styles.addEventBtn} activeOpacity={0.85} onPress={openAdd}>
            <Plus size={wp('4%')} color="#FFFFFF" />
            <Text style={styles.addEventText}>ADD EVENT</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gearBtn}
            activeOpacity={0.8}
            onPress={() => router.push({ pathname: '/settings' as any, params: { role: 'student' } })}
          >
            <SettingsIcon size={wp('8%')} color="#14B8A6" />
          </TouchableOpacity>
        </View>

        {/* Calendar card */}
        <View style={styles.calendarCard}>
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={goPrev} style={styles.monthArrow}>
              <ChevronLeft size={wp('5.5%')} color="#9CA3AF" />
            </TouchableOpacity>
            <Text style={styles.monthLabel}>{MONTH_NAMES[month]} {year}</Text>
            <TouchableOpacity onPress={goNext} style={styles.monthArrow}>
              <ChevronRight size={wp('5.5%')} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Weekday header */}
          <View style={styles.weekRow}>
            {WEEKDAYS.map(d => (
              <Text key={d} style={styles.weekday}>{d}</Text>
            ))}
          </View>

          {/* Date grid */}
          <View style={styles.grid}>
            {grid.map((cell, i) => {
              const iso = cell.iso;
              const isSelected = iso === selected;
              const isToday = iso === toISO(today.getFullYear(), today.getMonth(), today.getDate());
              const hasEvents = (eventsByDate[iso]?.length ?? 0) > 0;
              return (
                <TouchableOpacity
                  key={i}
                  style={styles.dayCell}
                  activeOpacity={0.7}
                  onPress={() => {
                    setSelected(iso);
                    if (cell.outside) {
                      // jump month if user taps a faded edge day
                      const d = new Date(iso);
                      setYear(d.getFullYear());
                      setMonth(d.getMonth());
                    }
                  }}
                >
                  <View style={[
                    styles.dayInner,
                    isSelected && styles.dayInnerSelected,
                  ]}>
                    <Text style={[
                      styles.dayText,
                      cell.outside && styles.dayTextOutside,
                      isToday && !isSelected && styles.dayTextToday,
                      isSelected && styles.dayTextSelected,
                    ]}>
                      {cell.day}
                    </Text>
                  </View>
                  {hasEvents && <View style={[styles.eventDot, isSelected && { backgroundColor: '#FFFFFF' }]} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Events for selected date */}
        <View style={styles.eventsSection}>
          <Text style={styles.eventsTitle}>
            Events on {formatLongDate(selected)}
          </Text>

          {dayEvents.length === 0 ? (
            <View style={styles.emptyEvents}>
              <Bell size={wp('10%')} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No events yet</Text>
              <Text style={styles.emptyText}>Tap “ADD EVENT” to schedule one.</Text>
            </View>
          ) : (
            dayEvents.map(ev => (
              <View key={ev.id} style={styles.eventCard}>
                <View style={[styles.eventBar, { backgroundColor: ev.color }]} />
                <View style={styles.eventBody}>
                  <Text style={styles.eventTitle}>{ev.title}</Text>
                  <View style={styles.eventMeta}>
                    <Clock size={wp('3.5%')} color="#6B7280" />
                    <Text style={styles.eventMetaText}>{ev.time}</Text>
                    {ev.reminder && (
                      <>
                        <Bell size={wp('3.5%')} color={ev.notificationId ? '#10B981' : '#9CA3AF'} />
                        <Text style={[styles.eventMetaText, { color: ev.notificationId ? '#10B981' : '#9CA3AF' }]}>
                          {ev.notificationId ? 'Reminder set' : 'Reminder off'}
                        </Text>
                      </>
                    )}
                  </View>
                  {ev.notes.length > 0 && <Text style={styles.eventNotes}>{ev.notes}</Text>}
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(ev)}>
                  <Trash2 size={wp('4.5%')} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Add Event modal */}
      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalRoot}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New event</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} style={styles.modalClose}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDate}>{formatLongDate(selected)}</Text>

            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              style={styles.input}
              value={draftTitle}
              onChangeText={setDraftTitle}
              placeholder="e.g. Mathematics revision"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.fieldLabel}>Time (24h)</Text>
            <TextInput
              style={styles.input}
              value={draftTime}
              onChangeText={setDraftTime}
              placeholder="HH:MM"
              placeholderTextColor="#9CA3AF"
              maxLength={5}
            />

            <Text style={styles.fieldLabel}>Notes</Text>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              value={draftNotes}
              onChangeText={setDraftNotes}
              placeholder="Optional details…"
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
            />

            <View style={styles.reminderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: wp('2%'), flex: 1 }}>
                <Bell size={wp('5%')} color="#14B8A6" />
                <View>
                  <Text style={styles.reminderLabel}>Reminder</Text>
                  <Text style={styles.reminderSub}>Get an alert at the event time</Text>
                </View>
              </View>
              <Switch
                value={draftReminder}
                onValueChange={setDraftReminder}
                trackColor={{ false: '#E5E7EB', true: '#A7F3D0' }}
                thumbColor={draftReminder ? '#14B8A6' : '#9CA3AF'}
              />
            </View>

            <TouchableOpacity activeOpacity={0.85} onPress={handleSave}>
              <LinearGradient colors={['#5EEAD4', '#14B8A6']} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save Event</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

/* ── Helpers ── */

type Cell = { day: number; iso: string; outside: boolean };

function buildGrid(year: number, month: number): Cell[] {
  const firstDay = new Date(year, month, 1).getDay(); // 0..6 (Sun..Sat)
  const totalDays = daysInMonth(year, month);
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const prevDays = daysInMonth(prevYear, prevMonth);
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear  = month === 11 ? year + 1 : year;

  const cells: Cell[] = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevDays - i;
    cells.push({ day: d, iso: toISO(prevYear, prevMonth, d), outside: true });
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ day: d, iso: toISO(year, month, d), outside: false });
  }
  while (cells.length % 7 !== 0) {
    const nextDay = cells.length - (firstDay + totalDays) + 1;
    cells.push({ day: nextDay, iso: toISO(nextYear, nextMonth, nextDay), outside: true });
  }
  return cells;
}

function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const dayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][date.getDay()];
  return `${dayName}, ${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

async function scheduleReminder(iso: string, time: string, title: string, notes: string): Promise<string | null> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    let granted = status === 'granted';
    if (!granted) {
      const req = await Notifications.requestPermissionsAsync();
      granted = req.status === 'granted';
    }
    if (!granted) return null;

    const [y, mo, d] = iso.split('-').map(Number);
    const [h, mi] = time.split(':').map(Number);
    const fireDate = new Date(y, mo - 1, d, h, mi, 0);
    if (fireDate.getTime() <= Date.now() + 5000) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: { title: `📅 ${title}`, body: notes || 'Event reminder', sound: true },
      trigger: { type: 'date', date: fireDate } as any,
    });
    return id;
  } catch {
    return null;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3.5%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: wp('4.5%'),
    height: wp('4.5%'),
    borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp('2.5%'),
    gap: wp('8%'),
  },
  addEventBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1.5%'),
    backgroundColor: '#14B8A6',
    paddingHorizontal: wp('6%'),
    paddingVertical: hp('1.5%'),
    borderRadius: wp('2%'),
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  addEventText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },
  gearBtn: { padding: wp('1.5%') },

  calendarCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    borderRadius: wp('3%'),
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('3%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.5%') },
  monthArrow: { padding: wp('1%') },
  monthLabel: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },

  weekRow: { flexDirection: 'row', marginBottom: hp('1%') },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: wp('3.2%'),
    color: '#9CA3AF',
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  dayInner: {
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: wp('5%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayInnerSelected: { backgroundColor: '#F87171' },
  dayText: { fontSize: wp('4%'), color: '#374151' },
  dayTextOutside: { color: '#D1D5DB' },
  dayTextToday: { color: '#14B8A6', fontWeight: '700' },
  dayTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  eventDot: {
    position: 'absolute',
    bottom: hp('0.6%'),
    width: wp('1.5%'),
    height: wp('1.5%'),
    borderRadius: wp('0.75%'),
    backgroundColor: '#14B8A6',
  },

  eventsSection: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%'), gap: hp('1.2%') },
  eventsTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },

  emptyEvents: { alignItems: 'center', paddingVertical: hp('4%'), gap: hp('0.5%') },
  emptyTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#6B7280', marginTop: hp('0.5%') },
  emptyText: { fontSize: wp('3.2%'), color: '#9CA3AF' },

  eventCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  eventBar: { width: wp('1.5%') },
  eventBody: { flex: 1, padding: hp('1.5%'), gap: hp('0.3%') },
  eventTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#111827' },
  eventMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('1.2%'), flexWrap: 'wrap', marginTop: hp('0.3%') },
  eventMetaText: { fontSize: wp('3.2%'), color: '#6B7280', marginRight: wp('2%') },
  eventNotes: { fontSize: wp('3.3%'), color: '#6B7280', marginTop: hp('0.4%') },
  deleteBtn: {
    paddingHorizontal: wp('3%'),
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalRoot: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: wp('6%'),
    borderTopRightRadius: wp('6%'),
    paddingHorizontal: wp('5%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('4%'),
    gap: hp('1%'),
  },
  modalHandle: {
    width: wp('10%'),
    height: hp('0.5%'),
    backgroundColor: '#E5E7EB',
    borderRadius: wp('2%'),
    alignSelf: 'center',
    marginBottom: hp('1.5%'),
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#111827' },
  modalClose: {
    width: wp('8%'),
    height: wp('8%'),
    borderRadius: wp('4%'),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalDate: { fontSize: wp('3.5%'), color: '#14B8A6', fontWeight: '600', marginBottom: hp('0.5%') },

  fieldLabel: { fontSize: wp('3.3%'), color: '#374151', fontWeight: '600', marginTop: hp('0.8%') },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1.2%'),
    fontSize: wp('3.8%'),
    color: '#111827',
    backgroundColor: '#FAFAFA',
  },
  inputMulti: { minHeight: hp('10%') },

  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDFA',
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1.2%'),
    borderRadius: wp('3%'),
    marginTop: hp('1%'),
  },
  reminderLabel: { fontSize: wp('3.8%'), color: '#111827', fontWeight: '700' },
  reminderSub: { fontSize: wp('3%'), color: '#6B7280' },

  saveBtn: {
    paddingVertical: hp('1.8%'),
    borderRadius: wp('3.5%'),
    alignItems: 'center',
    marginTop: hp('1.5%'),
  },
  saveBtnText: { fontSize: wp('4.2%'), color: '#FFFFFF', fontWeight: '700' },
});
