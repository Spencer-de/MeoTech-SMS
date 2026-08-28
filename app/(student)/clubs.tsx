import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Users, Trophy, Music, Palette, Code,
  Microscope, Globe, Drama, BookOpen, Calendar, MapPin,
  Crown, UserCheck, UserPlus, ChevronRight,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

type Category = 'Sports' | 'Arts' | 'Academic' | 'Service';

type Club = {
  id: number;
  name: string;
  category: Category;
  icon: any;
  color: string;
  bg: string;
  description: string;
  meetingDay: string;
  meetingTime: string;
  location: string;
  coordinator: string;
  members: number;
  role?: 'leader' | 'member';
  nextMeeting?: string;
};

const myClubs: Club[] = [
  {
    id: 1, name: 'Football Team', category: 'Sports', icon: Trophy, color: '#10B981', bg: '#D1FAE5',
    description: 'Junior varsity football team — practice three times a week.',
    meetingDay: 'Mon, Wed, Fri', meetingTime: '4:00 – 6:00 PM', location: 'Main Field',
    coordinator: 'Coach Williams', members: 22, role: 'member', nextMeeting: 'Today, 4:00 PM',
  },
  {
    id: 2, name: 'Science Club', category: 'Academic', icon: Microscope, color: '#3B82F6', bg: '#DBEAFE',
    description: 'Explore experiments, science fair projects, and STEM competitions.',
    meetingDay: 'Tuesday', meetingTime: '3:30 – 5:00 PM', location: 'Science Lab 1',
    coordinator: 'Dr. Patel', members: 18, role: 'leader', nextMeeting: 'Tomorrow, 3:30 PM',
  },
  {
    id: 3, name: 'Debate Society', category: 'Academic', icon: BookOpen, color: '#8B5CF6', bg: '#EDE9FE',
    description: 'Weekly debate sessions and inter-school competitions.',
    meetingDay: 'Thursday', meetingTime: '3:30 – 5:00 PM', location: 'Room 305',
    coordinator: 'Mrs. Adams', members: 14, role: 'member', nextMeeting: 'Thu, Apr 24',
  },
];

const availableClubs: Club[] = [
  {
    id: 4, name: 'Music Ensemble', category: 'Arts', icon: Music, color: '#EC4899', bg: '#FCE7F3',
    description: 'Choir and instrumental practice for the school concert.',
    meetingDay: 'Wednesday', meetingTime: '4:00 – 5:30 PM', location: 'Music Room',
    coordinator: 'Ms. Carter', members: 26,
  },
  {
    id: 5, name: 'Art & Design', category: 'Arts', icon: Palette, color: '#F59E0B', bg: '#FEF3C7',
    description: 'Drawing, painting, and digital art workshops.',
    meetingDay: 'Friday', meetingTime: '3:30 – 5:00 PM', location: 'Art Studio',
    coordinator: 'Mr. Hayes', members: 19,
  },
  {
    id: 6, name: 'Coding Club', category: 'Academic', icon: Code, color: '#6366F1', bg: '#E0E7FF',
    description: 'Learn programming, build small projects, and explore robotics.',
    meetingDay: 'Tuesday', meetingTime: '4:00 – 5:30 PM', location: 'Computer Lab',
    coordinator: 'Mr. Okai', members: 16,
  },
  {
    id: 7, name: 'Drama Club', category: 'Arts', icon: Drama, color: '#EF4444', bg: '#FEE2E2',
    description: 'School plays, improv games, and acting workshops.',
    meetingDay: 'Monday', meetingTime: '3:30 – 5:00 PM', location: 'Auditorium',
    coordinator: 'Mrs. Owusu', members: 21,
  },
  {
    id: 8, name: 'Community Service', category: 'Service', icon: Globe, color: '#14B8A6', bg: '#CCFBF1',
    description: 'Volunteer projects, neighbourhood clean-ups, and outreach.',
    meetingDay: 'Saturday', meetingTime: '9:00 – 11:00 AM', location: 'Assembly Hall',
    coordinator: 'Mr. Mensah', members: 30,
  },
];

const categoryColor: Record<Category, string> = {
  Sports:  '#10B981',
  Arts:    '#EC4899',
  Academic:'#3B82F6',
  Service: '#14B8A6',
};

