import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, Download, CheckCircle2,
  FileText, FileSpreadsheet, FileImage, File as FileIcon,
} from 'lucide-react-native';

type DocKind = 'pdf' | 'doc' | 'sheet' | 'image' | 'general';

type Document = {
  id: number;
  fileName: string;
  type: string;
  date: string;
  kind: DocKind;
  sender?: string;
  downloadable?: boolean;
};

const documents: Document[] = [
  { id: 1, fileName: 'School Report Spring - Demo Student',  type: 'General Document',  date: '10/07/2024', kind: 'general', sender: 'Form Teacher',  downloadable: false },
  { id: 2, fileName: 'Absent list.doc',                      type: 'Attendance letters',date: '12/12/2024', kind: 'doc',     sender: 'Admin Office',  downloadable: true  },
  { id: 3, fileName: 'Individual Behaviour Report',          type: 'General Document',  date: '12/01/2025', kind: 'pdf',     sender: 'Mrs. Adams',    downloadable: true  },
  { id: 4, fileName: 'Term 2 Fee Statement.pdf',             type: 'Finance',           date: '20/01/2025', kind: 'pdf',     sender: 'Bursar',        downloadable: true  },
  { id: 5, fileName: 'Mathematics Past Questions.pdf',       type: 'Study Material',    date: '02/02/2025', kind: 'pdf',     sender: 'Mr. Smith',     downloadable: true  },
  { id: 6, fileName: 'Mock Results.xlsx',                    type: 'Exam Results',      date: '15/02/2025', kind: 'sheet',   sender: 'Exams Officer', downloadable: true  },
  { id: 7, fileName: 'Sports Day Permission Slip',           type: 'Forms',             date: '01/03/2025', kind: 'pdf',     sender: 'Admin Office',  downloadable: true  },
  { id: 8, fileName: 'Science Lab Safety Briefing.pdf',      type: 'Study Material',    date: '12/03/2025', kind: 'pdf',     sender: 'Dr. Patel',     downloadable: true  },
  { id: 9, fileName: 'Class Photo.jpg',                      type: 'Media',             date: '20/03/2025', kind: 'image',   sender: 'Form Teacher',  downloadable: true  },
];

const KIND_STYLE: Record<DocKind, { icon: any; color: string; bg: string; label: string }> = {
  pdf:     { icon: FileText,        color: '#DC2626', bg: '#FEE2E2', label: 'PDF'   },
  doc:     { icon: FileText,        color: '#2563EB', bg: '#DBEAFE', label: 'DOC'   },
  sheet:   { icon: FileSpreadsheet, color: '#059669', bg: '#D1FAE5', label: 'XLS'   },
  image:   { icon: FileImage,       color: '#7C3AED', bg: '#EDE9FE', label: 'IMG'   },
  general: { icon: FileIcon,        color: '#6B7280', bg: '#F3F4F6', label: 'FILE'  },
};

export default function DocumentsScreen() {
  const [downloaded, setDownloaded] = useState<Set<number>>(new Set());
  const unread = 1;

  const handleDownload = (doc: Document) => {
    if (doc.downloadable === false) {
      Alert.alert('Not available', 'This document is view-only and cannot be downloaded.');
      return;
    }
    if (downloaded.has(doc.id)) {
      Alert.alert(
        doc.fileName,
        'You have already saved this file. Open it again?',
        [{ text: 'OK' }],
      );
      return;
    }
    Alert.alert(
      `Download ${doc.fileName}?`,
      `Sent by ${doc.sender ?? 'School'} · ${doc.date}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download',
          onPress: () => {
            setDownloaded(prev => {
              const next = new Set(prev);
              next.add(doc.id);
              return next;
            });
            Alert.alert('Saved', `${doc.fileName} has been saved to your device.`);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#F87171', '#DC2626'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(student)')}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My Documents</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(student)/messages')}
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {documents.map(doc => {
          const style = KIND_STYLE[doc.kind];
          const Icon = style.icon;
          const isDownloaded = downloaded.has(doc.id);
          const canDownload = doc.downloadable !== false;

          return (
            <View key={doc.id} style={styles.card}>
              <View style={styles.field}>
                <Text style={styles.label}>File Name:</Text>
                <View style={styles.fileRow}>
                  <View style={[styles.fileIcon, { backgroundColor: style.bg }]}>
                    <Icon size={wp('5%')} color={style.color} />
                  </View>
                  <Text style={styles.fileName}>{doc.fileName}</Text>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Type:</Text>
                <Text style={styles.value}>{doc.type}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Date:</Text>
                <Text style={styles.value}>{doc.date}</Text>
              </View>

              {doc.sender && (
                <View style={styles.field}>
                  <Text style={styles.label}>Sent by:</Text>
                  <Text style={styles.value}>{doc.sender}</Text>
                </View>
              )}

              <View style={styles.downloadRow}>
                <Text style={styles.label}>Download:</Text>
                {canDownload ? (
                  <TouchableOpacity
                    onPress={() => handleDownload(doc)}
                    activeOpacity={0.7}
                    style={styles.downloadBtn}
                  >
                    {isDownloaded
                      ? <CheckCircle2 size={wp('6%')} color="#059669" />
                      : <Download size={wp('6%')} color="#1F2937" />}
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.unavailable}>—</Text>
                )}
              </View>
            </View>
          );
        })}
        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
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
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#DC2626', fontWeight: '700' },

  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2%'), gap: hp('1.8%') },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    gap: hp('1.2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  field: { gap: hp('0.4%') },
  label: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937' },
  value: { fontSize: wp('3.8%'), color: '#374151' },

  fileRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  fileIcon: {
    width: wp('9%'),
    height: wp('9%'),
    borderRadius: wp('2%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileName: { flex: 1, fontSize: wp('3.8%'), color: '#374151' },

  downloadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp('0.3%'),
  },
  downloadBtn: { padding: wp('1%') },
  unavailable: { fontSize: wp('4%'), color: '#D1D5DB' },
});
