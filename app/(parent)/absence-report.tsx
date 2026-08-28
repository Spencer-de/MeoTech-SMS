import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Image, Modal, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Calendar, type DateData } from 'react-native-calendars';
import * as DocumentPicker from 'expo-document-picker';
import {
  Home, Mail, CalendarDays, Paperclip, ArrowLeftRight, X, Check,
} from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe, addAbsence, type Child,
} from '../../data/childrenStore';
import { addAbsenceReport, type AbsenceAttachment } from '../../data/absenceStore';

const PURPLE = '#8B5CF6';
const PURPLE_DARK = '#7C3AED';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
const MERIDIEMS = ['AM', 'PM'] as const;

type Meridiem = (typeof MERIDIEMS)[number];
type Slot = 'from' | 'to';

type DateTimeValue = {
  /** 'YYYY-MM-DD' */
  date: string;
  hour: number;
  minute: string;
  meridiem: Meridiem;
};

const todayISO = () => new Date().toISOString().slice(0, 10);

/** 'YYYY-MM-DD' → 'Fri, 28 Aug 2026' */
const prettyDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getDay()];
  return `${dow}, ${d} ${MONTHS[m - 1]} ${y}`;
};

const formatValue = (v: DateTimeValue) =>
  `${prettyDate(v.date)} · ${String(v.hour).padStart(2, '0')}:${v.minute} ${v.meridiem}`;

const timeLabel = (v: DateTimeValue) =>
  `${String(v.hour).padStart(2, '0')}:${v.minute} ${v.meridiem}`;

/** Comparable timestamp so we can validate To >= From */
const toTimestamp = (v: DateTimeValue) => {
  const [y, m, d] = v.date.split('-').map(Number);
  const hour24 = v.meridiem === 'AM'
    ? (v.hour === 12 ? 0 : v.hour)
    : (v.hour === 12 ? 12 : v.hour + 12);
  return new Date(y, m - 1, d, hour24, Number(v.minute)).getTime();
};

const defaultValue = (): DateTimeValue => ({
  date: todayISO(), hour: 8, minute: '00', meridiem: 'AM',
});

