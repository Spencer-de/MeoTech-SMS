import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Send, MessageCircle } from 'lucide-react-native';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import {
  getChildren, getActiveChild, setActiveChild, addMessage, markTeacherRead, subscribe,
  type Child, type TeacherContact,
} from '../../data/childrenStore';

export default function ParentMessagesScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState(getChildren());
  const [activeTeacher, setActiveTeacher] = useState<TeacherContact | null>(null);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const refresh = useCallback(() => {
    const updated = getActiveChild();
    setChild(updated);
    // keep active teacher in sync
    if (activeTeacher) {
      const found = updated.teachers.find(t => t.id === activeTeacher.id);
      setActiveTeacher(found ?? null);
    }
  }, [activeTeacher]);

  useEffect(() => subscribe(refresh), [refresh]);

  const openChat = (t: TeacherContact) => {
    markTeacherRead(child.id, t.id);
    setActiveTeacher(t);
    setInputText('');
  };

  const sendMessage = () => {
    if (!inputText.trim() || !activeTeacher) return;
    addMessage(child.id, activeTeacher.id, inputText.trim());
    setInputText('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const switchChild = (id: string) => {
    setActiveTeacher(null);
    setActiveChild(id);
  };

  /* ─── Chat View ─── */
  if (activeTeacher) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setActiveTeacher(null)} style={styles.backBtn}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <Avatar name={activeTeacher.name} size={wp('10%')} backgroundColor={activeTeacher.color} />
          <View style={styles.chatHeaderInfo}>
            <Text style={styles.chatHeaderName}>{activeTeacher.name}</Text>
            <Text style={styles.chatHeaderSub}>{activeTeacher.subject}  ·  {child.name}</Text>
          </View>
        </LinearGradient>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={hp('10%')}
        >
          <ScrollView
            ref={scrollRef}
            style={styles.chatBody}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
          >
            {activeTeacher.messages.map(msg => (
              <View
                key={msg.id}
                style={[styles.bubbleWrap, msg.fromParent ? styles.bubbleWrapRight : styles.bubbleWrapLeft]}
              >
                {!msg.fromParent && (
                  <Avatar name={activeTeacher.name} size={wp('8%')} backgroundColor={activeTeacher.color} />
                )}
                <View style={styles.bubbleCol}>
                  <View style={msg.fromParent ? styles.bubbleOut : [styles.bubbleIn, { backgroundColor: activeTeacher.color + '18' }]}>
                    <Text style={[styles.bubbleText, msg.fromParent && { color: '#FFFFFF' }]}>{msg.text}</Text>
                  </View>
                  <Text style={[styles.bubbleTime, msg.fromParent && { textAlign: 'right' }]}>{msg.time}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder={`Message ${activeTeacher.name}…`}
              placeholderTextColor="#9CA3AF"
              multiline
            />
            <TouchableOpacity
              style={[styles.sendBtn, !inputText.trim() && { opacity: 0.4 }]}
              onPress={sendMessage}
              disabled={!inputText.trim()}
            >
              <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.sendBtnInner}>
                <Send size={wp('4.5%')} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  /* ─── Teacher List ─── */
  const totalUnread = child.teachers.reduce((s, t) => s + t.unread, 0);

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.listHeader}>
        {/* Top row: back + title */}
        <View style={styles.listHeaderTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ width: wp('9%') }} />
        </View>

        <View style={styles.listHeaderIconWrap}>
          <MessageCircle size={wp('6%')} color="#FFFFFF" />
        </View>
        <Text style={styles.listHeaderTitle}>Messages</Text>

        {/* Child Switcher */}
        <View style={styles.switcherRow}>
          {children.map(c => (
            <TouchableOpacity
              key={c.id}
              style={[styles.switcherPill, child.id === c.id && styles.switcherPillActive]}
              onPress={() => switchChild(c.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.switcherText, child.id === c.id && styles.switcherTextActive]}>
                {c.name.split(' ')[0]}  ·  {c.grade}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {totalUnread > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{totalUnread} unread</Text>
          </View>
        )}
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>
        <View style={styles.listSection}>
          <Card style={styles.listCard}>
            {child.teachers.map((t, i) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.teacherRow, i < child.teachers.length - 1 && styles.teacherBorder]}
                onPress={() => openChat(t)}
                activeOpacity={0.8}
              >
                <View style={styles.teacherAvatarWrap}>
                  <Avatar name={t.name} size={wp('13%')} backgroundColor={t.color} />
                  {t.unread > 0 && (
                    <View style={styles.unreadDot}>
                      <Text style={styles.unreadDotText}>{t.unread}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.teacherInfo}>
                  <View style={styles.teacherTopRow}>
                    <Text style={styles.teacherName}>{t.name}</Text>
                    <Text style={styles.teacherTime}>{t.lastTime}</Text>
                  </View>
                  <View style={[styles.subjectPill, { backgroundColor: t.color + '18' }]}>
                    <Text style={[styles.subjectPillText, { color: t.color }]}>{t.subject}</Text>
                  </View>
                  <Text style={[styles.lastMsg, t.unread > 0 && { fontWeight: '600', color: '#1F2937' }]} numberOfLines={1}>
                    {t.lastMessage}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEF2F2' },

  listHeader: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3.5%'), alignItems: 'center' },
  listHeaderTop: { flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-between', marginBottom: hp('1%') },
  listHeaderIconWrap: { width: wp('14%'), height: wp('14%'), borderRadius: wp('7%'), backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: hp('1%') },
  listHeaderTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('1.5%') },

  switcherRow: { flexDirection: 'row', gap: wp('2%'), marginBottom: hp('1%') },
  switcherPill: { paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'), borderRadius: wp('5%'), backgroundColor: 'rgba(255,255,255,0.2)' },
  switcherPillActive: { backgroundColor: '#FFFFFF' },
  switcherText: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.9)', fontWeight: '700' },
  switcherTextActive: { color: '#DC2626' },

  unreadBadge: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: wp('4%'), paddingVertical: hp('0.4%'), borderRadius: wp('4%') },
  unreadBadgeText: { fontSize: wp('3.2%'), color: '#FFFFFF', fontWeight: '700' },

  listSection: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  listCard: { padding: 0, overflow: 'hidden' },
  teacherRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('2%'), gap: wp('3%') },
  teacherBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  teacherAvatarWrap: { position: 'relative' },
  unreadDot: { position: 'absolute', top: -wp('1%'), right: -wp('1%'), backgroundColor: '#DC2626', borderRadius: wp('3%'), minWidth: wp('4.5%'), height: wp('4.5%'), justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#FFFFFF' },
  unreadDotText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '800' },
  teacherInfo: { flex: 1 },
  teacherTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('0.4%') },
  teacherName: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  teacherTime: { fontSize: wp('3%'), color: '#9CA3AF' },
  subjectPill: { alignSelf: 'flex-start', paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%'), marginBottom: hp('0.4%') },
  subjectPillText: { fontSize: wp('2.8%'), fontWeight: '700' },
  lastMsg: { fontSize: wp('3.5%'), color: '#6B7280' },

  chatHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'), gap: wp('3%') },
  backBtn: { width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'), backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  chatHeaderInfo: { flex: 1 },
  chatHeaderName: { fontSize: wp('4.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  chatHeaderSub: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  chatBody: { flex: 1, backgroundColor: '#F8FAFC' },
  chatContent: { paddingHorizontal: wp('4%'), paddingVertical: hp('2%'), gap: hp('1%') },
  bubbleWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: wp('2%'), marginBottom: hp('0.8%') },
  bubbleWrapLeft:  { justifyContent: 'flex-start' },
  bubbleWrapRight: { justifyContent: 'flex-end' },
  bubbleCol: { maxWidth: '75%' },
  bubbleIn: { borderRadius: wp('4%'), borderBottomLeftRadius: wp('1%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%') },
  bubbleOut: { borderRadius: wp('4%'), borderBottomRightRadius: wp('1%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'), backgroundColor: '#DC2626' },
  bubbleText: { fontSize: wp('3.8%'), color: '#1F2937', lineHeight: wp('5.5%') },
  bubbleTime: { fontSize: wp('2.8%'), color: '#9CA3AF', marginTop: hp('0.3%') },

  inputRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'), gap: wp('2%'), backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  input: { flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('5%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'), fontSize: wp('3.8%'), color: '#1F2937', backgroundColor: '#F9FAFB', maxHeight: hp('12%') },
  sendBtn: { flexShrink: 0 },
  sendBtnInner: { width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'), justifyContent: 'center', alignItems: 'center' },
});
