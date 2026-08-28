import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, MapPin, Calendar, BookOpen, Settings,
  HelpCircle, LogOut, Edit2, ChevronRight, Star, CheckCircle2, Award,
  StickyNote, MessageCircle,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { getProfile, subscribe } from '../../data/studentProfile';

const stats = [
  { icon: Star,        label: 'GPA',        value: '3.8', color: '#8B5CF6', bg: '#EDE9FE' },
  { icon: CheckCircle2, label: 'Attendance', value: '95%', color: '#10B981', bg: '#D1FAE5' },
  { icon: Award,       label: 'Rank',        value: '#4',  color: '#F59E0B', bg: '#FEF3C7' },
];

export default function StudentProfileScreen() {
  const [user, setUser] = useState(getProfile());

  const refresh = useCallback(() => setUser(getProfile()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const goToEdit = () => router.push('/(student)/update-information');

  const initials = user.name
    .split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

  const personalInfo = [
    { icon: Mail,     label: 'Email',         value: user.email },
    { icon: Calendar, label: 'Date of Birth',  value: user.dateOfBirth },
    { icon: MapPin,   label: 'Address',        value: user.address },
  ];

  const academicInfo = [
    { icon: BookOpen,    label: 'Class',       value: user.class },
    { icon: Star,        label: 'Student ID',  value: user.studentId },
    { icon: CheckCircle2, label: 'Roll No.',   value: `#${user.rollNumber}` },
    { icon: Calendar,    label: 'Joined',      value: user.joinDate },
  ];

  const menuItems = [
    { icon: Edit2,         label: 'Edit Profile',  sub: 'Update your info',        onPress: goToEdit,                                                                                         danger: false },
    { icon: StickyNote,    label: 'My Notes',       sub: 'View your saved notes',   onPress: () => router.push('/(student)/notes'),                                                            danger: false },
    { icon: MessageCircle, label: 'Messages',       sub: 'Chat with teachers',      onPress: () => router.push('/(student)/messages'),                                                         danger: false },
    { icon: Settings,      label: 'Settings',       sub: 'App preferences',         onPress: () => router.push({ pathname: '/settings' as any, params: { role: 'student' } }),                danger: false },
    { icon: HelpCircle,    label: 'Help & Support', sub: 'FAQs and contact us',     onPress: () => router.push({ pathname: '/help-support' as any, params: { role: 'student' } }),            danger: false },
    { icon: LogOut,        label: 'Sign Out',       sub: 'Log out of your account', onPress: () => router.replace('/auth/role-selection'),                                                     danger: true  },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* Gradient Header */}
        <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              {user.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImg} />
              ) : (
                <View style={[styles.avatarImg, styles.avatarFallback]}>
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </View>
              )}
              <TouchableOpacity style={styles.editAvatarBtn} onPress={goToEdit}>
                <Edit2 size={wp('3.5%')} color="#8B5CF6" />
              </TouchableOpacity>
            </View>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userRole}>{user.role}</Text>
            <Text style={styles.userClass}>{user.class}</Text>
          </View>
        </LinearGradient>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {stats.map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: s.bg }]}>
                <s.icon size={wp('5%')} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <TouchableOpacity onPress={goToEdit} style={styles.editInfoBtn}>
              <Edit2 size={wp('3.5%')} color="#8B5CF6" />
              <Text style={styles.editInfoText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Card style={styles.infoCard}>
            {personalInfo.map((item, i) => (
              <View key={i} style={[styles.infoRow, i < personalInfo.length - 1 && styles.infoRowBorder]}>
                <View style={styles.infoIconWrap}>
                  <item.icon size={wp('4.5%')} color="#8B5CF6" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue} numberOfLines={2}>{item.value}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* Academic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Academic Information</Text>
          <Card style={styles.infoCard}>
            {academicInfo.map((item, i) => (
              <View key={i} style={[styles.infoRow, i < academicInfo.length - 1 && styles.infoRowBorder]}>
                <View style={styles.infoIconWrap}>
                  <item.icon size={wp('4.5%')} color="#10B981" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Card style={styles.menuCard}>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.menuRow, i < menuItems.length - 1 && styles.menuRowBorder]}
                onPress={item.onPress}
                activeOpacity={0.75}
              >
                <View style={[styles.menuIconWrap, { backgroundColor: item.danger ? '#FEE2E2' : '#F3F4F6' }]}>
                  <item.icon size={wp('4.5%')} color={item.danger ? '#EF4444' : '#6B7280'} />
                </View>
                <View style={styles.menuInfo}>
                  <Text style={[styles.menuLabel, item.danger && { color: '#EF4444' }]}>{item.label}</Text>
                  <Text style={styles.menuSub}>{item.sub}</Text>
                </View>
                <ChevronRight size={wp('4%')} color={item.danger ? '#EF4444' : '#D1D5DB'} />
              </TouchableOpacity>
            ))}
          </Card>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  backBtn: {
    position: 'absolute',
    top: hp('2%'),
    left: wp('5%'),
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('7%') },
  avatarSection: { alignItems: 'center' },
  avatarWrap: { position: 'relative', marginBottom: hp('1.5%') },
  avatarImg: {
    width: wp('22%'), height: wp('22%'), borderRadius: wp('11%'),
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 3, borderColor: '#FFFFFF',
  },
  avatarFallback: { justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.25)' },
  avatarInitials: { fontSize: wp('7%'), color: '#FFFFFF', fontWeight: '800' },
  editAvatarBtn: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    width: wp('7%'), height: wp('7%'),
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12, shadowRadius: 4, elevation: 3,
  },
  userName: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  userRole: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%') },
  userClass: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.75)', marginTop: hp('0.2%') },

  statsRow: { flexDirection: 'row', paddingHorizontal: wp('4%'), gap: wp('3%'), marginTop: -hp('4%'), marginBottom: hp('2%') },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: hp('1.8%'), gap: hp('0.4%') },
  statIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'), justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.3%') },
  statValue: { fontSize: wp('4.5%'), fontWeight: 'bold' },
  statLabel: { fontSize: wp('2.8%'), color: '#6B7280' },

  section: { paddingHorizontal: wp('4%'), marginBottom: hp('2%') },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.2%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },
  editInfoBtn: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), marginBottom: hp('1.2%') },
  editInfoText: { fontSize: wp('3.5%'), color: '#8B5CF6', fontWeight: '700' },

  infoCard: { padding: 0, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%') },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  infoIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'), backgroundColor: '#F5F3FF', justifyContent: 'center', alignItems: 'center', marginRight: wp('3%') },
  infoContent: { flex: 1, justifyContent: 'center' },
  infoLabel: { fontSize: wp('3%'), color: '#9CA3AF', marginBottom: hp('0.3%') },
  infoValue: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  menuCard: { padding: 0, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%') },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'), justifyContent: 'center', alignItems: 'center', marginRight: wp('3%') },
  menuInfo: { flex: 1 },
  menuLabel: { fontSize: wp('4%'), fontWeight: '600', color: '#1F2937' },
  menuSub: { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.2%') },
});