export default function ClubsScreen() {
  const [joined, setJoined] = useState<number[]>(myClubs.map(c => c.id));

  const isJoined = (id: number) => joined.includes(id);

  const handleJoin = (club: Club) => {
    if (isJoined(club.id)) {
      Alert.alert(
        `Leave ${club.name}?`,
        'You will need to request to rejoin later.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Leave', style: 'destructive', onPress: () => setJoined(prev => prev.filter(i => i !== club.id)) },
        ],
      );
    } else {
      Alert.alert(
        `Join ${club.name}?`,
        `Coordinator: ${club.coordinator}\nMeets ${club.meetingDay} · ${club.meetingTime}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Join Club', onPress: () => setJoined(prev => [...prev, club.id]) },
        ],
      );
    }
  };

  const joinedClubs = [...myClubs, ...availableClubs].filter(c => isJoined(c.id));
  const otherClubs  = availableClubs.filter(c => !isJoined(c.id));

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>My Clubs</Text>
            <Text style={styles.headerSub}>Activities and societies you belong to</Text>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <UserCheck size={wp('5%')} color="#86EFAC" />
            <Text style={styles.summaryNum}>{joinedClubs.length}</Text>
            <Text style={styles.summaryLabel}>Joined</Text>
          </View>
          <View style={styles.summaryCard}>
            <Crown size={wp('5%')} color="#FCD34D" />
            <Text style={styles.summaryNum}>{joinedClubs.filter(c => c.role === 'leader').length}</Text>
            <Text style={styles.summaryLabel}>Leadership</Text>
          </View>
          <View style={styles.summaryCard}>
            <Users size={wp('5%')} color="#93C5FD" />
            <Text style={styles.summaryNum}>{otherClubs.length}</Text>
            <Text style={styles.summaryLabel}>Available</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* My clubs */}
        <Text style={styles.sectionTitle}>My Clubs</Text>
        {joinedClubs.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Users size={wp('10%')} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>You haven't joined any clubs yet</Text>
            <Text style={styles.emptyText}>Explore the list below and find one to join.</Text>
          </Card>
        ) : (
          joinedClubs.map(club => (
            <Card key={club.id} style={[styles.clubCard, { borderLeftColor: club.color }]}>
              <View style={styles.clubTop}>
                <View style={[styles.clubIcon, { backgroundColor: club.bg }]}>
                  <club.icon size={wp('6%')} color={club.color} />
                </View>
                <View style={styles.clubBody}>
                  <View style={styles.clubTitleRow}>
                    <Text style={styles.clubName}>{club.name}</Text>
                    {club.role === 'leader' && (
                      <View style={styles.leaderBadge}>
                        <Crown size={wp('3%')} color="#FFFFFF" />
                        <Text style={styles.leaderBadgeText}>Leader</Text>
                      </View>
                    )}
                  </View>
                  <View style={[styles.categoryTag, { backgroundColor: `${categoryColor[club.category]}18` }]}>
                    <Text style={[styles.categoryTagText, { color: categoryColor[club.category] }]}>
                      {club.category}
                    </Text>
                  </View>
                  <Text style={styles.clubDesc} numberOfLines={2}>{club.description}</Text>

                  {/* Meta */}
                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Calendar size={wp('3.5%')} color="#9CA3AF" />
                      <Text style={styles.metaText}>{club.meetingDay}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <MapPin size={wp('3.5%')} color="#9CA3AF" />
                      <Text style={styles.metaText}>{club.location}</Text>
                    </View>
                  </View>

                  {/* Next meeting */}
                  {club.nextMeeting && (
                    <View style={[styles.nextMeeting, { backgroundColor: `${club.color}15` }]}>
                      <Text style={[styles.nextMeetingLabel, { color: club.color }]}>Next meeting</Text>
                      <Text style={[styles.nextMeetingTime, { color: club.color }]}>
                        {club.nextMeeting} · {club.meetingTime}
                      </Text>
                    </View>
                  )}

                  <View style={styles.clubFooter}>
                    <View style={styles.membersRow}>
                      <Users size={wp('3.5%')} color="#6B7280" />
                      <Text style={styles.membersText}>{club.members} members</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.leaveBtn}
                      onPress={() => handleJoin(club)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.leaveBtnText}>Leave</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Card>
          ))
        )}

        {/* Available */}
        {otherClubs.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: hp('2%') }]}>Discover Clubs</Text>
            {otherClubs.map(club => (
              <TouchableOpacity
                key={club.id}
                activeOpacity={0.85}
                onPress={() => handleJoin(club)}
              >
                <Card style={styles.availCard}>
                  <View style={[styles.clubIcon, { backgroundColor: club.bg }]}>
                    <club.icon size={wp('5.5%')} color={club.color} />
                  </View>
                  <View style={styles.availBody}>
                    <Text style={styles.availName}>{club.name}</Text>
                    <View style={[styles.categoryTag, { backgroundColor: `${categoryColor[club.category]}18`, alignSelf: 'flex-start', marginTop: hp('0.3%') }]}>
                      <Text style={[styles.categoryTagText, { color: categoryColor[club.category] }]}>
                        {club.category}
                      </Text>
                    </View>
                    <Text style={styles.availDesc} numberOfLines={1}>{club.description}</Text>
                    <View style={styles.availMeta}>
                      <Text style={styles.availMetaText}>{club.meetingDay} · {club.members} members</Text>
                    </View>
                  </View>
                  <View style={[styles.joinBtn, { backgroundColor: club.color }]}>
                    <UserPlus size={wp('3.8%')} color="#FFFFFF" />
                    <Text style={styles.joinBtnText}>Join</Text>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </>
        )}

        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  backBtn: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2%') },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3.4%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },

  summaryRow: { flexDirection: 'row', gap: wp('3%') },
  summaryCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: wp('3%'),
    paddingVertical: hp('1.5%'),
    alignItems: 'center',
    gap: hp('0.3%'),
  },
  summaryNum: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  summaryLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)' },

  content: { padding: wp('4%'), gap: hp('1.2%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('0.5%') },

  clubCard: { padding: hp('1.8%'), borderLeftWidth: wp('1.2%'), borderRadius: wp('4%') },
  clubTop: { flexDirection: 'row', gap: wp('3%') },
  clubIcon: {
    width: wp('14%'),
    height: wp('14%'),
    borderRadius: wp('3.5%'),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  clubBody: { flex: 1, gap: hp('0.5%') },
  clubTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  clubName: { flex: 1, fontSize: wp('4.5%'), fontWeight: '700', color: '#111827' },
  leaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1%'),
    backgroundColor: '#F59E0B',
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.2%'),
    borderRadius: wp('2%'),
  },
  leaderBadgeText: { fontSize: wp('2.8%'), color: '#FFFFFF', fontWeight: '700' },

  categoryTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: wp('2.5%'),
    paddingVertical: hp('0.3%'),
    borderRadius: wp('2%'),
  },
  categoryTagText: { fontSize: wp('3%'), fontWeight: '700' },

  clubDesc: { fontSize: wp('3.3%'), color: '#6B7280', lineHeight: wp('4.8%') },

  metaRow: { flexDirection: 'row', gap: wp('3.5%'), flexWrap: 'wrap', marginTop: hp('0.4%') },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  metaText: { fontSize: wp('3.1%'), color: '#6B7280' },

  nextMeeting: {
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1%'),
    borderRadius: wp('2%'),
    marginTop: hp('0.6%'),
  },
  nextMeetingLabel: { fontSize: wp('2.8%'), fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  nextMeetingTime: { fontSize: wp('3.3%'), fontWeight: '600', marginTop: hp('0.2%') },

  clubFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp('0.8%'),
  },
  membersRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  membersText: { fontSize: wp('3.2%'), color: '#6B7280' },

  leaveBtn: {
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'),
    backgroundColor: '#F3F4F6',
  },
  leaveBtnText: { fontSize: wp('3.2%'), color: '#6B7280', fontWeight: '600' },

  availCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('3%'),
    padding: hp('1.5%'),
    borderRadius: wp('4%'),
  },
  availBody: { flex: 1 },
  availName: { fontSize: wp('4%'), fontWeight: '700', color: '#111827' },
  availDesc: { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.3%') },
  availMeta: { marginTop: hp('0.3%') },
  availMetaText: { fontSize: wp('3%'), color: '#9CA3AF' },

  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1.5%'),
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1%'),
    borderRadius: wp('5%'),
  },
  joinBtnText: { fontSize: wp('3.3%'), color: '#FFFFFF', fontWeight: '700' },

  emptyCard: { alignItems: 'center', padding: hp('3%'), gap: hp('0.6%') },
  emptyTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#374151', marginTop: hp('0.5%') },
  emptyText: { fontSize: wp('3.3%'), color: '#9CA3AF' },
});
