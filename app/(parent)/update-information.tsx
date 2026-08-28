import { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Modal, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ArrowLeftRight, GraduationCap, Plus, Trash2, ChevronDown, Check, X,
} from 'lucide-react-native';
import {
  getContact, saveContact, listContacts, newId, LOCATIONS,
  type ContactRecord, type LocationKind,
} from '../../data/contactInfoStore';

const ORANGE = '#E8A33D';
const ORANGE_DARK = '#DE942B';
const GREEN = '#5CB85C';
const PAGE_BG = '#EEF2F7';

const GDPR =
  'General Data Protection Regulation 2018: The school has a duty to protect this information and to keep it up to date. ' +
  'The school may be required to share some of the data with the Local Authority and with the DfE.';

type LocationTarget =
  | { kind: 'email'; id: string }
  | { kind: 'phone'; id: string };

export default function UpdateInformationScreen() {
  const contacts = useMemo(() => listContacts(), []);
  const [contactId, setContactId] = useState('parent');
  const [record, setRecord] = useState<ContactRecord>(() => getContact('parent'));
  const [dirty, setDirty] = useState(false);

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [locationTarget, setLocationTarget] = useState<LocationTarget | null>(null);
  const [moveId, setMoveId] = useState<string | null>(null);
  const [moveLines, setMoveLines] = useState('');

  const unread = 1;

  useEffect(() => {
    setRecord(getContact(contactId));
    setDirty(false);
  }, [contactId]);

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));

  const update = (fn: (r: ContactRecord) => ContactRecord) => {
    setRecord(prev => fn(prev));
    setDirty(true);
  };

  const switchContact = (id: string) => {
    const go = () => { setContactId(id); setSwitcherOpen(false); };
    if (dirty) {
      Alert.alert(
        'Unsaved Changes',
        'You have unsaved changes. Discard them and switch?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: go },
        ],
      );
      return;
    }
    go();
  };

  /* ── Emails ── */
  const addEmail = () =>
    update(r => ({ ...r, emails: [...r.emails, { id: newId('em'), address: '', location: 'Home' }] }));

  const setEmail = (id: string, address: string) =>
    update(r => ({ ...r, emails: r.emails.map(e => (e.id === id ? { ...e, address } : e)) }));

  const removeEmail = (id: string) =>
    confirmRemove('email address', () =>
      update(r => ({ ...r, emails: r.emails.filter(e => e.id !== id) })));

  /* ── Phones ── */
  const addPhone = () =>
    update(r => ({ ...r, phones: [...r.phones, { id: newId('ph'), number: '', location: 'Home' }] }));

  const setPhone = (id: string, number: string) =>
    update(r => ({ ...r, phones: r.phones.map(p => (p.id === id ? { ...p, number } : p)) }));

  const removePhone = (id: string) =>
    confirmRemove('telephone number', () =>
      update(r => ({ ...r, phones: r.phones.filter(p => p.id !== id) })));

  /* ── Addresses ── */
  const addAddress = () =>
    update(r => ({
      ...r,
      addresses: [...r.addresses, { id: newId('ad'), location: 'Home', lines: [''] }],
    }));

  const setAddressLines = (id: string, text: string) =>
    update(r => ({
      ...r,
      addresses: r.addresses.map(a => (a.id === id ? { ...a, lines: text.split('\n') } : a)),
    }));

  const removeAddress = (id: string) =>
    confirmRemove('address', () =>
      update(r => ({ ...r, addresses: r.addresses.filter(a => a.id !== id) })));

  /* ── Location picker ── */
  const applyLocation = (loc: LocationKind) => {
    if (!locationTarget) return;
    if (locationTarget.kind === 'email') {
      update(r => ({
        ...r,
        emails: r.emails.map(e => (e.id === locationTarget.id ? { ...e, location: loc } : e)),
      }));
    } else {
      update(r => ({
        ...r,
        phones: r.phones.map(p => (p.id === locationTarget.id ? { ...p, location: loc } : p)),
      }));
    }
    setLocationTarget(null);
  };

  const currentLocation = (): LocationKind | null => {
    if (!locationTarget) return null;
    if (locationTarget.kind === 'email')
      return record.emails.find(e => e.id === locationTarget.id)?.location ?? null;
    return record.phones.find(p => p.id === locationTarget.id)?.location ?? null;
  };

  /* ── Move ── */
  const openMove = (id: string) => {
    const addr = record.addresses.find(a => a.id === id);
    setMoveLines(addr ? addr.lines.join('\n') : '');
    setMoveId(id);
  };

  const confirmMove = () => {
    const lines = moveLines.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) {
      Alert.alert('Missing Address', 'Please enter the new address.');
      return;
    }
    update(r => ({
      ...r,
      addresses: r.addresses.map(a =>
        a.id === moveId ? { ...a, lines } : a.location === 'Home' ? { ...a, location: 'Previous' } : a,
      ),
    }));
    setMoveId(null);
    Alert.alert('Address Updated', 'The new address will be sent to the school when you press SAVE.');
  };

  const handleSave = () => {
    const badEmail = record.emails.find(e => !isEmail(e.address));
    if (badEmail) {
      Alert.alert('Invalid Email', `"${badEmail.address || 'Empty field'}" is not a valid email address.`);
      return;
    }
    const badPhone = record.phones.find(p => p.number.replace(/[^\d]/g, '').length < 7);
    if (badPhone) {
      Alert.alert('Invalid Number', `"${badPhone.number || 'Empty field'}" is not a valid telephone number.`);
      return;
    }
    const badAddress = record.addresses.find(a => a.lines.filter(l => l.trim()).length === 0);
    if (badAddress) {
      Alert.alert('Incomplete Address', 'Please complete or remove the empty address.');
      return;
    }

    const cleaned: ContactRecord = {
      ...record,
      emails: record.emails.map(e => ({ ...e, address: e.address.trim() })),
      phones: record.phones.map(p => ({ ...p, number: p.number.trim() })),
      addresses: record.addresses.map(a => ({ ...a, lines: a.lines.map(l => l.trim()).filter(Boolean) })),
    };
    saveContact(cleaned);
    setRecord(cleaned);
    setDirty(false);
    Alert.alert('Saved', 'Your details have been sent to the school office.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* ── Orange header with angled base ── */}
        <LinearGradient colors={[ORANGE, ORANGE_DARK] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
              <Home size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>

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

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: hp('5%') }}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Identity ── */}
          <View style={styles.identityBlock}>
            <View style={styles.capCircle}>
              <GraduationCap size={wp('20%')} color="#2C3E50" />
            </View>
            <TouchableOpacity
              style={styles.nameRow}
              activeOpacity={0.7}
              onPress={() => setSwitcherOpen(true)}
            >
              <Text style={styles.name}>{record.name}</Text>
              <ArrowLeftRight size={wp('5.5%')} color="#1F2937" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>

          <Text style={styles.gdpr}>{GDPR}</Text>

          <View style={styles.saveRow}>
            <TouchableOpacity
              style={[styles.saveBtn, dirty && styles.saveBtnActive]}
              activeOpacity={0.85}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>SAVE</Text>
            </TouchableOpacity>
          </View>

          {/* ── Contact details ── */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Contact Details</Text>
            <View style={styles.cardTitleRule} />

            <SectionHeader label="Emails" onAdd={addEmail} />
            {record.emails.length === 0 ? (
              <Text style={styles.emptyText}>No email addresses on record.</Text>
            ) : record.emails.map((e, i) => (
              <View key={e.id} style={i > 0 ? styles.entryDivider : undefined}>
                <Text style={styles.fieldLabel}>Address:</Text>
                <TextInput
                  style={styles.plainInput}
                  value={e.address}
                  onChangeText={t => setEmail(e.id, t)}
                  placeholder="name@example.com"
                  placeholderTextColor="#C4CBD6"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <Text style={styles.fieldLabel}>Location:</Text>
                <TouchableOpacity
                  style={styles.pill}
                  activeOpacity={0.8}
                  onPress={() => setLocationTarget({ kind: 'email', id: e.id })}
                >
                  <Text style={styles.pillText}>{e.location}</Text>
                  <ChevronDown size={wp('5%')} color="#9CA3AF" />
                </TouchableOpacity>
                <View style={styles.removeRow}>
                  <Text style={styles.fieldLabel}>Remove:</Text>
                  <TouchableOpacity onPress={() => removeEmail(e.id)} hitSlop={10} activeOpacity={0.7}>
                    <Trash2 size={wp('6%')} color="#374151" strokeWidth={1.8} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <View style={styles.sectionRule} />

            <SectionHeader label="Telephones" onAdd={addPhone} />
            {record.phones.length === 0 ? (
              <Text style={styles.emptyText}>No telephone numbers on record.</Text>
            ) : record.phones.map((p, i) => (
              <View key={p.id} style={i > 0 ? styles.entryDivider : undefined}>
                <Text style={styles.fieldLabel}>Number:</Text>
                <TextInput
                  style={styles.plainInput}
                  value={p.number}
                  onChangeText={t => setPhone(p.id, t)}
                  placeholder="01000 100100"
                  placeholderTextColor="#C4CBD6"
                  keyboardType="phone-pad"
                />
                <Text style={styles.fieldLabel}>Location:</Text>
                <TouchableOpacity
                  style={styles.pill}
                  activeOpacity={0.8}
                  onPress={() => setLocationTarget({ kind: 'phone', id: p.id })}
                >
                  <Text style={styles.pillText}>{p.location}</Text>
                  <ChevronDown size={wp('5%')} color="#9CA3AF" />
                </TouchableOpacity>
                <View style={styles.removeRow}>
                  <Text style={styles.fieldLabel}>Remove:</Text>
                  <TouchableOpacity onPress={() => removePhone(p.id)} hitSlop={10} activeOpacity={0.7}>
                    <Trash2 size={wp('6%')} color="#374151" strokeWidth={1.8} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          {/* ── Addresses ── */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Addresses</Text>
            <View style={styles.cardTitleRule} />

            <SectionHeader label="Addresses" onAdd={addAddress} />
            {record.addresses.length === 0 ? (
              <Text style={styles.emptyText}>No addresses on record.</Text>
            ) : record.addresses.map((a, i) => (
              <View key={a.id} style={i > 0 ? styles.entryDivider : undefined}>
                <Text style={styles.fieldLabel}>Location:</Text>
                <Text style={styles.plainValue}>{a.location}</Text>

                <Text style={styles.fieldLabel}>Addresses:</Text>
                <TextInput
                  style={[styles.plainInput, styles.addressInput]}
                  value={a.lines.join('\n')}
                  onChangeText={t => setAddressLines(a.id, t)}
                  placeholder={'House and street\nTown\nCounty\nPostcode'}
                  placeholderTextColor="#C4CBD6"
                  multiline
                  textAlignVertical="top"
                />

                <View style={styles.removeRow}>
                  <Text style={styles.fieldLabelStrong}>MOVE:</Text>
                  <TouchableOpacity style={styles.moveBtn} activeOpacity={0.85} onPress={() => openMove(a.id)}>
                    <Text style={styles.moveBtnText}>MOVE</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.removeRow}>
                  <Text style={styles.fieldLabel}>Remove:</Text>
                  <TouchableOpacity onPress={() => removeAddress(a.id)} hitSlop={10} activeOpacity={0.7}>
                    <Trash2 size={wp('6%')} color="#374151" strokeWidth={1.8} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Location picker ── */}
      <Modal
        visible={locationTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setLocationTarget(null)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setLocationTarget(null)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select location</Text>
            {LOCATIONS.map(loc => {
              const active = loc === currentLocation();
              return (
                <TouchableOpacity
                  key={loc}
                  style={[styles.optionRow, active && styles.optionRowActive]}
                  activeOpacity={0.8}
                  onPress={() => applyLocation(loc)}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>{loc}</Text>
                  {active && <Check size={wp('4.5%')} color={ORANGE_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── Move ── */}
      <Modal
        visible={moveId !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMoveId(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notify a move</Text>
              <TouchableOpacity onPress={() => setMoveId(null)} hitSlop={8}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalHint}>
              Enter the new address, one line at a time. The old address is kept on record as “Previous”.
            </Text>
            <TextInput
              style={[styles.plainInput, styles.addressInput, styles.modalInput]}
              value={moveLines}
              onChangeText={setMoveLines}
              placeholder={'House and street\nTown\nCounty\nPostcode'}
              placeholderTextColor="#C4CBD6"
              multiline
              textAlignVertical="top"
            />
            <TouchableOpacity style={styles.modalConfirm} activeOpacity={0.85} onPress={confirmMove}>
              <Text style={styles.modalConfirmText}>CONFIRM MOVE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Record switcher ── */}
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
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Whose details?</Text>
            {contacts.map(c => {
              const active = c.id === contactId;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.optionRow, active && styles.optionRowActive]}
                  activeOpacity={0.8}
                  onPress={() => switchContact(c.id)}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>{c.name}</Text>
                  {active && <Check size={wp('4.5%')} color={ORANGE_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function SectionHeader({ label, onAdd }: { label: string; onAdd: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{label}</Text>
      <TouchableOpacity style={styles.addBtn} activeOpacity={0.8} onPress={onAdd}>
        <Plus size={wp('5%')} color="#FFFFFF" strokeWidth={3} />
      </TouchableOpacity>
    </View>
  );
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

const confirmRemove = (what: string, onConfirm: () => void) =>
  Alert.alert(`Remove ${what}?`, 'This will be removed when you press SAVE.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Remove', style: 'destructive', onPress: onConfirm },
  ]);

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
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: -hp('0.3%'), right: -wp('0.5%'),
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '700' },

  /* Identity */
  identityBlock: { alignItems: 'center', paddingTop: hp('1.5%') },
  capCircle: {
    width: wp('45%'), height: wp('45%'), borderRadius: wp('22.5%'),
    backgroundColor: '#7FC4CE',
    justifyContent: 'center', alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    marginTop: hp('1.2%'),
  },
  name: { fontSize: wp('6.5%'), color: '#1F2937', fontWeight: '500' },

  gdpr: {
    fontSize: wp('3.4%'), color: '#4B5563', lineHeight: wp('4.8%'),
    paddingHorizontal: wp('5%'), marginTop: hp('2%'),
  },

  saveRow: { alignItems: 'flex-end', paddingHorizontal: wp('4%'), marginTop: hp('2%') },
  saveBtn: {
    width: wp('45%'),
    backgroundColor: '#9BD59B',
    paddingVertical: hp('2.2%'),
    alignItems: 'center',
  },
  saveBtnActive: { backgroundColor: GREEN },
  saveBtnText: { fontSize: wp('4.3%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },

  /* Cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4.5%'),
    paddingVertical: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: { fontSize: wp('5.6%'), color: '#374151', fontWeight: '400' },
  cardTitleRule: { height: 1, backgroundColor: '#E5E7EB', marginTop: hp('1.4%') },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginTop: hp('2%'),
  },
  sectionTitle: { fontSize: wp('4.8%'), color: '#374151' },
  addBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: GREEN,
    justifyContent: 'center', alignItems: 'center',
  },
  sectionRule: { height: 1, backgroundColor: '#E5E7EB', marginTop: hp('2.5%') },
  entryDivider: { borderTopWidth: 1, borderTopColor: '#F1F5F9', marginTop: hp('2%'), paddingTop: hp('0.5%') },

  fieldLabel: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700', marginTop: hp('1.6%') },
  fieldLabelStrong: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700', marginTop: hp('1.6%') },
  plainInput: {
    fontSize: wp('4.2%'), color: '#1F2937',
    paddingVertical: hp('0.6%'), paddingHorizontal: 0,
  },
  plainValue: { fontSize: wp('4.2%'), color: '#1F2937', paddingVertical: hp('0.6%') },
  addressInput: { minHeight: hp('12%'), lineHeight: wp('5.6%') },
  pill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: '#D8DEE8',
    borderRadius: wp('7%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    marginTop: hp('0.8%'),
  },
  pillText: { fontSize: wp('4.2%'), color: '#9CA3AF' },
  removeRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: hp('0.5%'),
  },
  moveBtn: {
    backgroundColor: ORANGE,
    paddingHorizontal: wp('6%'), paddingVertical: hp('1.2%'),
    marginTop: hp('1.6%'),
  },
  moveBtnText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },
  emptyText: {
    fontSize: wp('3.6%'), color: '#9CA3AF',
    paddingVertical: hp('2%'),
  },

  /* Modals */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  modalCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('2.2%'),
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  modalTitle: { fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  modalHint: { fontSize: wp('3.4%'), color: '#6B7280', lineHeight: wp('4.8%'), marginTop: hp('1%') },
  modalInput: {
    backgroundColor: '#F3F5F9', borderRadius: wp('2%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    marginTop: hp('1.2%'),
  },
  modalConfirm: {
    backgroundColor: ORANGE, borderRadius: wp('2%'),
    paddingVertical: hp('1.6%'), alignItems: 'center',
    marginTop: hp('1.6%'),
  },
  modalConfirmText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.4%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  optionRowActive: { backgroundColor: '#FDF0DC', borderColor: ORANGE_DARK },
  optionText: { fontSize: wp('4%'), color: '#1F2937' },
  optionTextActive: { color: '#B45309', fontWeight: '700' },
});
