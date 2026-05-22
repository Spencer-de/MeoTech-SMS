import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Search } from 'lucide-react-native';
import { Avatar } from '../../components/ui/Avatar';

type Conversation = {
  id: number;
  name: string;
  role: string;
  subject?: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
};

const conversations: Conversation[] = [
  { id: 1, name: 'Mr. Smith',   role: 'Teacher', subject: 'Mathematics', lastMessage: 'Great work on the last problem set, John!',                        time: '9:20 AM',   unread: 1, online: true  },
  { id: 2, name: 'Ms. Lee',     role: 'Teacher', subject: 'Physics',     lastMessage: 'Please review the wave experiment notes before Thursday.',         time: '8:45 AM',   unread: 2, online: false },
  { id: 3, name: 'Admin Office',role: 'Admin',                           lastMessage: 'Your fee receipt for Term 2 has been generated.',                  time: 'Yesterday', unread: 0, online: true  },
  { id: 4, name: 'Mrs. Adams',  role: 'Teacher', subject: 'English',     lastMessage: 'I\'ve left comments on your essay draft. Check it when you can.',  time: 'Yesterday', unread: 0, online: false },
  { id: 5, name: 'Dr. Patel',   role: 'Teacher', subject: 'Chemistry',   lastMessage: 'Don\'t forget — worksheet submission is required this Friday.',    time: 'Apr 18',    unread: 0, online: false },
  { id: 6, name: 'Ms. Green',   role: 'Teacher', subject: 'Biology',     lastMessage: 'Lab session has been rescheduled. See the updated timetable.',     time: 'Apr 17',    unread: 0, online: true  },
];

const roleColor: Record<string, string> = {
  Teacher: '#8B5CF6',
  Admin:   '#EF4444',
};

export default function MessagesScreen() {
  return (
    <SafeAreaView style={styles.container}>

      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)/profile')}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Messages</Text>
            <Text style={styles.headerSub}>
              {conversations.reduce((s, c) => s + c.unread, 0)} unread messages
            </Text>
          </View>
          <TouchableOpacity style={styles.backBtn}>
            <Search size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>
        {conversations.map((c, i) => (
          <TouchableOpacity
            key={c.id}
            activeOpacity={0.85}
            style={[styles.row, i < conversations.length - 1 && styles.rowBorder]}
            onPress={() => router.push({ pathname: '/(student)/message-chat', params: { id: String(c.id) } })}
          >
            {/* Avatar */}
            <View style={styles.avatarWrap}>
              <Avatar
                name={c.name}
                size={wp('13%')}
                backgroundColor={`${roleColor[c.role]}30`}
              />
              {c.online && <View style={styles.onlineDot} />}
            </View>

            {/* Content */}
            <View style={styles.content}>
              <View style={styles.contentTop}>
                <Text style={[styles.name, c.unread > 0 && styles.nameUnread]}>{c.name}</Text>
                <Text style={styles.time}>{c.time}</Text>
              </View>
              <View style={styles.contentBottom}>
                <View style={styles.tagRow}>
                  <View style={[styles.roleTag, { backgroundColor: `${roleColor[c.role]}18` }]}>
                    <Text style={[styles.roleText, { color: roleColor[c.role] }]}>
                      {c.subject ?? c.role}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.preview, c.unread > 0 && styles.previewUnread]} numberOfLines={1}>
                  {c.lastMessage}
                </Text>
              </View>
            </View>

            {/* Unread badge */}
            {c.unread > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{c.unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },

  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'),
    backgroundColor: '#FFFFFF',
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },

  avatarWrap: { position: 'relative', marginRight: wp('3%') },
  onlineDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: wp('3%'), height: wp('3%'),
    borderRadius: wp('1.5%'), backgroundColor: '#4ADE80',
    borderWidth: 2, borderColor: '#FFFFFF',
  },

  content: { flex: 1 },
  contentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('0.3%') },
  name: { fontSize: wp('4%'), fontWeight: '500', color: '#374151' },
  nameUnread: { fontWeight: '700', color: '#111827' },
  time: { fontSize: wp('3%'), color: '#9CA3AF' },
  contentBottom: { gap: hp('0.3%') },
  tagRow: { flexDirection: 'row' },
  roleTag: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('2%') },
  roleText: { fontSize: wp('2.8%'), fontWeight: '700' },
  preview: { fontSize: wp('3.4%'), color: '#9CA3AF' },
  previewUnread: { color: '#374151', fontWeight: '500' },

  unreadBadge: {
    backgroundColor: '#8B5CF6', borderRadius: wp('3%'),
    minWidth: wp('5.5%'), height: wp('5.5%'),
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('1.5%'), marginLeft: wp('2%'),
  },
  unreadText: { fontSize: wp('3%'), color: '#FFFFFF', fontWeight: '700' },
});
