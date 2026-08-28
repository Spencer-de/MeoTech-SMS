import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Pencil, Trash2, X, Save, Shield, GraduationCap, User,
} from 'lucide-react-native';
import {
  getSentMessageById, updateSentMessage, deleteSentMessage, subscribe,
  type SentMessage,
} from '../../data/notificationsStore';

export default function SentMessageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const msgId = Number(id);

  const [msg, setMsg] = useState<SentMessage | undefined>(getSentMessageById(msgId));
  const [editMode, setEditMode] = useState(false);
  const [dSubject, setDSubject] = useState('');
  const [dMessage, setDMessage] = useState('');
  const [dRecipients, setDRecipients] = useState<{ name: string; email: string }[]>([]);

  const refresh = useCallback(() => setMsg(getSentMessageById(msgId)), [msgId]);
  useEffect(() => { refresh(); return subscribe(refresh); }, [refresh]);

  useEffect(() => {
    if (!editMode && msg) {
      setDSubject(msg.subject);
      setDMessage(msg.message);
      setDRecipients(msg.recipients);
    }
  }, [editMode, msg]);

  if (!msg) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.errorText}>Message not found.</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const accentColor = msg.recipientType === 'admin' ? '#10B981' : msg.recipientType === 'teacher' ? '#F59E0B' : '#3B82F6';
  const accentBg    = msg.recipientType === 'admin' ? '#D1FAE5' : msg.recipientType === 'teacher' ? '#FEF3C7' : '#DBEAFE';
  const RecipIcon   = msg.recipientType === 'admin' ? Shield : msg.recipientType === 'teacher' ? GraduationCap : User;
  const typeLabel   = msg.recipientType === 'admin' ? 'Admin' : msg.recipientType === 'teacher' ? 'Teachers' : 'Parents';

  const startEdit = () => {
    setDSubject(msg.subject);
    setDMessage(msg.message);
    setDRecipients(msg.recipients);
    setEditMode(true);
  };

  const cancelEdit = () => setEditMode(false);

  const saveEdit = () => {
    if (!dSubject.trim()) { Alert.alert('Missing', 'Please enter a subject.'); return; }
    if (!dMessage.trim()) { Alert.alert('Missing', 'Please enter a message.'); return; }
    if (dRecipients.length === 0) { Alert.alert('No Recipients', 'Please keep at least one recipient.'); return; }
    updateSentMessage(msg.id, {
      subject: dSubject.trim(),
      message: dMessage.trim(),
      recipients: dRecipients,
    });
    setEditMode(false);
    Alert.alert('Saved', 'Message updated.');
  };

  const removeRecipient = (email: string) =>
    setDRecipients(prev => prev.filter(r => r.email !== email));

  const handleDelete = () => {
    Alert.alert(
      'Delete Message',
      'Delete this sent message? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteSentMessage(msg.id);
            router.canGoBack() ? router.back() : router.push('/(teacher)/notifications' as any);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >

        {/* Coral header */}
        <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.iconCircle}
              activeOpacity={0.8}
              onPress={() => (router.canGoBack() ? router.back() : router.push('/(teacher)/notifications' as any))}
            >
              <ArrowLeft size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Sent Message</Text>

            {editMode ? (
              <TouchableOpacity style={styles.headerActionBtn} activeOpacity={0.85} onPress={cancelEdit}>
                <X size={wp('5%')} color="#FFFFFF" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.headerActionBtn} activeOpacity={0.85} onPress={startEdit}>
                <Pencil size={wp('4.5%')} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: hp('3%') }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Meta card */}
          <View style={styles.metaCard}>
            <View style={[styles.metaAvatar, { backgroundColor: accentBg }]}>
              <RecipIcon size={wp('6%')} color={accentColor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaTo}>To {typeLabel}</Text>
              <Text style={styles.metaTime}>{msg.time}</Text>
            </View>
          </View>

          {/* Recipients */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Recipients</Text>
            <View style={styles.emailField}>
              {(editMode ? dRecipients : msg.recipients).length === 0 ? (
                <Text style={styles.emailPlaceholder}>No recipients</Text>
              ) : (
                <View style={styles.chipsRow}>
                  {(editMode ? dRecipients : msg.recipients).map(r => (
                    <View key={r.email} style={styles.emailChip}>
                      <Text style={styles.emailChipText} numberOfLines={1}>{r.email}</Text>
                      {editMode && (
                        <TouchableOpacity onPress={() => removeRecipient(r.email)} hitSlop={8}>
                          <X size={wp('3.5%')} color="#6B7280" />
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Subject */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Subject</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={dSubject}
                onChangeText={setDSubject}
                placeholder="Enter a subject"
                placeholderTextColor="#9CA3AF"
              />
            ) : (
              <View style={styles.readBlock}>
                <Text style={styles.readBlockText}>{msg.subject}</Text>
              </View>
            )}
          </View>

          {/* Message */}
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Message</Text>
            {editMode ? (
              <TextInput
                style={[styles.input, styles.messageInput]}
                value={dMessage}
                onChangeText={setDMessage}
                placeholder="Type your message…"
                placeholderTextColor="#9CA3AF"
                multiline
                textAlignVertical="top"
              />
            ) : (
              <View style={[styles.readBlock, { minHeight: hp('14%') }]}>
                <Text style={styles.readBlockText}>{msg.message}</Text>
              </View>
            )}
          </View>

          {/* Actions */}
          <View style={styles.actionRow}>
            {editMode ? (
              <>
                <TouchableOpacity style={styles.cancelBtn} activeOpacity={0.85} onPress={cancelEdit}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitBtn} activeOpacity={0.85} onPress={saveEdit}>
                  <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.submitBtnInner}>
                    <Save size={wp('4%')} color="#FFFFFF" />
                    <Text style={styles.submitBtnText}>Save Changes</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity style={styles.deleteBtn} activeOpacity={0.85} onPress={handleDelete}>
                  <Trash2 size={wp('4%')} color="#EF4444" />
                  <Text style={styles.deleteBtnText}>Delete</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitBtn} activeOpacity={0.85} onPress={startEdit}>
                  <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.submitBtnInner}>
                    <Pencil size={wp('4%')} color="#FFFFFF" />
                    <Text style={styles.submitBtnText}>Edit</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: hp('1%') },
  errorText: { fontSize: wp('4%'), color: '#6B7280' },
  backLink: { fontSize: wp('3.8%'), color: '#EF4444', fontWeight: '600' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3%'),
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
  headerActionBtn: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },

  /* Meta */
  metaCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginHorizontal: wp('4%'), marginTop: hp('2%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: wp('3.5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  metaAvatar: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('6%'),
    justifyContent: 'center', alignItems: 'center',
  },
  metaTo: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  metaTime: { fontSize: wp('3.2%'), color: '#9CA3AF', marginTop: hp('0.3%') },

  /* Fields */
  fieldWrap: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  fieldLabel: { fontSize: wp('3.5%'), color: '#374151', fontWeight: '700', marginBottom: hp('0.7%') },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },
  messageInput: { height: hp('15%'), paddingTop: hp('1.3%') },
  readBlock: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
  },
  readBlockText: { fontSize: wp('3.8%'), color: '#1F2937', lineHeight: wp('5.6%') },

  /* Email chips */
  emailField: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.3%'),
    minHeight: hp('5.5%'),
  },
  emailPlaceholder: { fontSize: wp('3.6%'), color: '#9CA3AF' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%') as any },
  emailChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: '#FEE2E2', borderRadius: wp('3%'),
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.5%'),
    maxWidth: wp('70%'),
  },
  emailChipText: { fontSize: wp('3%'), color: '#B91C1C', fontWeight: '600' },

  /* Actions */
  actionRow: {
    flexDirection: 'row', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingTop: hp('3%'),
  },
  cancelBtn: {
    flex: 1, paddingVertical: hp('1.7%'),
    borderRadius: wp('3%'),
    borderWidth: 1.5, borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: wp('4%'), color: '#6B7280', fontWeight: '700' },
  deleteBtn: {
    flex: 1, paddingVertical: hp('1.7%'),
    borderRadius: wp('3%'),
    borderWidth: 1.5, borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center', gap: wp('1.5%'),
  },
  deleteBtnText: { fontSize: wp('3.8%'), color: '#EF4444', fontWeight: '700' },
  submitBtn: { flex: 2, borderRadius: wp('3%'), overflow: 'hidden' },
  submitBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.7%'),
  },
  submitBtnText: { fontSize: wp('4%'), color: '#FFFFFF', fontWeight: '700' },
});
