import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Megaphone, Send, Users, Clock, AlertCircle } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const AUDIENCE = ['All Students', 'Primary 4A', 'Primary 5A', 'Primary 6A', 'JHS 1', 'JHS 2', 'JHS 3'];
const TYPES = [
  { label: 'General',    color: '#059669', bg: '#D1FAE5' },
  { label: 'Assignment', color: '#3B82F6', bg: '#DBEAFE' },
  { label: 'Reminder',   color: '#F59E0B', bg: '#FEF3C7' },
  { label: 'Urgent',     color: '#EF4444', bg: '#FEE2E2' },
];

const pastAnnouncements = [
  { id: 1, title: 'Number Work Exercise 5 Posted', audience: 'Primary 4A',   type: 'Assignment', time: '9:15 AM · Today' },
  { id: 2, title: 'Mid-Term Exam Date Confirmed',  audience: 'All Students', type: 'Reminder',   time: 'Yesterday' },
  { id: 3, title: 'Class Moved to Room 12',        audience: 'JHS 1',        type: 'General',    time: 'Apr 18' },
];

const typeConfig: Record<string, { color: string; bg: string }> = {
  General:    { color: '#059669', bg: '#D1FAE5' },
  Assignment: { color: '#3B82F6', bg: '#DBEAFE' },
  Reminder:   { color: '#F59E0B', bg: '#FEF3C7' },
  Urgent:     { color: '#EF4444', bg: '#FEE2E2' },
};

export default function AnnounceScreen() {
  const { highlight } = useLocalSearchParams<{ highlight?: string }>();
  const [audience, setAudience]     = useState('All Students');
  const [type,     setType]         = useState('General');
  const [title,    setTitle]        = useState('');
  const [message,  setMessage]      = useState('');

  const handleSend = () => {
    if (!title.trim())   { Alert.alert('Missing Title',   'Please enter an announcement title.'); return; }
    if (!message.trim()) { Alert.alert('Missing Message', 'Please write your announcement.'); return; }
    Alert.alert('Sent!', `Announcement sent to ${audience}.`, [
      { text: 'OK', onPress: () => router.push('/(teacher)/' as any) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Megaphone size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.headerTitle}>Announcement</Text>
          </View>
          <View style={{ width: wp('9%') }} />
        </View>
      </LinearGradient>

      {highlight && (
        <View style={styles.pendingBanner}>
          <AlertCircle size={wp('4.5%')} color="#DC2626" />
          <View style={{ flex: 1 }}>
            <Text style={styles.pendingBannerLabel}>Pending Action</Text>
            <Text style={styles.pendingBannerText}>{highlight}</Text>
          </View>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Audience */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Send To</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {AUDIENCE.map(a => (
              <TouchableOpacity
                key={a}
                style={[styles.chip, audience === a && styles.chipActive]}
                onPress={() => setAudience(a)}
              >
                <Users size={wp('3%')} color={audience === a ? '#FFFFFF' : '#059669'} />
                <Text style={[styles.chipText, audience === a && styles.chipTextActive]}>{a}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Type */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Type</Text>
          <View style={styles.typeRow}>
            {TYPES.map(t => (
              <TouchableOpacity
                key={t.label}
                style={[styles.typeChip, { backgroundColor: type === t.label ? t.color : t.bg }]}
                onPress={() => setType(t.label)}
              >
                <Text style={[styles.typeText, { color: type === t.label ? '#FFFFFF' : t.color }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Title */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Assignment Due Reminder"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Message */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Message</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Write your announcement here..."
            placeholderTextColor="#9CA3AF"
            value={message}
            onChangeText={setMessage}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Send Button */}
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend} activeOpacity={0.85}>
          <LinearGradient colors={['#059669', '#047857']} style={styles.sendBtnInner}>
            <Send size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.sendBtnText}>Send Announcement</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Past Announcements */}
        <View style={styles.pastSection}>
          <Text style={styles.sectionTitle}>Recent Announcements</Text>
          {pastAnnouncements.map(a => {
            const cfg = typeConfig[a.type] ?? typeConfig.General;
            return (
              <Card key={a.id} style={styles.pastCard}>
                <View style={styles.pastRow}>
                  <View style={[styles.pastIconWrap, { backgroundColor: cfg.bg }]}>
                    <Megaphone size={wp('4.5%')} color={cfg.color} />
                  </View>
                  <View style={styles.pastInfo}>
                    <Text style={styles.pastTitle}>{a.title}</Text>
                    <View style={styles.pastMeta}>
                      <View style={[styles.typePill, { backgroundColor: cfg.bg }]}>
                        <Text style={[styles.typePillText, { color: cfg.color }]}>{a.type}</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Users size={wp('3%')} color="#6B7280" />
                        <Text style={styles.metaText}>{a.audience}</Text>
                      </View>
                    </View>
                    <View style={styles.timeRow}>
                      <Clock size={wp('3%')} color="#9CA3AF" />
                      <Text style={styles.timeText}>{a.time}</Text>
                    </View>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },

  content: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },

  fieldGroup: { marginBottom: hp('2.5%') },
  fieldLabel: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1%') },

  chipRow: { flexDirection: 'row', gap: wp('2%') },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'), backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  chipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  chipText: { fontSize: wp('3.3%'), color: '#374151', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2.5%') },
  typeChip: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.9%'),
    borderRadius: wp('3%'),
  },
  typeText: { fontSize: wp('3.5%'), fontWeight: '700' },

  input: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#D1FAE5',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },
  textArea: { minHeight: hp('15%'), textAlignVertical: 'top' },

  sendBtn: { borderRadius: wp('4%'), overflow: 'hidden', marginBottom: hp('3%') },
  sendBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2.5%'), paddingVertical: hp('2%'),
  },
  sendBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },

  pastSection: {},
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },
  pastCard: { marginBottom: hp('1.2%'), padding: hp('1.5%') },
  pastRow: { flexDirection: 'row', gap: wp('3%') },
  pastIconWrap: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('2.8%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  pastInfo: { flex: 1 },
  pastTitle: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('0.5%') },
  pastMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.4%') },
  typePill: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('2%') },
  typePillText: { fontSize: wp('2.8%'), fontWeight: '700' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  metaText: { fontSize: wp('3%'), color: '#6B7280' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  timeText: { fontSize: wp('3%'), color: '#9CA3AF' },

  pendingBanner: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FEE2E2', borderBottomWidth: 1, borderBottomColor: '#FECACA',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
  },
  pendingBannerLabel: { fontSize: wp('2.8%'), fontWeight: '700', color: '#DC2626', marginBottom: hp('0.2%') },
  pendingBannerText:  { fontSize: wp('3.5%'), fontWeight: '600', color: '#1F2937' },
});
