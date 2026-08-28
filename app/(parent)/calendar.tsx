import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
  Modal, TextInput, Switch, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Notifications from 'expo-notifications';
import {
  Home, Mail, ArrowLeftRight, Settings as SettingsIcon, ChevronLeft, ChevronRight,
  Plus, X, Bell, Trash2, Clock, Check,
} from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe as subscribeChildren, type Child,
} from '../../data/childrenStore';
import {
  addEvent, removeEvent, getEvents, subscribe as subscribeEvents, type CalendarEvent,
} from '../../data/calendarEvents';
import { getExams, parseLocal } from '../../data/examsStore';
import { getCurrentHomework, getPastHomework } from '../../data/homeworkStore';

const TEAL = '#5EEAD4';
const TEAL_DARK = '#14B8A6';
const SELECTED = '#F0455F';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type Layer = 'exam' | 'homework' | 'personal';

type AgendaItem = {
  key: string;
  layer: Layer;
  title: string;
  date: string;   // 'YYYY-MM-DD'
  time: string;   // 'HH:mm'
  notes: string;
  color: string;
  event?: CalendarEvent;
};

const LAYER_COLORS: Record<Layer, string> = {
  exam: '#8B5CF6',
  homework: '#F59E0B',
  personal: TEAL_DARK,
};

const pad2 = (n: number) => n.toString().padStart(2, '0');
const toISO = (year: number, month: number, day: number) => `${year}-${pad2(month + 1)}-${pad2(day)}`;
const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
/** 'DD/MM/YYYY' → 'YYYY-MM-DD' */
const ukToISO = (uk: string) => {
  const [d, m, y] = uk.split('/');
  return `${y}-${m}-${d}`;
};

