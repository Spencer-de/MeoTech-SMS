import { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Send, MoreVertical } from 'lucide-react-native';
import { Avatar } from '../../components/ui/Avatar';

type Message = {
  id: number;
  text: string;
  fromMe: boolean;
  time: string;
  read: boolean;
};

type ChatData = {
  name: string;
  role: string;
  subject?: string;
  online: boolean;
  color: string;
  messages: Message[];
};

const chatData: Record<string, ChatData> = {
  '1': {
    name: 'Mr. Smith', role: 'Teacher', subject: 'Mathematics', online: true, color: '#8B5CF6',
    messages: [
      { id: 1, text: 'Hi John, just wanted to check in — how are you finding the new calculus chapter?',          fromMe: false, time: '8:50 AM', read: true },
      { id: 2, text: 'Hi Mr. Smith! It\'s a bit challenging but I\'m working through it. The chain rule trips me up.',fromMe: true,  time: '9:00 AM', read: true },
      { id: 3, text: 'That\'s completely normal at first. Try to think of it as peeling an onion — outer function first, then inner. I\'ll post some extra practice problems this afternoon.', fromMe: false, time: '9:05 AM', read: true },
      { id: 4, text: 'That analogy actually helps! Thank you. I\'ll look out for them.',                           fromMe: true,  time: '9:08 AM', read: true },
      { id: 5, text: 'Great work on the last problem set, John! You scored 48/50. Keep it up!',                   fromMe: false, time: '9:20 AM', read: false },
    ],
  },
  '2': {
    name: 'Ms. Lee', role: 'Teacher', subject: 'Physics', online: false, color: '#3B82F6',
    messages: [
      { id: 1, text: 'John, your Wave Motion Lab Report has been graded. You scored 38/40 — excellent analysis!',  fromMe: false, time: '7:55 AM', read: true },
      { id: 2, text: 'Thank you so much, Ms. Lee! I worked really hard on the interference section.',              fromMe: true,  time: '8:10 AM', read: true },
      { id: 3, text: 'It showed! One small note: include more uncertainty analysis in your data tables next time.', fromMe: false, time: '8:15 AM', read: true },
      { id: 4, text: 'Noted, I\'ll make sure to include that. Should I redo that section?',                       fromMe: true,  time: '8:20 AM', read: true },
      { id: 5, text: 'No need to redo it — just keep it in mind for the next lab. Also, please review the wave experiment notes before Thursday\'s class.', fromMe: false, time: '8:45 AM', read: false },
    ],
  },
  '3': {
    name: 'Admin Office', role: 'Admin', online: true, color: '#EF4444',
    messages: [
      { id: 1, text: 'Dear John, your Term 2 fee payment has been received. Thank you.',                          fromMe: false, time: 'Apr 10', read: true },
      { id: 2, text: 'Thank you for the confirmation!',                                                            fromMe: true,  time: 'Apr 10', read: true },
      { id: 3, text: 'Your fee receipt for Term 2 has been generated and is available in the student portal.',    fromMe: false, time: 'Yesterday', read: true },
    ],
  },
  '4': {
    name: 'Mrs. Adams', role: 'Teacher', subject: 'English', online: false, color: '#10B981',
    messages: [
      { id: 1, text: 'Hi John! I\'ve reviewed your essay draft on Modern Literature. Overall very good structure.',fromMe: false, time: '2:30 PM', read: true },
      { id: 2, text: 'Thank you, Mrs. Adams! I spent a lot of time on the thesis.',                               fromMe: true,  time: '2:35 PM', read: true },
      { id: 3, text: 'It\'s strong. My main suggestion is to develop your second body paragraph more — you rush through the comparison. Use a direct quote from the text.',fromMe: false, time: '2:40 PM', read: true },
      { id: 4, text: 'I\'ve left comments on your essay draft. Check it when you can.',                           fromMe: false, time: 'Yesterday', read: false },
    ],
  },
  '5': {
    name: 'Dr. Patel', role: 'Teacher', subject: 'Chemistry', online: false, color: '#EF4444',
    messages: [
      { id: 1, text: 'John, the Organic Chemistry Worksheet was due yesterday. Is everything okay?',               fromMe: false, time: 'Apr 18', read: true },
      { id: 2, text: 'I\'m so sorry Dr. Patel, I lost track of the date. Can I still submit it?',                fromMe: true,  time: 'Apr 18', read: true },
      { id: 3, text: 'I\'ll accept it with a small deduction. Please submit by this Friday without fail.',        fromMe: false, time: 'Apr 18', read: true },
      { id: 4, text: 'Don\'t forget — worksheet submission is required this Friday.',                             fromMe: false, time: 'Apr 18', read: false },
    ],
  },
  '6': {
    name: 'Ms. Green', role: 'Teacher', subject: 'Biology', online: true, color: '#6366F1',
    messages: [
      { id: 1, text: 'Hi John! Heads up — Thursday\'s Biology class has been rescheduled.',                       fromMe: false, time: 'Apr 17', read: true },
      { id: 2, text: 'Oh! When is the new time?',                                                                  fromMe: true,  time: 'Apr 17', read: true },
      { id: 3, text: 'It\'s moved to Friday at 2:00 PM — same lab (Lab 2). The Thursday slot is needed for maintenance.', fromMe: false, time: 'Apr 17', read: true },
      { id: 4, text: 'Lab session has been rescheduled. See the updated timetable.',                              fromMe: false, time: 'Apr 17', read: false },
    ],
  },
};

