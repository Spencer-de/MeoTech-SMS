import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, Alert, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Print from 'expo-print';
import { Home, Mail, ArrowLeftRight, Check, X } from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe, type Child,
} from '../../data/childrenStore';
import { getMedicalRecord, type MedicalAttachment } from '../../data/medicalStore';

const PINK = '#E8317E';
const PINK_DARK = '#D62A70';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

export default function ParentMedicalInfoScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const record = useMemo(() => getMedicalRecord(child.id), [child.id]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const openLink = (url: string) => { Linking.openURL(url).catch(() => {}); };

  const openAttachment = async (att: MedicalAttachment, context: string) => {
    try {
      setBusyId(att.id);
      await Print.printAsync({ html: buildHTML(att.name, context, child.name) });
    } catch {
      Alert.alert('Could Not Open', 'The attachment could not be opened. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const renderAttachments = (attachments: MedicalAttachment[], context: string) => {
    if (attachments.length === 0) return null;
    return (
      <>
        <Text style={styles.label}>Attachment(s)</Text>
        {attachments.map(att => (
          <TouchableOpacity
            key={att.id}
            style={styles.attachmentRow}
            activeOpacity={0.6}
            onPress={() => openAttachment(att, context)}
            disabled={busyId === att.id}
          >
            <View style={styles.pdfBadge}>
              <Text style={styles.pdfBadgeText}>PDF</Text>
            </View>
            <Text style={[styles.attachmentName, busyId === att.id && styles.attachmentBusy]}>
              {att.name}
            </Text>
          </TouchableOpacity>
        ))}
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Pink header with angled base ── */}
      <LinearGradient colors={[PINK, PINK_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My medical info</Text>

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

        {/* ── Emergency consent ── */}
        <View style={styles.card}>
          <View style={styles.consentRow}>
            <Text style={styles.consentLabel}>Emergency Consent:</Text>
            {record.emergencyConsent
              ? <Check size={wp('7%')} color="#3E9F45" strokeWidth={2.5} />
              : <X     size={wp('7%')} color="#E74C3C" strokeWidth={2.5} />}
          </View>
        </View>

        {/* ── Dietary needs ── */}
        <View style={styles.card}>
          <Text style={styles.label}>Dietary Needs</Text>
          <Text style={styles.value}>{record.dietaryNeeds || 'None recorded'}</Text>
        </View>

        {/* ── Medical conditions ── */}
        {record.conditions.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Medical Conditions</Text>
            {record.conditions.map((c, i) => (
              <View key={c.id} style={i > 0 ? styles.blockDivider : undefined}>
                {c.description !== undefined && (
                  <>
                    <Text style={styles.label}>Description</Text>
                    <Text style={styles.value}>{c.description}</Text>
                  </>
                )}
                <Text style={styles.label}>Summary</Text>
                <Text style={styles.valueBold}>{c.summary}</Text>
                {renderAttachments(c.attachments, c.summary)}
              </View>
            ))}
          </View>
        )}

        {/* ── Medical notes ── */}
        {record.notes.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Medical Notes</Text>
            {record.notes.map((n, i) => (
              <View key={n.id} style={i > 0 ? styles.blockDivider : undefined}>
                <Text style={styles.label}>Summary</Text>
                <Text style={styles.value}>{n.summary}</Text>
                <Text style={styles.label}>Last update</Text>
                <Text style={styles.value}>{n.lastUpdate}</Text>
                {renderAttachments(n.attachments, n.summary)}
              </View>
            ))}
          </View>
        )}

        {/* ── Medical practices ── */}
        {record.practices.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Medical Practices</Text>
            {record.practices.map((p, i) => (
              <View key={p.id} style={i > 0 ? styles.blockDivider : undefined}>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.value}>{p.name}</Text>

                <Text style={styles.label}>Phone</Text>
                {p.phone ? (
                  <TouchableOpacity activeOpacity={0.6} onPress={() => openLink(`tel:${p.phone.replace(/\s/g, '')}`)}>
                    <Text style={styles.value}>{p.phone}</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.value}>None recorded</Text>
                )}

                <Text style={styles.label}>Email</Text>
                {p.email ? (
                  <TouchableOpacity activeOpacity={0.6} onPress={() => openLink(`mailto:${p.email}`)}>
                    <Text style={styles.value}>{p.email}</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.value}>None recorded</Text>
                )}

                <Text style={styles.label}>Address</Text>
                <Text style={styles.value}>{p.address}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Medical events ── */}
        {record.events.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Medical Events</Text>
            {record.events.map((e, i) => (
              <View key={e.id} style={i > 0 ? styles.blockDivider : undefined}>
                <Text style={styles.label}>Type</Text>
                <Text style={styles.value}>{e.type}</Text>
                <Text style={styles.label}>Date</Text>
                <Text style={styles.value}>{e.date}</Text>
                <Text style={styles.label}>Description</Text>
                <Text style={styles.value}>{e.description}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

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
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select child</Text>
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
                  {active && <Check size={wp('4.5%')} color={PINK_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const buildHTML = (fileName: string, context: string, childName: string) => `
  <html>
    <head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
    <body style="font-family: -apple-system, Roboto, Helvetica, sans-serif; padding: 32px; color: #1F2937;">
      <div style="border-bottom: 3px solid #D62A70; padding-bottom: 12px; margin-bottom: 24px;">
        <h1 style="margin: 0; font-size: 20px;">${escapeHtml(fileName)}</h1>
        <p style="margin: 6px 0 0; color: #6B7280; font-size: 13px;">Medical attachment</p>
      </div>
      <p style="margin: 0 0 8px; color: #6B7280; font-size: 13px;">Student</p>
      <p style="margin: 0 0 24px; font-size: 16px; font-weight: 600;">${escapeHtml(childName)}</p>
      <p style="margin: 0 0 8px; color: #6B7280; font-size: 13px;">Relates to</p>
      <p style="font-size: 15px; line-height: 1.6;">${escapeHtml(context)}</p>
    </body>
  </html>
`;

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

  /* Cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('5%'),
    paddingTop: hp('1.8%'),
    paddingBottom: hp('2.5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: wp('5%'), color: '#1F2937', fontWeight: '700',
    textAlign: 'center', marginBottom: hp('0.5%'),
  },

  consentRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingVertical: hp('0.8%'),
  },
  consentLabel: { fontSize: wp('4.8%'), color: '#94A3B8' },

  blockDivider: {
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
    marginTop: hp('2%'), paddingTop: hp('0.5%'),
  },
  label: { fontSize: wp('3.7%'), color: '#94A3B8', marginTop: hp('1.6%') },
  value: {
    fontSize: wp('4.6%'), color: '#1F2937',
    marginTop: hp('0.4%'), lineHeight: wp('6.4%'),
  },
  valueBold: {
    fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700',
    marginTop: hp('0.4%'), lineHeight: wp('6.4%'),
  },

  attachmentRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: wp('2.5%'),
    marginTop: hp('0.8%'),
  },
  pdfBadge: {
    width: wp('5%'), height: wp('6%'), borderRadius: wp('0.6%'),
    backgroundColor: '#D93025',
    justifyContent: 'flex-end', alignItems: 'center',
    paddingBottom: hp('0.2%'),
    marginTop: hp('0.4%'),
  },
  pdfBadgeText: { fontSize: wp('1.7%'), color: '#FFFFFF', fontWeight: '800' },
  attachmentName: { flex: 1, fontSize: wp('4.4%'), color: '#374151', lineHeight: wp('6.2%') },
  attachmentBusy: { color: '#9CA3AF' },

  /* Modal */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  modalCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('2.2%'),
  },
  modalTitle: { fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#FCE7F0', borderColor: PINK_DARK },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
