import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Modal, Pressable, Alert, Share, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronLeft, ChevronRight, Calendar, ChevronDown,
  Check, AlertCircle, X,
} from 'lucide-react-native';

type CalloutView = 'received' | 'sent';
const VIEWS: CalloutView[] = ['received', 'sent'];
const VIEW_TITLE: Record<CalloutView, string> = {
  received: 'Received callouts',
  sent:     'Sent callouts',
};

type Callout = {
  id: number;
  time: string;
  message: string;
  sentBy: string;
  responding: 'pending' | string;
};

const RECEIVED: Callout[] = [
  {
    id: 1,
    time: '14:31',
    message: 'Urgent assistance required for: Mr A. Blacker, there is a fight on the main field by reception more staff required please',
    sentBy: 'Adrian Blacker',
    responding: 'pending',
  },
  {
    id: 2,
    time: '14:30',
    message: 'Urgent assistance required for: Mr B. Kinross\nLocation M2\nClass: 11y/Ma2',
    sentBy: 'Brian Kinross',
    responding: 'Anita Abell',
  },
];

const CLASS_OPTIONS = [
  'All Staff', 'Reception', 'Main Office',
  'Primary 4A', 'Primary 5A', 'Primary 6A',
  'JHS 1', 'JHS 2', 'JHS 3', 'SHS Year 11', 'SHS Year 12', 'SHS Year 13',
];

const TYPE_OPTIONS = [
  'Urgent assistance', 'Behaviour incident', 'Medical', 'Maintenance', 'General notice',
];