export default function MessageChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chat = chatData[id ?? '1'];

  const [messages, setMessages] = useState<Message[]>(chat?.messages ?? []);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  function sendMessage() {
    const text = inputText.trim();
    if (!text) return;
    const newMsg: Message = {
      id: messages.length + 1,
      text,
      fromMe: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }

  if (!chat) return null;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* ── Header ── */}
        <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)/messages')}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <View style={styles.avatarWrap}>
              <Avatar name={chat.name} size={wp('10%')} backgroundColor={`${chat.color}50`} />
              {chat.online && <View style={styles.onlineDot} />}
            </View>
            <View>
              <Text style={styles.headerName}>{chat.name}</Text>
              <Text style={styles.headerSub}>
                {chat.online ? '🟢 Online' : '⚪ Offline'}
                {chat.subject ? ` · ${chat.subject}` : ''}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.moreBtn}>
            <MoreVertical size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
        </LinearGradient>

        {/* ── Messages ── */}
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.msgList}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.map((msg, i) => {
            const showTime = i === 0 || messages[i - 1].time !== msg.time;
            return (
              <View key={msg.id}>
                {showTime && (
                  <Text style={styles.timeStamp}>{msg.time}</Text>
                )}
                <View style={[styles.bubbleRow, msg.fromMe && styles.bubbleRowMe]}>
                  {!msg.fromMe && (
                    <View style={styles.senderAvatar}>
                      <Avatar name={chat.name} size={wp('7.5%')} backgroundColor={`${chat.color}30`} />
                    </View>
                  )}
                  <View style={[
                    styles.bubble,
                    msg.fromMe ? styles.bubbleMe : styles.bubbleThem,
                    { maxWidth: wp('70%') },
                  ]}>
                    <Text style={[styles.bubbleText, msg.fromMe && styles.bubbleTextMe]}>
                      {msg.text}
                    </Text>
                    {msg.fromMe && (
                      <Text style={styles.readReceipt}>{msg.read ? '✓✓' : '✓'}</Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
          <View style={{ height: hp('1%') }} />
        </ScrollView>

        {/* ── Input Bar ── */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: inputText.trim() ? '#8B5CF6' : '#E5E7EB' }]}
            onPress={sendMessage}
            activeOpacity={0.8}
          >
            <Send size={wp('4.5%')} color={inputText.trim() ? '#FFFFFF' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2%'),
    gap: wp('3%'),
  },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  avatarWrap: { position: 'relative' },
  onlineDot: {
    position: 'absolute', bottom: 0, right: 0,
    width: wp('2.8%'), height: wp('2.8%'), borderRadius: wp('1.4%'),
    backgroundColor: '#4ADE80', borderWidth: 2, borderColor: '#7C3AED',
  },
  headerName: { fontSize: wp('4.2%'), fontWeight: '700', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },
  moreBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },

  msgList: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },

  timeStamp: { textAlign: 'center', fontSize: wp('3%'), color: '#9CA3AF', marginVertical: hp('1%') },

  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: hp('1%') },
  bubbleRowMe: { justifyContent: 'flex-end' },
  senderAvatar: { marginRight: wp('2%'), marginBottom: hp('0.2%') },

  bubble: {
    borderRadius: wp('4%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
  },
  bubbleMe: {
    backgroundColor: '#8B5CF6',
    borderBottomRightRadius: wp('1%'),
  },
  bubbleThem: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: wp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  bubbleText: { fontSize: wp('3.8%'), color: '#1F2937', lineHeight: wp('5.5%') },
  bubbleTextMe: { color: '#FFFFFF' },
  readReceipt: { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.7)', textAlign: 'right', marginTop: hp('0.3%') },

  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F3F4F6',
    gap: wp('2.5%'),
  },
  input: {
    flex: 1, minHeight: hp('5.5%'), maxHeight: hp('14%'),
    backgroundColor: '#F9FAFB', borderRadius: wp('5%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },
  sendBtn: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
});
