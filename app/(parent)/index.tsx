import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Settings, Mail, GraduationCap,
  Users, Clock, Award, BellOff, ClipboardList, AlertCircle,
  User, Trophy, ClipboardCheck, Apple, FileText, Briefcase,
  BookMarked, FilePlus, Phone, UserPlus, CalendarDays, Edit3,
  FileBarChart, HeartPulse, Globe,
} from 'lucide-react-native';
import { getChildren, getActiveChild, setActiveChild, subscribe, type Child } from '../../data/childrenStore';

type Route =
  | '/(parent)/progress'
  | '/(parent)/attendance'
  | '/(parent)/absence-report'
  | '/(parent)/behaviour'
  | '/(parent)/exams'
  | '/(parent)/timetable'
  | '/(parent)/update-information'
  | '/(parent)/account-info'
  | '/(parent)/documents'
  | '/(parent)/clubs'
  | '/(parent)/achievements'
  | '/(parent)/homework'
  | '/(parent)/contacts'
  | '/(parent)/sen'
  | '/(parent)/calendar'
  | '/(parent)/noticeboard'
  | '/(parent)/medical-info'
  | '/(parent)/parents-evening'
  | '/(parent)/assessment'
  | '/(parent)/fees'
  | '/(parent)/messages'
  | '/(parent)/profile';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const tiles: { label: string; icon: any; color: string; route: Route; badge?: number }[] = [
  { label: 'Clubs',              icon: Users,           color: '#F59E0B', route: '/(parent)/clubs'      },
  { label: 'Timetable',          icon: Clock,           color: '#F87171', route: '/(parent)/timetable'  },
  { label: 'Exams',              icon: Award,           color: '#60A5FA', route: '/(parent)/exams'      },
  { label: 'Absence Reporting',  icon: BellOff,         color: '#A855F7', route: '/(parent)/absence-report' },
  { label: 'Forms',              icon: ClipboardList,   color: '#10B981', route: '/(parent)/progress', badge: 1 },
  { label: 'Behaviour',          icon: AlertCircle,     color: '#A855F7', route: '/(parent)/behaviour'  },
  { label: 'Account Info',       icon: User,            color: '#8B5CF6', route: '/(parent)/account-info' },
  { label: 'Achievement',        icon: Trophy,          color: '#60A5FA', route: '/(parent)/achievements' },
  { label: 'Attendance',         icon: ClipboardCheck,  color: '#F59E0B', route: '/(parent)/attendance' },
  { label: 'Catering',           icon: Apple,           color: '#10B981', route: '/(parent)/progress'   },
  { label: 'Documents',          icon: FileText,        color: '#A855F7', route: '/(parent)/documents'  },
  { label: 'Homework',           icon: Briefcase,       color: '#3B82F6', route: '/(parent)/homework'   },
  { label: 'Assessment',         icon: BookMarked,      color: '#EC4899', route: '/(parent)/assessment' },
  { label: 'SEN',                icon: FilePlus,        color: '#3B82F6', route: '/(parent)/sen'        },
  { label: 'Contacts',           icon: Phone,           color: '#10B981', route: '/(parent)/contacts'   },
  { label: "Parents' Evening",   icon: UserPlus,        color: '#F59E0B', route: '/(parent)/parents-evening' },
  { label: 'Calendar',           icon: CalendarDays,    color: '#14B8A6', route: '/(parent)/calendar'   },
  { label: 'Update Information', icon: Edit3,           color: '#8B5CF6', route: '/(parent)/update-information' },
  { label: 'Noticeboard',        icon: FileBarChart,    color: '#3B82F6', route: '/(parent)/noticeboard' },
  { label: 'Medical Info',       icon: HeartPulse,      color: '#EC4899', route: '/(parent)/medical-info' },
  { label: 'Links',              icon: Globe,           color: '#06B6D4', route: '/(parent)/progress'   },
];

export default function ParentDashboard() {
  const [active, setActive] = useState<Child>(getActiveChild());
  const [children] = useState(getChildren());
  const unread = 1;

  const refresh = useCallback(() => setActive(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* Header */}
        <LinearGradient colors={['#7C8DD3', '#5C6FBE'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.iconCircle}
              activeOpacity={0.8}
              onPress={() => router.push('/(parent)/profile')}
            >
              <Settings size={wp('4.5%')} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.avatarWrap}>
              <View style={styles.avatarCircle}>
                <GraduationCap size={wp('7.5%')} color="#1F2937" />
              </View>
              <View style={styles.demoBadge}>
                <Text style={styles.demoBadgeText}>DEMO</Text>
              </View>
            </View>

            <Text style={styles.userName}>Parent Demo</Text>

            <View style={{ flex: 1 }} />

            <TouchableOpacity
              style={styles.mailWrap}
              activeOpacity={0.8}
              onPress={() => router.push('/(parent)/messages')}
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

        {/* Children selector */}
        <View style={styles.childrenSection}>
          <Text style={styles.childrenHeader}>CHILDREN</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {children.map((c) => {
              const isActive = c.id === active.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={styles.childItem}
                  activeOpacity={0.8}
                  onPress={() => setActiveChild(c.id)}
                >
                  <View style={[styles.childAvatarRing, isActive && styles.childAvatarRingActive]}>
                    <Image
                      source={{ uri: childAvatars[c.id] ?? childAvatars.emma }}
                      style={styles.childAvatar}
                    />
                  </View>
                  <Text style={[styles.childName, !isActive && styles.childNameInactive]}>
                    {c.name.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              );
            })}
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
                {t.badge !== undefined && (
                  <View style={styles.tileBadge}>
                    <Text style={styles.tileBadgeText}>{t.badge}</Text>
                  </View>
                )}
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
  avatarCircle: {
    width: wp('13%'),
    height: wp('13%'),
    borderRadius: wp('6.5%'),
    backgroundColor: '#B8D4E8',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  demoBadge: {
    position: 'absolute',
    bottom: -hp('0.4%'),
    left: '50%',
    transform: [{ translateX: -wp('6%') }],
    backgroundColor: '#DC2626',
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.2%'),
    borderRadius: wp('1.5%'),
    minWidth: wp('12%'),
    alignItems: 'center',
  },
  demoBadgeText: { fontSize: wp('2.3%'), color: '#FFFFFF', fontWeight: '700', letterSpacing: 0.5 },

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

  childrenSection: {
    paddingTop: hp('2%'),
    paddingHorizontal: wp('4%'),
    marginBottom: hp('1%'),
  },
  childrenHeader: {
    fontSize: wp('3%'),
    color: '#9CA3AF',
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: hp('1.2%'),
  },
  childItem: {
    alignItems: 'center',
    marginRight: wp('5%'),
  },
  childAvatarRing: {
    width: wp('19%'),
    height: wp('19%'),
    borderRadius: wp('9.5%'),
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  childAvatarRingActive: { borderColor: '#7C3AED' },
  childAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: wp('9.5%'),
  },
  childName: {
    fontSize: wp('3.8%'),
    color: '#1F2937',
    fontWeight: '600',
    marginTop: hp('0.8%'),
  },
  childNameInactive: { color: '#9CA3AF' },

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
    position: 'relative',
  },
  tileBadge: {
    position: 'absolute',
    top: -hp('0.5%'),
    right: -wp('1%'),
    minWidth: wp('5%'),
    height: wp('5%'),
    borderRadius: wp('2.5%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('1%'),
    borderWidth: 1.5,
    borderColor: '#F5F6FA',
  },
  tileBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },
  tileLabel: {
    fontSize: wp('3.5%'),
    color: '#1F2937',
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: wp('1%'),
  },
});
