import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Shield, User, Send, Clock, MessageCircle, GraduationCap,
} from 'lucide-react-native';
import {
  getNotificationById, addReply, subscribe,
  type Notification,
} from '../../data/notificationsStore';

const QUICK_REPLIES: Record<'admin' | 'parent' | 'teacher', string[]> = {
  admin:   ['Noted, thank you.', 'I will attend.', 'Done, submitted.'],
  parent:  ['Thank you for reaching out.', 'I will look into this.', "Let's schedule a meeting."],
  teacher: ['Sure, I can cover that.', 'Great idea, let us collaborate!', 'I will check and get back to you.'],
};

export default function NotificationThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const notifId = Number(id);

  const [notif, setNotif]       = useState<Notification | undefined>(getNotificationById(notifId));
  const [replyText, setReplyText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const refresh = useCallback(() => setNotif({ ...getNotificationById(notifId)! }), [notifId]);
  useEffect(() => { refresh(); return subscribe(refresh); }, [refresh]);

  if (!notif) return null;

  // Coral palette for outgoing; sender accent driven by type
  const accentColor = notif.type === 'admin' ? '#10B981' : notif.type === 'teacher' ? '#F59E0B' : '#3B82F6';
  const accentBg    = notif.type === 'admin' ? '#D1FAE5' : notif.type === 'teacher' ? '#FEF3C7' : '#DBEAFE';
  const SenderIcon  = notif.type === 'admin' ? Shield : notif.type === 'teacher' ? GraduationCap : User;
  const typeLabel   = notif.type === 'admin' ? 'Admin' : notif.type === 'teacher' ? 'Teacher' : 'Parent';

  const handleSend = () => {
    if (!replyText.trim()) return;
    addReply(notifId, replyText.trim());
    setReplyText('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleQuickReply = (text: string) => setReplyText(text);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={hp('1%')}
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

            <View style={[styles.headerAvatar, { backgroundColor: accentBg }]}>
              <SenderIcon size={wp('5%')} color={accentColor} />
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.headerName} numberOfLines={1}>{notif.senderName}</Text>
              <Text style={styles.headerRole} numberOfLines={1}>{notif.senderRole}</Text>
            </View>

            <View style={styles.headerTypePill}>
              <Text style={styles.headerTypePillText}>{typeLabel}</Text>
            </View>
          </View>

          {/* Subject strip */}
          <View style={styles.subjectStrip}>
            <View style={styles.subjectLeft}>
              <MessageCircle size={wp('3.8%')} color="rgba(255,255,255,0.9)" />
              <Text style={styles.subjectText} numberOfLines={2}>{notif.subject}</Text>
            </View>
            <View style={styles.timeRow}>
              <Clock size={wp('3%')} color="rgba(255,255,255,0.85)" />
              <Text style={styles.timeText}>{notif.time}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Message thread */}
        <ScrollView
          ref={scrollRef}
          style={styles.thread}
          contentContainerStyle={styles.threadContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          <View style={styles.dateDivider}>
            <View style={styles.dateLine} />
            <Text style={styles.dateLabel}>{notif.time}</Text>
            <View style={styles.dateLine} />
          </View>

          {/* Original message — incoming */}
          <View style={styles.rowIncoming}>
            <View style={[styles.bubbleAvatar, { backgroundColor: accentBg }]}>
              <SenderIcon size={wp('3.8%')} color={accentColor} />
            </View>
            <View style={styles.bubbleIncomingWrap}>
              <Text style={styles.bubbleSender}>{notif.senderName}</Text>
              <View style={[styles.bubbleIncoming, { backgroundColor: accentBg, borderColor: `${accentColor}25` }]}>
                <Text style={styles.bubbleIncomingText}>{notif.message}</Text>
              </View>
              <Text style={styles.bubbleTime}>{notif.time}</Text>
            </View>
          </View>

          {/* Replies */}
          {notif.replies.map((reply, i) => {
            const isMe = reply.from === 'You';
            return isMe ? (
              <View key={i} style={styles.rowOutgoing}>
                <View style={styles.bubbleOutgoingWrap}>
                  <LinearGradient
                    colors={['#F87171', '#EF4444'] as const}
                    style={styles.bubbleOutgoing}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.bubbleOutgoingText}>{reply.text}</Text>
                  </LinearGradient>
                  <Text style={[styles.bubbleTime, { textAlign: 'right' }]}>{reply.time}</Text>
                </View>
                <View style={styles.myAvatar}>
                  <Text style={styles.myAvatarText}>MJ</Text>
                </View>
              </View>
            ) : (
              <View key={i} style={styles.rowIncoming}>
                <View style={[styles.bubbleAvatar, { backgroundColor: accentBg }]}>
                  <SenderIcon size={wp('3.8%')} color={accentColor} />
                </View>
                <View style={styles.bubbleIncomingWrap}>
                  <Text style={styles.bubbleSender}>{reply.from}</Text>
                  <View style={[styles.bubbleIncoming, { backgroundColor: accentBg, borderColor: `${accentColor}25` }]}>
                    <Text style={styles.bubbleIncomingText}>{reply.text}</Text>
                  </View>
                  <Text style={styles.bubbleTime}>{reply.time}</Text>
                </View>
              </View>
            );
          })}

          <View style={{ height: hp('2%') }} />
        </ScrollView>

        {/* Quick replies */}
        {replyText === '' && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickReplies}
            style={styles.quickRepliesBar}
          >
            {QUICK_REPLIES[notif.type].map(qr => (
              <TouchableOpacity key={qr} style={styles.quickChip} onPress={() => handleQuickReply(qr)}>
                <Text style={styles.quickChipText}>{qr}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Reply input */}
        <View style={styles.replyBar}>
          <View style={styles.myAvatarSmall}>
            <Text style={styles.myAvatarSmallText}>MJ</Text>
          </View>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Type a reply…"
              placeholderTextColor="#9CA3AF"
              value={replyText}
              onChangeText={setReplyText}
              multiline
              maxLength={500}
            />
          </View>
          <TouchableOpacity
            onPress={handleSend}
            disabled={!replyText.trim()}
            style={[styles.sendBtn, !replyText.trim() && { opacity: 0.4 }]}
          >
            <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.sendBtnInner}>
              <Send size={wp('4.5%')} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1%'),
    paddingBottom: hp('2.5%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('1.5%') },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
    flexShrink: 0,
  },
  headerAvatar: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('5%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  headerInfo:   { flex: 1 },
  headerName:   { fontSize: wp('4%'), fontWeight: '800', color: '#FFFFFF' },
  headerRole:   { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.15%') },
  headerTypePill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('4%'), flexShrink: 0,
  },
  headerTypePillText: { fontSize: wp('2.8%'), fontWeight: '700', color: '#FFFFFF' },

  subjectStrip: {
    backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    gap: hp('0.6%'),
  },
  subjectLeft:  { flexDirection: 'row', alignItems: 'flex-start', gap: wp('2%') },
  subjectText:  { flex: 1, fontSize: wp('3.5%'), fontWeight: '700', color: '#FFFFFF', lineHeight: wp('5%') },
  timeRow:      { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  timeText:     { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.85)' },

  /* Thread */
  thread:        { flex: 1, backgroundColor: '#F5F5F5' },
  threadContent: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },

  dateDivider: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2%') },
  dateLine:    { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dateLabel:   { fontSize: wp('3%'), color: '#9CA3AF', fontWeight: '600' },

  /* Incoming bubble */
  rowIncoming:       { flexDirection: 'row', alignItems: 'flex-end', gap: wp('2.5%'), marginBottom: hp('1.8%'), paddingRight: wp('12%') },
  bubbleAvatar: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  bubbleIncomingWrap: { flex: 1, gap: hp('0.4%') },
  bubbleSender:       { fontSize: wp('2.8%'), fontWeight: '700', color: '#6B7280', marginLeft: wp('1%') },
  bubbleIncoming: {
    borderRadius: wp('4%'), borderTopLeftRadius: wp('1%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
    borderWidth: 1,
  },
  bubbleIncomingText: { fontSize: wp('3.8%'), color: '#1F2937', lineHeight: wp('5.8%') },
  bubbleTime:         { fontSize: wp('2.8%'), color: '#9CA3AF', marginLeft: wp('1%') },

  /* Outgoing bubble */
  rowOutgoing:        { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end', gap: wp('2.5%'), marginBottom: hp('1.8%'), paddingLeft: wp('12%') },
  bubbleOutgoingWrap: { flex: 1, alignItems: 'flex-end', gap: hp('0.4%') },
  bubbleOutgoing: {
    borderRadius: wp('4%'), borderBottomRightRadius: wp('1%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
  },
  bubbleOutgoingText: { fontSize: wp('3.8%'), color: '#FFFFFF', lineHeight: wp('5.8%') },
  myAvatar: {
    width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'),
    backgroundColor: '#EF4444', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  myAvatarText: { fontSize: wp('2.8%'), fontWeight: '800', color: '#FFFFFF' },

  /* Quick replies */
  quickRepliesBar: { backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F3F4F6', maxHeight: hp('7%') },
  quickReplies:    { paddingHorizontal: wp('4%'), paddingVertical: hp('1%'), gap: wp('2%') },
  quickChip: {
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.7%'),
    borderRadius: wp('5%'), backgroundColor: '#FEF2F2',
    borderWidth: 1, borderColor: '#FECACA',
  },
  quickChipText: { fontSize: wp('3%'), color: '#EF4444', fontWeight: '600' },

  /* Reply bar */
  replyBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: wp('2.5%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F3F4F6',
  },
  myAvatarSmall: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: '#EF4444', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  myAvatarSmallText: { fontSize: wp('3%'), fontWeight: '800', color: '#FFFFFF' },
  inputWrap: {
    flex: 1, backgroundColor: '#F9FAFB', borderRadius: wp('5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1%'),
    minHeight: hp('5.5%'), justifyContent: 'center',
  },
  input: { fontSize: wp('3.8%'), color: '#1F2937', maxHeight: hp('12%') },
  sendBtn:      { flexShrink: 0 },
  sendBtnInner: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
});