export default function ParentCalendarScreen() {
  const today = new Date();
  const todayISO = toISO(today.getFullYear(), today.getMonth(), today.getDate());

  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(todayISO);
  const [events, setEvents] = useState<CalendarEvent[]>(getEvents());

  const [layers, setLayers] = useState<Record<Layer, boolean>>({
    exam: true, homework: true, personal: true,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTime, setDraftTime] = useState('09:00');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftReminder, setDraftReminder] = useState(true);

  const refreshChild = useCallback(() => setChild(getActiveChild()), []);
  const refreshEvents = useCallback(() => setEvents(getEvents()), []);
  useEffect(() => subscribeChildren(refreshChild), [refreshChild]);
  useEffect(() => subscribeEvents(refreshEvents), [refreshEvents]);

  const grid = useMemo(() => buildGrid(year, month), [year, month]);
  const unread = 1;

  /* Everything on this child's calendar: exams, homework deadlines, parent events */
  const agenda = useMemo<AgendaItem[]>(() => {
    const items: AgendaItem[] = [];

    if (layers.exam) {
      getExams(child.id).timetable.forEach(e => {
        const d = parseLocal(e.startsAt);
        items.push({
          key: `exam-${e.id}`,
          layer: 'exam',
          title: `${e.code} ${e.title}`,
          date: toISO(d.getFullYear(), d.getMonth(), d.getDate()),
          time: `${pad2(d.getHours())}:${pad2(d.getMinutes())}`,
          notes: `${e.room} · Seat ${e.seat}`,
          color: LAYER_COLORS.exam,
        });
      });
    }

    if (layers.homework) {
      [...getCurrentHomework(child.id), ...getPastHomework(child.id)].forEach(h => {
        items.push({
          key: `hw-${h.id}`,
          layer: 'homework',
          title: `Homework due: ${h.name}`,
          date: ukToISO(h.dueDate),
          time: '00:00',
          notes: `${h.subject} · ${h.submission}`,
          color: LAYER_COLORS.homework,
        });
      });
    }

    if (layers.personal) {
      events
        .filter(e => e.childId === undefined || e.childId === child.id)
        .forEach(e => {
          items.push({
            key: `ev-${e.id}`,
            layer: 'personal',
            title: e.title,
            date: e.date,
            time: e.time,
            notes: e.notes,
            color: e.color,
            event: e,
          });
        });
    }

    return items;
  }, [child.id, events, layers]);

  const byDate = useMemo(() => {
    const map: Record<string, AgendaItem[]> = {};
    agenda.forEach(i => { (map[i.date] = map[i.date] ?? []).push(i); });
    return map;
  }, [agenda]);

  const dayItems = (byDate[selected] ?? []).sort((a, b) => a.time.localeCompare(b.time));

  const goPrev = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const goNext = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));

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
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(draftTime)) {
      Alert.alert('Invalid time', 'Use 24-hour HH:MM format (e.g. 09:30).');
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
      childId: child.id,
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
        {
          text: 'Delete', style: 'destructive', onPress: async () => {
            if (ev.notificationId) {
              try { await Notifications.cancelScheduledNotificationAsync(ev.notificationId); } catch {}
            }
            removeEvent(ev.id);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Teal header with angled base ── */}
      <LinearGradient colors={[TEAL, TEAL_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My Calendar</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(parent)/messages' as any)}
          >
            <Mail size={wp('7%')} color="#FFFFFF" />
            {unread > 0 && (
              <View style={styles.mailBadge}>
                <Text style={styles.mailBadgeText}>{unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.headerWedge} pointerEvents="none" />
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('5%') }}>
        {/* ── Child ── */}
        <View style={styles.childBlock}>
          <View style={styles.childAvatarRing}>
            <Image
              source={{ uri: childAvatars[child.id] ?? childAvatars.emma }}
              style={styles.childAvatar}
            />
          </View>
          <TouchableOpacity
            style={styles.childNameRow}
            activeOpacity={0.7}
            onPress={() => setSwitcherOpen(true)}
            disabled={children.length < 2}
          >
            <Text style={styles.childName}>{child.name}</Text>
            {children.length > 1 && (
              <ArrowLeftRight size={wp('5.5%')} color="#1F2937" strokeWidth={2.5} />
            )}
          </TouchableOpacity>
        </View>

        {/* ── Actions ── */}
        <View style={styles.topActions}>
          <TouchableOpacity style={styles.addEventBtn} activeOpacity={0.85} onPress={openAdd}>
            <Text style={styles.addEventText}>ADD EVENT</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gearBtn} activeOpacity={0.8} onPress={() => setSettingsOpen(true)}>
            <SettingsIcon size={wp('9%')} color={TEAL_DARK} />
          </TouchableOpacity>
        </View>

        {/* ── Calendar ── */}
        <View style={styles.calendarCard}>
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={goPrev} style={styles.monthArrow} hitSlop={10}>
              <ChevronLeft size={wp('5.5%')} color="#9CA3AF" />
            </TouchableOpacity>
            <Text style={styles.monthLabel}>{MONTH_NAMES[month]} {year}</Text>
            <TouchableOpacity onPress={goNext} style={styles.monthArrow} hitSlop={10}>
              <ChevronRight size={wp('5.5%')} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map(d => <Text key={d} style={styles.weekday}>{d}</Text>)}
          </View>

          <View style={styles.grid}>
            {grid.map((cell, i) => {
              const isSelected = cell.iso === selected;
              const isToday = cell.iso === todayISO;
              const hasItems = (byDate[cell.iso]?.length ?? 0) > 0;
              return (
                <TouchableOpacity
                  key={i}
                  style={styles.dayCell}
                  activeOpacity={0.7}
                  onPress={() => {
                    setSelected(cell.iso);
                    if (cell.outside) {
                      const [y, m] = cell.iso.split('-').map(Number);
                      setYear(y);
                      setMonth(m - 1);
                    }
                  }}
                >
                  <View style={[styles.dayInner, isSelected && styles.dayInnerSelected]}>
                    <Text style={[
                      styles.dayText,
                      cell.outside && styles.dayTextOutside,
                      isToday && !isSelected && styles.dayTextToday,
                      isSelected && styles.dayTextSelected,
                    ]}>
                      {cell.day}
                    </Text>
                  </View>
                  {hasItems && (
                    <View style={[styles.eventDot, isSelected && { backgroundColor: '#FFFFFF' }]} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── Selected day ── */}
        <View style={styles.eventsSection}>
          <Text style={styles.eventsTitle}>{formatLongDate(selected)}</Text>

          {dayItems.length === 0 ? (
            <View style={styles.emptyEvents}>
              <Bell size={wp('10%')} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>Nothing scheduled</Text>
              <Text style={styles.emptyText}>Tap “ADD EVENT” to schedule one.</Text>
            </View>
          ) : dayItems.map(item => (
            <View key={item.key} style={styles.eventCard}>
              <View style={[styles.eventBar, { backgroundColor: item.color }]} />
              <View style={styles.eventBody}>
                <Text style={styles.eventTitle}>{item.title}</Text>
                <View style={styles.eventMeta}>
                  <Clock size={wp('3.5%')} color="#6B7280" />
                  <Text style={styles.eventMetaText}>
                    {item.layer === 'homework' ? 'All day' : item.time}
                  </Text>
                  {item.event?.reminder && (
                    <>
                      <Bell size={wp('3.5%')} color={item.event.notificationId ? '#10B981' : '#9CA3AF'} />
                      <Text style={[
                        styles.eventMetaText,
                        { color: item.event.notificationId ? '#10B981' : '#9CA3AF' },
                      ]}>
                        {item.event.notificationId ? 'Reminder set' : 'Reminder off'}
                      </Text>
                    </>
                  )}
                </View>
                {item.notes.length > 0 && <Text style={styles.eventNotes}>{item.notes}</Text>}
              </View>
              {item.event && (
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.event!)}>
                  <Trash2 size={wp('4.5%')} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* ── Add event ── */}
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
              placeholder="e.g. Parents' evening"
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
                <Bell size={wp('5%')} color={TEAL_DARK} />
                <View>
                  <Text style={styles.reminderLabel}>Reminder</Text>
                  <Text style={styles.reminderSub}>Get an alert at the event time</Text>
                </View>
              </View>
              <Switch
                value={draftReminder}
                onValueChange={setDraftReminder}
                trackColor={{ false: '#E5E7EB', true: '#A7F3D0' }}
                thumbColor={draftReminder ? TEAL_DARK : '#9CA3AF'}
              />
            </View>

            <TouchableOpacity activeOpacity={0.85} onPress={handleSave}>
              <LinearGradient colors={[TEAL, TEAL_DARK]} style={styles.saveBtn}>
                <Plus size={wp('4.5%')} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save Event</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Calendar settings ── */}
      <Modal
        visible={settingsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSettingsOpen(false)}
      >
        <TouchableOpacity
          style={styles.centerBackdrop}
          activeOpacity={1}
          onPress={() => setSettingsOpen(false)}
        >
          <View style={styles.centerCard}>
            <Text style={styles.centerTitle}>Show on calendar</Text>
            {([
              ['exam', 'Exams'],
              ['homework', 'Homework deadlines'],
              ['personal', 'My events'],
            ] as [Layer, string][]).map(([key, label]) => (
              <View key={key} style={styles.settingRow}>
                <View style={[styles.settingDot, { backgroundColor: LAYER_COLORS[key] }]} />
                <Text style={styles.settingLabel}>{label}</Text>
                <Switch
                  value={layers[key]}
                  onValueChange={v => setLayers(l => ({ ...l, [key]: v }))}
                  trackColor={{ false: '#E5E7EB', true: '#A7F3D0' }}
                  thumbColor={layers[key] ? TEAL_DARK : '#9CA3AF'}
                />
              </View>
            ))}
            <TouchableOpacity
              style={styles.todayBtn}
              activeOpacity={0.85}
              onPress={() => {
                setYear(today.getFullYear());
                setMonth(today.getMonth());
                setSelected(todayISO);
                setSettingsOpen(false);
              }}
            >
              <Text style={styles.todayBtnText}>Jump to today</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── Child switcher ── */}
      <Modal
        visible={switcherOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSwitcherOpen(false)}
      >
        <TouchableOpacity
          style={styles.centerBackdrop}
          activeOpacity={1}
          onPress={() => setSwitcherOpen(false)}
        >
          <View style={styles.centerCard}>
            <Text style={styles.centerTitle}>Select child</Text>
            {children.map(c => {
              const active = c.id === child.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.switcherRow, active && styles.switcherRowActive]}
                  activeOpacity={0.8}
                  onPress={() => { setActiveChild(c.id); setSwitcherOpen(false); }}
                >
                  <Image
                    source={{ uri: childAvatars[c.id] ?? childAvatars.emma }}
                    style={styles.switcherAvatar}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.switcherName}>{c.name}</Text>
                    <Text style={styles.switcherGrade}>{c.grade}</Text>
                  </View>
                  {active && <Check size={wp('4.5%')} color={TEAL_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

/* ── Helpers ── */

type Cell = { day: number; iso: string; outside: boolean };

function buildGrid(year: number, month: number): Cell[] {
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = daysInMonth(year, month);
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const prevDays = daysInMonth(prevYear, prevMonth);
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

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
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getDay()];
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

    return await Notifications.scheduleNotificationAsync({
      content: { title: `📅 ${title}`, body: notes || 'Event reminder', sound: true },
      trigger: { type: 'date', date: fireDate } as any,
    });
  } catch {
    return null;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAGE_BG },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('2.5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerWedge: {
    position: 'absolute',
    left: -wp('10%'),
    right: -wp('10%'),
    bottom: -hp('1.4%'),
    height: hp('3%'),
    backgroundColor: PAGE_BG,
    transform: [{ rotate: '-1.6deg' }],
  },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#3A4A63',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%'), width: wp('11%'), alignItems: 'flex-end' },
  mailBadge: {
    position: 'absolute', top: -hp('0.3%'), right: -wp('0.5%'),
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '700' },

  /* Child */
  childBlock: { alignItems: 'center', paddingTop: hp('1.5%') },
  childAvatarRing: {
    width: wp('45%'), height: wp('45%'), borderRadius: wp('22.5%'),
    borderWidth: 4, borderColor: '#FFFFFF',
    overflow: 'hidden', backgroundColor: '#E5E7EB',
  },
  childAvatar: { width: '100%', height: '100%' },
  childNameRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    marginTop: hp('1.2%'),
  },
  childName: { fontSize: wp('6.5%'), color: '#1F2937', fontWeight: '500' },

  /* Actions */
  topActions: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: hp('3%'), gap: wp('14%'),
  },
  addEventBtn: {
    backgroundColor: TEAL_DARK,
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.6%'),
    borderRadius: wp('1.5%'),
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  addEventText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },
  gearBtn: { padding: wp('1.5%') },

  /* Calendar */
  calendarCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    borderRadius: wp('1.5%'),
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('3%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  monthRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: hp('2%'), paddingHorizontal: wp('3%'),
  },
  monthArrow: { padding: wp('1%') },
  monthLabel: { fontSize: wp('5.4%'), color: '#374151', fontWeight: '400' },

  weekRow: { flexDirection: 'row', marginBottom: hp('1%') },
  weekday: {
    flex: 1, textAlign: 'center',
    fontSize: wp('3.2%'), color: '#9CA3AF', fontWeight: '600', letterSpacing: 0.5,
  },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: `${100 / 7}%`, aspectRatio: 1,
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  dayInner: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  dayInnerSelected: { backgroundColor: SELECTED },
  dayText: { fontSize: wp('4.2%'), color: '#6B7280' },
  dayTextOutside: { color: '#D1D5DB' },
  dayTextToday: { color: TEAL_DARK, fontWeight: '700' },
  dayTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  eventDot: {
    position: 'absolute', bottom: hp('0.5%'),
    width: wp('1.5%'), height: wp('1.5%'), borderRadius: wp('0.75%'),
    backgroundColor: TEAL_DARK,
  },

  /* Selected day list */
  eventsSection: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%'), gap: hp('1.2%') },
  eventsTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  emptyEvents: { alignItems: 'center', paddingVertical: hp('4%'), gap: hp('0.5%') },
  emptyTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#6B7280', marginTop: hp('0.5%') },
  emptyText: { fontSize: wp('3.2%'), color: '#9CA3AF' },

  eventCard: {
    flexDirection: 'row', backgroundColor: '#FFFFFF',
    borderRadius: wp('2.5%'), overflow: 'hidden',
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
  deleteBtn: { paddingHorizontal: wp('3%'), justifyContent: 'center', alignItems: 'center' },

  /* Add-event sheet */
  modalRoot: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'),
    paddingHorizontal: wp('5%'), paddingTop: hp('1.5%'), paddingBottom: hp('4%'),
    gap: hp('1%'),
  },
  modalHandle: {
    width: wp('10%'), height: hp('0.5%'),
    backgroundColor: '#E5E7EB', borderRadius: wp('2%'),
    alignSelf: 'center', marginBottom: hp('1.5%'),
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#111827' },
  modalClose: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center',
  },
  modalDate: { fontSize: wp('3.5%'), color: TEAL_DARK, fontWeight: '600', marginBottom: hp('0.5%') },
  fieldLabel: { fontSize: wp('3.3%'), color: '#374151', fontWeight: '600', marginTop: hp('0.8%') },
  input: {
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('3%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1.2%'),
    fontSize: wp('3.8%'), color: '#111827', backgroundColor: '#FAFAFA',
  },
  inputMulti: { minHeight: hp('10%') },
  reminderRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#F0FDFA',
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('3%'), marginTop: hp('1%'),
  },
  reminderLabel: { fontSize: wp('3.8%'), color: '#111827', fontWeight: '700' },
  reminderSub: { fontSize: wp('3%'), color: '#6B7280' },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'),
    paddingVertical: hp('1.8%'), borderRadius: wp('3.5%'), marginTop: hp('1.5%'),
  },
  saveBtnText: { fontSize: wp('4.2%'), color: '#FFFFFF', fontWeight: '700' },

  /* Centre modals */
  centerBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('5%'),
  },
  centerCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('2.2%'),
  },
  centerTitle: { fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingVertical: hp('1.2%'),
  },
  settingDot: { width: wp('3%'), height: wp('3%'), borderRadius: wp('1.5%') },
  settingLabel: { flex: 1, fontSize: wp('4%'), color: '#1F2937' },
  todayBtn: {
    backgroundColor: TEAL_DARK, borderRadius: wp('2.5%'),
    paddingVertical: hp('1.5%'), alignItems: 'center', marginTop: hp('1%'),
  },
  todayBtnText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },

  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#E6FBF7', borderColor: TEAL_DARK },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