export default function AbsenceReportScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());

  const [from, setFrom]       = useState<DateTimeValue | null>(null);
  const [to, setTo]           = useState<DateTimeValue | null>(null);
  const [reason, setReason]   = useState('');
  const [files, setFiles]     = useState<AbsenceAttachment[]>([]);

  const [pickerSlot, setPickerSlot]   = useState<Slot | null>(null);
  const [draft, setDraft]             = useState<DateTimeValue>(defaultValue());
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));

  const openPicker = (slot: Slot) => {
    const current = slot === 'from' ? from : to;
    // Opening "To" with no value yet starts from whatever "From" holds
    setDraft(current ?? (slot === 'to' && from ? { ...from } : defaultValue()));
    setPickerSlot(slot);
  };

  const confirmPicker = () => {
    if (pickerSlot === 'from') {
      setFrom(draft);
      // Keep the range valid: bump "To" forward if it now sits before "From"
      if (to && toTimestamp(to) < toTimestamp(draft)) setTo(draft);
    } else if (pickerSlot === 'to') {
      setTo(draft);
    }
    setPickerSlot(null);
  };

  const pickFiles = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (res.canceled) return;
      const picked: AbsenceAttachment[] = res.assets.map(a => ({
        name: a.name,
        uri: a.uri,
        size: a.size ?? undefined,
        mimeType: a.mimeType ?? undefined,
      }));
      setFiles(prev => {
        const existing = new Set(prev.map(f => f.uri));
        return [...prev, ...picked.filter(f => !existing.has(f.uri))];
      });
    } catch {
      Alert.alert('Attachment Failed', 'Could not open the file picker. Please try again.');
    }
  };

  const removeFile = (uri: string) => setFiles(prev => prev.filter(f => f.uri !== uri));

  const resetForm = () => {
    setFrom(null);
    setTo(null);
    setReason('');
    setFiles([]);
  };

  const handleCancel = () => {
    resetForm();
    goHome();
  };

  const handleSend = () => {
    if (!from) {
      Alert.alert('Missing Start', 'Please select the start date and time.');
      return;
    }
    if (!to) {
      Alert.alert('Missing End', 'Please select the end date and time.');
      return;
    }
    if (toTimestamp(to) < toTimestamp(from)) {
      Alert.alert('Invalid Range', 'The end date and time must be after the start.');
      return;
    }
    if (!reason.trim()) {
      Alert.alert('Missing Reason', 'Please give a reason for the absence.');
      return;
    }

    addAbsenceReport({
      childId: child.id,
      childName: child.name,
      fromDate: from.date,
      fromTime: timeLabel(from),
      toDate: to.date,
      toTime: timeLabel(to),
      reason: reason.trim(),
      attachments: files,
    });

    const range = from.date === to.date
      ? prettyDate(from.date)
      : `${prettyDate(from.date)} – ${prettyDate(to.date)}`;
    addAbsence(child.id, { date: range, reason: reason.trim() });

    Alert.alert(
      'Absence Reported',
      `The school has been notified about ${child.name.split(' ')[0]}'s absence.`,
      [{ text: 'OK', onPress: () => { resetForm(); goHome(); } }],
    );
  };

  const markedDates = useMemo(
    () => ({ [draft.date]: { selected: true, selectedColor: PURPLE } }),
    [draft.date],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* ── Purple header ── */}
        <LinearGradient colors={[PURPLE, PURPLE_DARK] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
              <Home size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Absence report</Text>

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
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: hp('5%') }}
          keyboardShouldPersistTaps="handled"
        >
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

          {/* ── Form card ── */}
          <View style={styles.card}>
            <Text style={styles.label}>From <Text style={styles.required}>*</Text></Text>
            <TouchableOpacity
              style={styles.dateField}
              activeOpacity={0.8}
              onPress={() => openPicker('from')}
            >
              <Text style={[styles.dateText, !from && styles.datePlaceholder]}>
                {from ? formatValue(from) : 'Select start date and time'}
              </Text>
              <CalendarDays size={wp('5%')} color="#60A5FA" />
            </TouchableOpacity>

            <Text style={styles.label}>To <Text style={styles.required}>*</Text></Text>
            <TouchableOpacity
              style={styles.dateField}
              activeOpacity={0.8}
              onPress={() => openPicker('to')}
            >
              <Text style={[styles.dateText, !to && styles.datePlaceholder]}>
                {to ? formatValue(to) : 'Select end date and time'}
              </Text>
              <CalendarDays size={wp('5%')} color="#60A5FA" />
            </TouchableOpacity>

            <Text style={styles.label}>Reason for Absence <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.reasonInput}
              value={reason}
              onChangeText={setReason}
              placeholder="Describe the reason for the absence…"
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
            />

            <View style={styles.divider} />

            {/* Attachments */}
            <TouchableOpacity style={styles.attachRow} activeOpacity={0.7} onPress={pickFiles}>
              <Paperclip size={wp('8%')} color="#9CA3AF" strokeWidth={1.8} />
              <Text style={styles.attachHint}>
                {files.length === 0 ? 'Attach a file (optional)' : `${files.length} file${files.length > 1 ? 's' : ''} attached`}
              </Text>
            </TouchableOpacity>

            {files.length > 0 && (
              <View style={styles.fileList}>
                {files.map(f => (
                  <View key={f.uri} style={styles.fileChip}>
                    <Text style={styles.fileChipText} numberOfLines={1}>{f.name}</Text>
                    <TouchableOpacity onPress={() => removeFile(f.uri)} hitSlop={8}>
                      <X size={wp('3.8%')} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Actions */}
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.sendBtn} activeOpacity={0.85} onPress={handleSend}>
                <Text style={styles.sendBtnText}>SEND</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} activeOpacity={0.85} onPress={handleCancel}>
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Date + time picker ── */}
      <Modal
        visible={pickerSlot !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerSlot(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.pickerCard}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>
                {pickerSlot === 'from' ? 'Start date & time' : 'End date & time'}
              </Text>
              <TouchableOpacity onPress={() => setPickerSlot(null)} hitSlop={8}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Calendar
                current={draft.date}
                onDayPress={(d: DateData) => setDraft(v => ({ ...v, date: d.dateString }))}
                markedDates={markedDates}
                hideExtraDays
                enableSwipeMonths
                theme={{
                  todayTextColor: PURPLE,
                  arrowColor: PURPLE,
                  selectedDayBackgroundColor: PURPLE,
                  selectedDayTextColor: '#FFFFFF',
                  textDayFontWeight: '500',
                  textMonthFontWeight: '700',
                  textDayFontSize: wp('3.4%'),
                  textMonthFontSize: wp('3.8%'),
                  textDayHeaderFontSize: wp('2.9%'),
                }}
              />

              <Text style={styles.pickerSectionLabel}>Time</Text>
              <View style={styles.timeRow}>
                <TimeColumn
                  data={HOURS.map(String)}
                  selected={String(draft.hour)}
                  onSelect={v => setDraft(d => ({ ...d, hour: Number(v) }))}
                />
                <Text style={styles.timeColon}>:</Text>
                <TimeColumn
                  data={MINUTES}
                  selected={draft.minute}
                  onSelect={v => setDraft(d => ({ ...d, minute: v }))}
                />
                <View style={styles.meridiemCol}>
                  {MERIDIEMS.map(m => {
                    const active = draft.meridiem === m;
                    return (
                      <TouchableOpacity
                        key={m}
                        style={[styles.meridiemBtn, active && styles.meridiemBtnActive]}
                        activeOpacity={0.8}
                        onPress={() => setDraft(d => ({ ...d, meridiem: m }))}
                      >
                        <Text style={[styles.meridiemText, active && styles.meridiemTextActive]}>{m}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <Text style={styles.pickerPreview}>{formatValue(draft)}</Text>
            </ScrollView>

            <TouchableOpacity style={styles.pickerConfirm} activeOpacity={0.85} onPress={confirmPicker}>
              <Check size={wp('4.5%')} color="#FFFFFF" />
              <Text style={styles.pickerConfirmText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Child switcher ── */}
      <Modal
        visible={switcherOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSwitcherOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setSwitcherOpen(false)}
        >
          <View style={styles.switcherCard}>
            <Text style={styles.pickerTitle}>Select child</Text>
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
                  {active && <Check size={wp('4.5%')} color={PURPLE} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function TimeColumn({ data, selected, onSelect }: {
  data: string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <ScrollView
      style={styles.timeCol}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      {data.map(v => {
        const active = v === selected;
        return (
          <TouchableOpacity
            key={v}
            style={[styles.timeCell, active && styles.timeCellActive]}
            activeOpacity={0.8}
            onPress={() => onSelect(v)}
          >
            <Text style={[styles.timeCellText, active && styles.timeCellTextActive]}>
              {v.padStart(2, '0')}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2F7' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('2.5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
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
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  childAvatar: { width: '100%', height: '100%' },
  childNameRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    marginTop: hp('1.2%'),
  },
  childName: { fontSize: wp('6.5%'), color: '#1F2937', fontWeight: '500' },

  /* Card */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2.2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  label: { fontSize: wp('4.2%'), color: '#374151', marginBottom: hp('1%') },
  required: { color: '#374151' },
  dateField: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#F3F5F9',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('1.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.6%'),
    marginBottom: hp('2%'),
  },
  dateText: { flex: 1, fontSize: wp('3.9%'), color: '#1F2937', marginRight: wp('2%') },
  datePlaceholder: { color: '#9CA3AF' },
  reasonInput: {
    backgroundColor: '#F3F5F9',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('1.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    fontSize: wp('3.9%'), color: '#1F2937',
    height: hp('16%'),
  },
  divider: {
    height: 1, backgroundColor: '#E5E7EB',
    marginTop: hp('2.5%'), marginBottom: hp('1.5%'),
  },

  /* Attachments */
  attachRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  attachHint: { fontSize: wp('3.5%'), color: '#9CA3AF' },
  fileList: { marginTop: hp('1.2%'), gap: hp('0.8%') },
  fileChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    backgroundColor: '#F3E8FF', borderRadius: wp('2%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.8%'),
  },
  fileChipText: { flex: 1, fontSize: wp('3.2%'), color: '#6B21A8', fontWeight: '600' },

  /* Actions */
  actionRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2.5%') },
  sendBtn: {
    flex: 1, backgroundColor: '#5CB85C',
    borderRadius: wp('1.5%'),
    paddingVertical: hp('2%'),
    alignItems: 'center',
  },
  sendBtnText: { fontSize: wp('4.3%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },
  cancelBtn: {
    flex: 1, backgroundColor: '#B9BFC9',
    borderRadius: wp('1.5%'),
    paddingVertical: hp('2%'),
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: wp('4.3%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },

  /* Modals */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  pickerCard: {
    width: '100%', maxHeight: hp('82%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingHorizontal: wp('4%'), paddingTop: hp('2%'), paddingBottom: hp('2%'),
  },
  pickerHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: hp('1%'),
  },
  pickerTitle: { fontSize: wp('4.3%'), color: '#1F2937', fontWeight: '700' },
  pickerSectionLabel: {
    fontSize: wp('3.4%'), color: '#6B7280', fontWeight: '700',
    letterSpacing: 0.8, marginTop: hp('1.5%'), marginBottom: hp('1%'),
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  timeCol: { height: hp('16%'), flex: 1, backgroundColor: '#F3F5F9', borderRadius: wp('2%') },
  timeCell: { paddingVertical: hp('1.1%'), alignItems: 'center', borderRadius: wp('2%') },
  timeCellActive: { backgroundColor: PURPLE },
  timeCellText: { fontSize: wp('4%'), color: '#374151', fontWeight: '600' },
  timeCellTextActive: { color: '#FFFFFF' },
  timeColon: { fontSize: wp('5%'), color: '#9CA3AF', fontWeight: '700' },
  meridiemCol: { flex: 1, gap: hp('1%') },
  meridiemBtn: {
    backgroundColor: '#F3F5F9', borderRadius: wp('2%'),
    paddingVertical: hp('1.4%'), alignItems: 'center',
  },
  meridiemBtnActive: { backgroundColor: PURPLE },
  meridiemText: { fontSize: wp('3.8%'), color: '#374151', fontWeight: '700' },
  meridiemTextActive: { color: '#FFFFFF' },
  pickerPreview: {
    fontSize: wp('3.6%'), color: '#6B21A8', fontWeight: '600',
    textAlign: 'center', marginTop: hp('1.5%'),
  },
  pickerConfirm: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), backgroundColor: PURPLE,
    borderRadius: wp('2.5%'), paddingVertical: hp('1.6%'),
    marginTop: hp('1.5%'),
  },
  pickerConfirmText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },

  switcherCard: {
    width: '100%', backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('2%'),
    gap: hp('1%'),
  },
  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#F3E8FF', borderColor: PURPLE },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
