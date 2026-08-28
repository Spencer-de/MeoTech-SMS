import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Settings, Mail,
  Users, Award, Clock, AlertCircle, Trophy, BookMarked,
  ClipboardCheck, FileText, Edit3, Files, CalendarDays, Apple,
  User,
} from 'lucide-react-native';
import { getCurrentAndNext } from '../../data/studentSchedule';
import { getProfile, subscribe } from '../../data/studentProfile';

type Route =
  | '/(student)/assignments'
  | '/(student)/grades'
  | '/(student)/schedule'
  | '/(student)/profile'
  | '/(student)/messages'
  | '/(student)/notifications'
  | '/(student)/notes'
  | '/(student)/behaviour'
  | '/(student)/attendance'
  | '/(student)/update-information'
  | '/(student)/clubs'
  | '/(student)/exams'
  | '/(student)/calendar'
  | '/(student)/documents'
  | '/(student)/catering';

// Pulled live from the shared schedule so it stays in sync with /(student)/schedule
const timetable = getCurrentAndNext().map(t => ({
  state: t.state,
  subject: t.entry.subject,
  time: `${t.entry.start} - ${t.entry.end}h`,
  room: `${t.entry.room} /`,
  teacher: t.entry.teacher,
  stateColor: t.state === 'Now' ? '#10B981' : '#6B7280',
}));

const tiles: { label: string; icon: any; color: string; route: Route }[] = [
  { label: 'Clubs',              icon: Users,          color: '#F59E0B', route: '/(student)/clubs'         },
  { label: 'Exams',              icon: Award,          color: '#3B82F6', route: '/(student)/exams'         },
  { label: 'Timetable',          icon: Clock,          color: '#F87171', route: '/(student)/schedule'      },
  { label: 'Behaviour',          icon: AlertCircle,    color: '#A855F7', route: '/(student)/behaviour'     },
  { label: 'My Grades',          icon: Trophy,         color: '#60A5FA', route: '/(student)/grades'        },
  { label: 'Assignment',         icon: BookMarked,     color: '#EC4899', route: '/(student)/assignments'   },
  { label: 'Attendance',         icon: ClipboardCheck, color: '#F59E0B', route: '/(student)/attendance'    },
  { label: 'Notifications',      icon: FileText,       color: '#3B82F6', route: '/(student)/notifications' },
  { label: 'Update Information', icon: Edit3,          color: '#8B5CF6', route: '/(student)/update-information' },
  { label: 'Documents',          icon: Files,          color: '#EF4444', route: '/(student)/documents'     },
  { label: 'Calendar',           icon: CalendarDays,   color: '#14B8A6', route: '/(student)/calendar'      },
  { label: 'Catering',           icon: Apple,          color: '#10B981', route: '/(student)/catering'      },
  { label: 'Account Info',       icon: User,           color: '#8B5CF6', route: '/(student)/profile'       },
];

export default function StudentDashboard() {
  const unread = 1;
  const [user, setUser] = useState(getProfile());
  const refresh = useCallback(() => setUser(getProfile()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const initials = user.name
    .split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* Header */}
        <LinearGradient colors={['#7C8DD3', '#5C6FBE'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.iconCircle}
              activeOpacity={0.8}
              onPress={() => router.push('/(student)/profile')}
            >
              <Settings size={wp('4.5%')} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarWrap}
              activeOpacity={0.85}
              onPress={() => router.push('/(student)/profile')}
            >
              {user.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.userName} numberOfLines={1}>{user.name}</Text>

            <View style={{ flex: 1 }} />

            <TouchableOpacity
              style={styles.mailWrap}
              activeOpacity={0.8}
              onPress={() => router.push('/(student)/messages')}
            >
              <Mail size={wp('6.5%')} color="#FFFFFF" />
              {unread > 0 && (
                <View style={styles.mailBadge}>
                  <Text style={styles.mailBadgeText}>{unread}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Timetable */}
        <View style={styles.timetableSection}>
          <Text style={styles.timetableHeader}>MY TIMETABLE ({timetable.length})</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: wp('4%') }}
          >
            {timetable.map((c, i) => (
              <TouchableOpacity
                key={i}
                style={styles.timetableCard}
                activeOpacity={0.85}
                onPress={() => router.push('/(student)/schedule')}
              >
                <View style={styles.timetableTopRow}>
                  <Text style={[styles.timetableState, { color: c.stateColor }]}>{c.state}</Text>
                  <Text style={styles.timetableTime}>{c.time}</Text>
                </View>
                <Text style={styles.timetableSubject}>{c.subject}</Text>
                <View style={styles.timetableMetaRow}>
                  <Text style={styles.timetableRoom}>{c.room}</Text>
                  <Text style={styles.timetableTeacher}>{c.teacher}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Tile grid */}
        <View style={styles.grid}>
          {tiles.map((t, i) => (
            <TouchableOpacity
              key={i}
              style={styles.tile}
              activeOpacity={0.75}
              onPress={() => router.push(t.route as any)}
            >
              <View style={[styles.tileCircle, { backgroundColor: t.color }]}>
                <t.icon size={wp('7%')} color="#FFFFFF" strokeWidth={2.2} />
              </View>
              <Text style={styles.tileLabel}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },

  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3%'),
    borderBottomLeftRadius: wp('6%'),
    borderBottomRightRadius: wp('6%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },

  iconCircle: {
    width: wp('9%'),
    height: wp('9%'),
    borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarWrap: { position: 'relative' },
  avatar: {
    width: wp('13%'),
    height: wp('13%'),
    borderRadius: wp('6.5%'),
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#B8D4E8',
  },
  avatarFallback: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#8B5CF6' },
  avatarInitials: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '700' },

  userName: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '600', marginLeft: wp('1%') },

  mailWrap: { position: 'relative', padding: wp('1.5%') },
  mailBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: wp('4.5%'),
    height: wp('4.5%'),
    borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '700' },

  timetableSection: {
    paddingTop: hp('2%'),
    paddingLeft: wp('4%'),
    marginBottom: hp('1%'),
  },
  timetableHeader: {
    fontSize: wp('3%'),
    color: '#9CA3AF',
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: hp('1%'),
  },
  timetableCard: {
    width: wp('78%'),
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    padding: wp('4%'),
    marginRight: wp('3%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timetableTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: hp('1%') },
  timetableState: { fontSize: wp('3.6%'), fontWeight: '600' },
  timetableTime: { fontSize: wp('3.4%'), color: '#9CA3AF' },
  timetableSubject: { fontSize: wp('6.5%'), color: '#1F2937', fontWeight: '400', marginBottom: hp('0.3%') },
  timetableMetaRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'), flexWrap: 'wrap' },
  timetableRoom: { fontSize: wp('3.6%'), color: '#9CA3AF' },
  timetableTeacher: { fontSize: wp('3.4%'), color: '#6B7280', fontWeight: '500' },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2%'),
  },
  tile: {
    width: '33.333%',
    alignItems: 'center',
    marginBottom: hp('3%'),
  },
  tileCircle: {
    width: wp('17%'),
    height: wp('17%'),
    borderRadius: wp('8.5%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('1%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tileLabel: {
    fontSize: wp('3.5%'),
    color: '#1F2937',
    fontWeight: '600',
    textAlign: 'center',
  },
});
