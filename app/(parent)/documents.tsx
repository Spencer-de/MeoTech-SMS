import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Print from 'expo-print';
import {
  Home, Mail, ArrowLeftRight, Download, File, Check,
} from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe, type Child,
} from '../../data/childrenStore';
import { getDocuments, fileKind, type SchoolDocument, type FileKind } from '../../data/documentsStore';

const CORAL = '#F5765C';
const CORAL_DARK = '#F0674B';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const BADGE: Record<Exclude<FileKind, 'generic'>, { color: string; label: string }> = {
  pdf: { color: '#D93025', label: 'PDF' },
  doc: { color: '#1B6AC9', label: 'DOC' },
  xls: { color: '#1E7E45', label: 'XLS' },
};

export default function ParentDocumentsScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const documents = useMemo(() => getDocuments(child.id), [child.id]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));

  const download = async (doc: SchoolDocument) => {
    try {
      setBusyId(doc.id);
      await Print.printAsync({ html: buildHTML(doc, child.name) });
    } catch {
      Alert.alert('Download Failed', 'Could not open the document. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Coral header with angled base ── */}
      <LinearGradient colors={[CORAL, CORAL_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My Documents</Text>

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

        {/* ── Documents ── */}
        {documents.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No documents have been shared yet.</Text>
          </View>
        ) : documents.map(doc => (
          <View key={doc.id} style={styles.card}>
            <Text style={styles.label}>File Name:</Text>
            <View style={styles.fileRow}>
              <FileIcon kind={fileKind(doc.fileName)} />
              <Text style={styles.fileName} numberOfLines={2}>{doc.fileName}</Text>
            </View>

            <Text style={styles.label}>Type:</Text>
            <Text style={styles.value}>{doc.type}</Text>

            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>{doc.date}</Text>

            <View style={styles.downloadRow}>
              <Text style={styles.label}>Download:</Text>
              {doc.downloadable && (
                <TouchableOpacity
                  onPress={() => download(doc)}
                  hitSlop={12}
                  activeOpacity={0.6}
                  disabled={busyId === doc.id}
                >
                  <Download
                    size={wp('6.5%')}
                    color={busyId === doc.id ? '#C4CBD6' : '#1F2937'}
                    strokeWidth={2}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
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
                  {active && <Check size={wp('4.5%')} color={CORAL_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function FileIcon({ kind }: { kind: FileKind }) {
  if (kind === 'generic') {
    return <File size={wp('6%')} color="#B9C6D6" strokeWidth={1.6} />;
  }
  const { color, label } = BADGE[kind];
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const buildHTML = (doc: SchoolDocument, childName: string) => `
  <html>
    <head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
    <body style="font-family: -apple-system, Roboto, Helvetica, sans-serif; padding: 32px; color: #1F2937;">
      <div style="border-bottom: 3px solid #F0674B; padding-bottom: 12px; margin-bottom: 24px;">
        <h1 style="margin: 0; font-size: 22px;">${escapeHtml(doc.fileName)}</h1>
        <p style="margin: 6px 0 0; color: #6B7280; font-size: 13px;">
          ${escapeHtml(doc.type)} &middot; ${escapeHtml(doc.date)}
        </p>
      </div>
      <p style="margin: 0 0 8px; color: #6B7280; font-size: 13px;">Student</p>
      <p style="margin: 0 0 24px; font-size: 16px; font-weight: 600;">${escapeHtml(childName)}</p>
      <p style="font-size: 15px; line-height: 1.6;">${escapeHtml(doc.body ?? '')}</p>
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

  /* Document cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('4.5%'),
    paddingTop: hp('1.6%'),
    paddingBottom: hp('2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  label: { fontSize: wp('4.2%'), color: '#1F2937', fontWeight: '700', marginTop: hp('1.4%') },
  value: { fontSize: wp('4.2%'), color: '#1F2937', marginTop: hp('0.6%') },
  fileRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginTop: hp('0.8%'),
  },
  fileName: { flex: 1, fontSize: wp('4.2%'), color: '#94A3B8' },
  badge: {
    width: wp('6%'), height: wp('7%'), borderRadius: wp('0.8%'),
    justifyContent: 'flex-end', alignItems: 'center', paddingBottom: hp('0.2%'),
  },
  badgeText: { fontSize: wp('1.9%'), color: '#FFFFFF', fontWeight: '800' },
  downloadRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  emptyText: {
    fontSize: wp('3.6%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('3%'),
  },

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
  switcherRowActive: { backgroundColor: '#FEE9E4', borderColor: CORAL_DARK },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
