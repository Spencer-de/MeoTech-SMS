import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Mail, MapPin, Calendar, BookOpen, Settings,
  HelpCircle, LogOut, Edit2, ChevronRight, Star, CheckCircle2, Award,
  StickyNote, MessageCircle, X,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';

const initialUser = {
  name: 'John Doe',
  email: 'john.doe@student.school.com',
  role: 'Student',
  studentId: 'STU-2025-001',
  class: 'Form 3 · Section A',
  rollNumber: '001',
  address: '123 Main Street, Anytown',
  dateOfBirth: 'May 15, 2008',
  joinDate: 'Sept 2022',
};

const stats = [
  { icon: Star,        label: 'GPA',        value: '3.8', color: '#8B5CF6', bg: '#EDE9FE' },
  { icon: CheckCircle2, label: 'Attendance', value: '95%', color: '#10B981', bg: '#D1FAE5' },
  { icon: Award,       label: 'Rank',        value: '#4',  color: '#F59E0B', bg: '#FEF3C7' },
];

export default function StudentProfileScreen() {
  const [user, setUser] = useState(initialUser);
  const [editVisible, setEditVisible] = useState(false);
  const [draft, setDraft] = useState({ name: user.name, email: user.email, address: user.address, dateOfBirth: user.dateOfBirth });

  const openEdit = () => {
    setDraft({ name: user.name, email: user.email, address: user.address, dateOfBirth: user.dateOfBirth });
    setEditVisible(true);
  };

  const saveEdit = () => {
    setUser(prev => ({ ...prev, ...draft }));
    setEditVisible(false);
  };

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
    { icon: Edit2,         label: 'Edit Profile',  sub: 'Update your info',        onPress: openEdit,                                                                                         danger: false },
    { icon: StickyNote,    label: 'My Notes',       sub: 'View your saved notes',   onPress: () => router.push('/(student)/notes'),                                                            danger: false },
    { icon: MessageCircle, label: 'Messages',       sub: 'Chat with teachers',      onPress: () => router.push('/(student)/messages'),                                                         danger: false },
    { icon: Settings,      label: 'Settings',       sub: 'App preferences',         onPress: () => router.push({ pathname: '/settings' as any, params: { role: 'student' } }),                danger: false },
    { icon: HelpCircle,    label: 'Help & Support', sub: 'FAQs and contact us',     onPress: () => router.push({ pathname: '/help-support' as any, params: { role: 'student' } }),            danger: false },
    { icon: LogOut,        label: 'Sign Out',       sub: 'Log out of your account', onPress: () => router.replace('/auth/role-selection'),                                                     danger: true  },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Avatar name={user.name} size={wp('22%')} backgroundColor="rgba(255,255,255,0.25)" />
              <TouchableOpacity style={styles.editAvatarBtn} onPress={openEdit}>
                <Edit2 size={wp('3.5%')} color="#8B5CF6" />
              </TouchableOpacity>
            </View>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userRole}>{user.role}</Text>
            <Text style={styles.userClass}>{user.class}</Text>
          </View>
        </LinearGradient>

        {/* ── Stats Row ── */}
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

        {/* ── Personal Information ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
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

        {/* ── Academic Information ── */}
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

        {/* ── Menu ── */}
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

      {/* ── Edit Profile Modal ── */}
      <Modal visible={editVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setEditVisible(false)} style={styles.modalCloseBtn}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {[
              { label: 'Full Name',     key: 'name',        placeholder: 'Your full name' },
              { label: 'Email',         key: 'email',       placeholder: 'Your email' },
              { label: 'Address',       key: 'address',     placeholder: 'Your address' },
              { label: 'Date of Birth', key: 'dateOfBirth', placeholder: 'e.g. May 15, 2008' },
            ].map(field => (
              <View key={field.key} style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={draft[field.key as keyof typeof draft]}
                  onChangeText={v => setDraft(prev => ({ ...prev, [field.key]: v }))}
                  placeholder={field.placeholder}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            ))}

            <TouchableOpacity onPress={saveEdit} activeOpacity={0.85}>
              <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('7%') },
  avatarSection: { alignItems: 'center' },
  avatarWrap: { position: 'relative', marginBottom: hp('1.5%') },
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
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },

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

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'), paddingHorizontal: wp('5%'), paddingBottom: hp('4%'), paddingTop: hp('1.5%') },
  modalHandle: { width: wp('10%'), height: hp('0.5%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), alignSelf: 'center', marginBottom: hp('2%') },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2.5%') },
  modalTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#1F2937' },
  modalCloseBtn: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },

  fieldWrap: { marginBottom: hp('1.8%') },
  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151', marginBottom: hp('0.6%') },
  fieldInput: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'), fontSize: wp('3.8%'), color: '#1F2937', backgroundColor: '#F9FAFB' },

  saveBtn: { borderRadius: wp('3.5%'), overflow: 'hidden', marginTop: hp('1%') },
  saveBtnText: { textAlign: 'center', fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF', paddingVertical: hp('2%') },
});