export default function CalloutScreen() {
  const { highlight } = useLocalSearchParams<{ highlight?: string }>();
  const [viewIdx, setViewIdx] = useState(0);
  const view = VIEWS[viewIdx];
  const unread = 1;

  // Received list (mutable so ATTEND can update)
  const [received, setReceived] = useState<Callout[]>(RECEIVED);
  const [sent, setSent] = useState<Callout[]>([]);

  // Date range
  const [from, setFrom] = useState('03/06/2026');
  const [to,   setTo]   = useState('18/06/2026');

  // Date picker modal
  const [datePickerFor, setDatePickerFor] = useState<'from' | 'to' | null>(null);
  const [pickDay, setPickDay]     = useState('');
  const [pickMonth, setPickMonth] = useState('');
  const [pickYear, setPickYear]   = useState('');

  const openDatePicker = (which: 'from' | 'to') => {
    const current = which === 'from' ? from : to;
    const [d, m, y] = current.split('/');
    setPickDay(d ?? '');
    setPickMonth(m ?? '');
    setPickYear(y ?? '');
    setDatePickerFor(which);
  };

  const applyDatePicker = () => {
    const d = pickDay.padStart(2, '0');
    const m = pickMonth.padStart(2, '0');
    const y = pickYear;
    if (!/^\d{1,2}$/.test(pickDay) || +pickDay < 1 || +pickDay > 31) {
      Alert.alert('Invalid day', 'Enter a day between 1 and 31.');
      return;
    }
    if (!/^\d{1,2}$/.test(pickMonth) || +pickMonth < 1 || +pickMonth > 12) {
      Alert.alert('Invalid month', 'Enter a month between 1 and 12.');
      return;
    }
    if (!/^\d{4}$/.test(pickYear)) {
      Alert.alert('Invalid year', 'Enter a 4-digit year (e.g. 2026).');
      return;
    }
    const value = `${d}/${m}/${y}`;
    if (datePickerFor === 'from') setFrom(value);
    else if (datePickerFor === 'to') setTo(value);
    setDatePickerFor(null);
  };

  // NEW callout modal
  const [creating, setCreating] = useState(false);
  const [draftClass,   setDraftClass]   = useState<string | null>(null);
  const [draftType,    setDraftType]    = useState<string | null>(null);
  const [draftTitle,   setDraftTitle]   = useState('');
  const [draftMessage, setDraftMessage] = useState('');
  const [classOpen,    setClassOpen]    = useState(false);
  const [typeOpen,     setTypeOpen]     = useState(false);

  const goPrev = () => setViewIdx(i => (i - 1 + VIEWS.length) % VIEWS.length);
  const goNext = () => setViewIdx(i => (i + 1) % VIEWS.length);

  const handleAttend = (id: number) => {
    setReceived(prev => prev.map(c => c.id === id ? { ...c, responding: 'Teacher Demo' } : c));
    Alert.alert('Responding', 'You have been marked as responding to this callout.');
  };

  const handleExport = async () => {
    if (received.length === 0) {
      Alert.alert('Nothing to export', 'There are no received callouts in this range.');
      return;
    }
    const csv = buildCsv(received);
    try {
      const result = await Share.share({
        title: `Callouts ${from} – ${to}`,
        message: Platform.OS === 'ios'
          ? `Callouts ${from} – ${to}\n\n${csv}`
          : csv,
      });
      if (result.action === Share.dismissedAction) return;
    } catch (e: any) {
      Alert.alert('Export failed', e?.message ?? 'Could not export callouts.');
    }
  };

  const openNew = () => {
    setDraftClass(null);
    setDraftType(null);
    setDraftTitle('');
    setDraftMessage('');
    setClassOpen(false);
    setTypeOpen(false);
    setCreating(true);
  };

  const handleSendNew = () => {
    if (!draftClass)   { Alert.alert('Select recipient', 'Choose a class or department.'); return; }
    if (!draftType)    { Alert.alert('Select type',      'Choose a callout type.'); return; }
    if (!draftTitle.trim())   { Alert.alert('Missing title',   'Please enter a title.'); return; }
    if (!draftMessage.trim()) { Alert.alert('Missing message', 'Please write a message.'); return; }

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const newCallout: Callout = {
      id: Date.now(),
      time,
      message: `${draftTitle}\n${draftMessage}\nTo: ${draftClass}`,
      sentBy: 'Teacher Demo',
      responding: 'pending',
    };
    setSent(prev => [newCallout, ...prev]);
    setCreating(false);
    Alert.alert('Sent', `Callout sent to ${draftClass}.`);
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

          <Text style={styles.headerTitle}>Callout</Text>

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

      {/* Pager */}
      <View style={styles.pagerRow}>
        <TouchableOpacity style={styles.arrowBtn} onPress={goPrev} activeOpacity={0.7}>
          <ChevronLeft size={wp('6%')} color="#9CA3AF" />
        </TouchableOpacity>
        <View style={styles.pagerCenter}>
          <Text style={styles.pagerTitle}>{VIEW_TITLE[view]}</Text>
          <View style={styles.dotsRow}>
            {VIEWS.map((_, i) => (
              <View key={i} style={[styles.dot, i === viewIdx && styles.dotActive]} />
            ))}
          </View>
        </View>
        <TouchableOpacity style={styles.arrowBtn} onPress={goNext} activeOpacity={0.7}>
          <ChevronRight size={wp('6%')} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      {/* Pending highlight banner */}
      {highlight && view === 'received' && (
        <View style={styles.pendingBanner}>
          <AlertCircle size={wp('4.5%')} color="#DC2626" />
          <View style={{ flex: 1 }}>
            <Text style={styles.pendingBannerLabel}>Pending Action</Text>
            <Text style={styles.pendingBannerText}>{highlight}</Text>
          </View>
        </View>
      )}

      {view === 'received' && (
        <ReceivedView
          callouts={received}
          from={from} to={to}
          onFromChange={setFrom} onToChange={setTo}
          onPickFrom={() => openDatePicker('from')}
          onPickTo={() => openDatePicker('to')}
          onAttend={handleAttend}
          onExport={handleExport}
        />
      )}

      {view === 'sent' && (
        <SentView sent={sent} onNew={openNew} />
      )}

      {/* NEW callout modal */}
      <Modal visible={creating} transparent animationType="slide" onRequestClose={() => setCreating(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setCreating(false)}>
          <Pressable style={styles.modalSheet} onPress={() => { /* swallow */ }}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>New Callout</Text>
              <TouchableOpacity onPress={() => setCreating(false)} style={styles.modalClose}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
              {/* Class / Department */}
              <Text style={styles.fieldLabel}>Send to</Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                activeOpacity={0.8}
                onPress={() => { setClassOpen(o => !o); setTypeOpen(false); }}
              >
                <Text style={[styles.dropdownText, !draftClass && styles.dropdownPlaceholder]}>
                  {draftClass ?? 'Select class or department'}
                </Text>
                <ChevronDown size={wp('4.5%')} color="#6B7280" />
              </TouchableOpacity>
              {classOpen && (
                <View style={styles.inlineMenu}>
                  <ScrollView style={{ maxHeight: hp('25%') }} nestedScrollEnabled>
                    {CLASS_OPTIONS.map(o => (
                      <TouchableOpacity
                        key={o}
                        style={styles.inlineMenuItem}
                        onPress={() => { setDraftClass(o); setClassOpen(false); }}
                      >
                        <Text style={[styles.inlineMenuText, draftClass === o && styles.inlineMenuTextActive]}>{o}</Text>
                        {draftClass === o && <Check size={wp('4%')} color="#38BDF8" />}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Type */}
              <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Type</Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                activeOpacity={0.8}
                onPress={() => { setTypeOpen(o => !o); setClassOpen(false); }}
              >
                <Text style={[styles.dropdownText, !draftType && styles.dropdownPlaceholder]}>
                  {draftType ?? 'Select callout type'}
                </Text>
                <ChevronDown size={wp('4.5%')} color="#6B7280" />
              </TouchableOpacity>
              {typeOpen && (
                <View style={styles.inlineMenu}>
                  {TYPE_OPTIONS.map(o => (
                    <TouchableOpacity
                      key={o}
                      style={styles.inlineMenuItem}
                      onPress={() => { setDraftType(o); setTypeOpen(false); }}
                    >
                      <Text style={[styles.inlineMenuText, draftType === o && styles.inlineMenuTextActive]}>{o}</Text>
                      {draftType === o && <Check size={wp('4%')} color="#38BDF8" />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Title */}
              <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Title</Text>
              <TextInput
                style={styles.input}
                value={draftTitle}
                onChangeText={setDraftTitle}
                placeholder="e.g. Assistance needed in Block C"
                placeholderTextColor="#9CA3AF"
              />

              {/* Message */}
              <Text style={[styles.fieldLabel, { marginTop: hp('1.5%') }]}>Message</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={draftMessage}
                onChangeText={setDraftMessage}
                placeholder="Describe the situation…"
                placeholderTextColor="#9CA3AF"
                multiline
                textAlignVertical="top"
              />

              {/* Buttons */}
              <View style={styles.modalBtnsRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  activeOpacity={0.85}
                  onPress={() => setCreating(false)}
                >
                  <Text style={styles.cancelBtnText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.sendBtn}
                  activeOpacity={0.85}
                  onPress={handleSendNew}
                >
                  <Text style={styles.sendBtnText}>SEND</Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: hp('2%') }} />
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Date picker modal */}
      <Modal
        visible={datePickerFor !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDatePickerFor(null)}
      >
        <Pressable style={styles.dpBackdrop} onPress={() => setDatePickerFor(null)}>
          <Pressable style={styles.dpCard} onPress={() => { /* swallow */ }}>
            <Text style={styles.dpTitle}>
              Select {datePickerFor === 'from' ? 'start' : 'end'} date
            </Text>

            <View style={styles.dpFieldsRow}>
              <View style={styles.dpField}>
                <Text style={styles.dpLabel}>Day</Text>
                <TextInput
                  style={styles.dpInput}
                  value={pickDay}
                  onChangeText={t => setPickDay(t.replace(/[^0-9]/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  placeholder="DD"
                  placeholderTextColor="#9CA3AF"
                  maxLength={2}
                />
              </View>
              <View style={styles.dpField}>
                <Text style={styles.dpLabel}>Month</Text>
                <TextInput
                  style={styles.dpInput}
                  value={pickMonth}
                  onChangeText={t => setPickMonth(t.replace(/[^0-9]/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  placeholder="MM"
                  placeholderTextColor="#9CA3AF"
                  maxLength={2}
                />
              </View>
              <View style={styles.dpField}>
                <Text style={styles.dpLabel}>Year</Text>
                <TextInput
                  style={styles.dpInput}
                  value={pickYear}
                  onChangeText={t => setPickYear(t.replace(/[^0-9]/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  placeholder="YYYY"
                  placeholderTextColor="#9CA3AF"
                  maxLength={4}
                />
              </View>
            </View>

            {/* Quick picks */}
            <View style={styles.dpQuickRow}>
              <TouchableOpacity style={styles.dpQuickBtn} onPress={() => {
                const d = new Date();
                setPickDay(String(d.getDate()));
                setPickMonth(String(d.getMonth() + 1));
                setPickYear(String(d.getFullYear()));
              }}>
                <Text style={styles.dpQuickText}>Today</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dpQuickBtn} onPress={() => {
                const d = new Date(); d.setDate(d.getDate() + 7);
                setPickDay(String(d.getDate()));
                setPickMonth(String(d.getMonth() + 1));
                setPickYear(String(d.getFullYear()));
              }}>
                <Text style={styles.dpQuickText}>+7 days</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dpQuickBtn} onPress={() => {
                const d = new Date(); d.setMonth(d.getMonth() + 1);
                setPickDay(String(d.getDate()));
                setPickMonth(String(d.getMonth() + 1));
                setPickYear(String(d.getFullYear()));
              }}>
                <Text style={styles.dpQuickText}>+1 month</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dpBtnRow}>
              <TouchableOpacity
                style={styles.dpCancelBtn}
                onPress={() => setDatePickerFor(null)}
              >
                <Text style={styles.dpCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dpApplyBtn}
                onPress={applyDatePicker}
              >
                <Text style={styles.dpApplyText}>Set Date</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

    </SafeAreaView>
  );
}

function buildCsv(callouts: Callout[]): string {
  const escape = (s: string) => `"${s.replace(/"/g, '""').replace(/\n/g, ' ')}"`;
  const header = ['Time', 'Sent by', 'Responding', 'Message'].join(',');
  const rows = callouts.map(c =>
    [c.time, c.sentBy, c.responding === 'pending' ? 'Pending' : c.responding, c.message]
      .map(escape).join(',')
  );
  return [header, ...rows].join('\n');
}

/* ── Subviews ── */

function ReceivedView({
  callouts, from, to, onFromChange, onToChange, onPickFrom, onPickTo, onAttend, onExport,
}: {
  callouts: Callout[];
  from: string; to: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  onPickFrom: () => void;
  onPickTo: () => void;
  onAttend: (id: number) => void;
  onExport: () => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {callouts.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>No callouts received in this range.</Text>
          </View>
        ) : (
          callouts.map(c => (
            <View key={c.id} style={styles.calloutCard}>
              <Row label="Time:"    value={c.time} />
              <RowWrap label="Message:" value={c.message} />
              <Row label="Sent by:" value={c.sentBy} />
              <View style={styles.respondingBlock}>
                <Text style={styles.rowLabel}>Responding:</Text>
                {c.responding === 'pending'
                  ? (
                    <TouchableOpacity
                      style={styles.attendBtn}
                      activeOpacity={0.85}
                      onPress={() => onAttend(c.id)}
                    >
                      <Text style={styles.attendText}>ATTEND</Text>
                    </TouchableOpacity>
                  )
                  : <Text style={styles.rowValue}>{c.responding}</Text>
                }
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Date range + export */}
      <View style={styles.dateBar}>
        <View style={styles.dateField}>
          <TextInput
            style={styles.dateInput}
            value={from}
            onChangeText={onFromChange}
            placeholder="DD/MM/YYYY"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity onPress={onPickFrom} hitSlop={8}>
            <Calendar size={wp('4.5%')} color="#38BDF8" />
          </TouchableOpacity>
        </View>
        <View style={styles.dateField}>
          <TextInput
            style={styles.dateInput}
            value={to}
            onChangeText={onToChange}
            placeholder="DD/MM/YYYY"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity onPress={onPickTo} hitSlop={8}>
            <Calendar size={wp('4.5%')} color="#38BDF8" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.exportRow}>
        <TouchableOpacity style={styles.exportBtn} activeOpacity={0.85} onPress={onExport}>
          <Text style={styles.exportText}>EXPORT</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function SentView({ sent, onNew }: { sent: Callout[]; onNew: () => void }) {
  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { flexGrow: 1 }]}>
        {sent.length === 0 ? (
          <View style={styles.emptySent}>
            <Text style={styles.emptySentText}>No callouts sent yet.</Text>
            <Text style={styles.emptySentSub}>Tap NEW to send your first callout.</Text>
          </View>
        ) : (
          sent.map(c => (
            <View key={c.id} style={styles.calloutCard}>
              <Row label="Time:"    value={c.time} />
              <RowWrap label="Message:" value={c.message} />
              <Row label="Sent by:" value={c.sentBy} />
              <View style={styles.respondingBlock}>
                <Text style={styles.rowLabel}>Responding:</Text>
                {c.responding === 'pending'
                  ? <Text style={[styles.rowValue, { color: '#9CA3AF' }]}>—</Text>
                  : <Text style={styles.rowValue}>{c.responding}</Text>
                }
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.newWrap}>
        <TouchableOpacity style={styles.newBtn} activeOpacity={0.85} onPress={onNew}>
          <Text style={styles.newBtnText}>NEW</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.rowBlock}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}
function RowWrap({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.rowBlock}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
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

  /* Pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('4%'), paddingVertical: hp('2.2%'),
  },
  arrowBtn: { padding: wp('1.5%') },
  pagerCenter: { alignItems: 'center', gap: hp('0.6%') },
  pagerTitle: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },
  dotsRow: { flexDirection: 'row', gap: wp('1.5%') },
  dot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#D1D5DB' },
  dotActive: { backgroundColor: '#5C6FBE', width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%') },

  /* Pending banner */
  pendingBanner: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FEE2E2', borderBottomWidth: 1, borderBottomColor: '#FECACA',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
  },
  pendingBannerLabel: { fontSize: wp('2.8%'), fontWeight: '700', color: '#DC2626', marginBottom: hp('0.2%') },
  pendingBannerText:  { fontSize: wp('3.5%'), fontWeight: '600', color: '#1F2937' },

  /* List */
  scroll: { paddingHorizontal: wp('4%'), paddingBottom: hp('2%'), gap: hp('1.5%') },

  emptyWrap: { alignItems: 'center', paddingVertical: hp('6%') },
  emptyText: { fontSize: wp('3.8%'), color: '#9CA3AF' },

  calloutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    gap: hp('1.2%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  rowBlock: { gap: hp('0.3%') },
  rowLabel: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  rowValue: { fontSize: wp('4%'), color: '#1F2937', lineHeight: wp('5.5%') },

  respondingBlock: { gap: hp('0.6%') },
  attendBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#38BDF8',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('0.8%'),
    borderRadius: wp('1%'),
  },
  attendText: { fontSize: wp('3.5%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },

  /* Date bar */
  dateBar: {
    flexDirection: 'row', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingTop: hp('1%'),
  },
  dateField: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: wp('1.5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1%'),
  },
  dateInput: { flex: 1, fontSize: wp('3.5%'), color: '#1F2937', padding: 0 },
  exportRow: { paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%') },
  exportBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('1.5%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
    alignSelf: 'flex-start',
  },
  exportText: { fontSize: wp('3.6%'), color: '#1F2937', fontWeight: '700', letterSpacing: 0.5 },

  /* Sent empty */
  emptySent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: hp('10%') },
  emptySentText: { fontSize: wp('4.2%'), color: '#6B7280', fontWeight: '600' },
  emptySentSub:  { fontSize: wp('3.4%'), color: '#9CA3AF', marginTop: hp('0.5%') },

  /* NEW button */
  newWrap: { paddingHorizontal: wp('5%'), paddingVertical: hp('2%') },
  newBtn: {
    backgroundColor: '#86EFAC',
    paddingVertical: hp('1.8%'),
    borderRadius: wp('8%'),
    alignItems: 'center',
    shadowColor: '#15803D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 3,
  },
  newBtnText: { fontSize: wp('4.5%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 1 },

  /* Modal */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'),
    paddingHorizontal: wp('5%'), paddingTop: hp('1.5%'), paddingBottom: hp('3%'),
    maxHeight: hp('88%'),
  },
  modalHandle: {
    width: wp('12%'), height: hp('0.5%'),
    borderRadius: wp('2%'), backgroundColor: '#E5E7EB',
    alignSelf: 'center', marginBottom: hp('1.5%'),
  },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('1.5%') },
  modalTitle: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '700' },
  modalClose: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center', alignItems: 'center',
  },

  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '700', color: '#374151', marginBottom: hp('0.6%') },

  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.4%'),
  },
  dropdownText: { fontSize: wp('4%'), color: '#1F2937' },
  dropdownPlaceholder: { color: '#9CA3AF' },

  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.4%'),
    fontSize: wp('4%'), color: '#1F2937',
  },
  textArea: { minHeight: hp('15%'), textAlignVertical: 'top' },

  modalBtnsRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('2%') },
  cancelBtn: {
    flex: 1, backgroundColor: '#F3F4F6',
    paddingVertical: hp('1.6%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: wp('4%'), color: '#374151', fontWeight: '700', letterSpacing: 0.5 },
  sendBtn: {
    flex: 1, backgroundColor: '#10B981',
    paddingVertical: hp('1.6%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  sendBtnText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },

  /* Date picker modal */
  dpBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('6%'),
  },
  dpCard: {
    width: '100%', backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'), padding: wp('5%'),
    gap: hp('1.2%'),
  },
  dpTitle: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700' },
  dpFieldsRow: { flexDirection: 'row', gap: wp('3%') },
  dpField: { flex: 1 },
  dpLabel: { fontSize: wp('3.2%'), color: '#6B7280', fontWeight: '600', marginBottom: hp('0.4%') },
  dpInput: {
    borderWidth: 1, borderColor: '#E5E7EB', borderRadius: wp('2%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    fontSize: wp('4.5%'), color: '#1F2937', textAlign: 'center',
    backgroundColor: '#FAFAFA', fontWeight: '600',
  },
  dpQuickRow: { flexDirection: 'row', gap: wp('2%'), marginTop: hp('0.5%') },
  dpQuickBtn: {
    flex: 1, backgroundColor: '#E0F2FE', borderRadius: wp('5%'),
    paddingVertical: hp('0.8%'), alignItems: 'center',
  },
  dpQuickText: { fontSize: wp('3.2%'), color: '#0369A1', fontWeight: '700' },
  dpBtnRow: { flexDirection: 'row', gap: wp('3%'), marginTop: hp('1%') },
  dpCancelBtn: {
    flex: 1, backgroundColor: '#F3F4F6',
    paddingVertical: hp('1.3%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  dpCancelText: { fontSize: wp('3.8%'), color: '#374151', fontWeight: '600' },
  dpApplyBtn: {
    flex: 1, backgroundColor: '#38BDF8',
    paddingVertical: hp('1.3%'), borderRadius: wp('2%'),
    alignItems: 'center',
  },
  dpApplyText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },

  /* Inline expandable menu (inside modal) */
  inlineMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: wp('2.5%'),
    marginTop: hp('0.6%'),
    paddingVertical: hp('0.4%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  inlineMenuItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: hp('1.1%'), paddingHorizontal: wp('4%'),
  },
  inlineMenuText: { fontSize: wp('3.8%'), color: '#374151' },
  inlineMenuTextActive: { color: '#38BDF8', fontWeight: '700' },
});
