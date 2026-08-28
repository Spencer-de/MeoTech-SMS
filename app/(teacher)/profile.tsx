import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Modal, Switch, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, User, Mail, Phone, MapPin, Calendar, BookOpen,
  Settings, HelpCircle, LogOut, Edit2, ChevronRight, Zap,
  Bell, X, Camera, ChevronDown, ChevronUp, MessageCircle,
  Shield, Volume2, Moon, Wifi, Lock, FileText,
} from 'lucide-react-native';
import { getProfile, subscribe } from '../../data/teacherProfile';

const stats = [
  { label: 'Classes',   value: '5',   color: '#3B82F6' },
  { label: 'Students',  value: '120', color: '#10B981' },
  { label: 'Avg Grade', value: 'A-',  color: '#F59E0B' },
  { label: 'Yrs Exp',   value: '7',   color: '#8B5CF6' },
];

const FAQ_ITEMS = [
  { q: 'How do I submit a lesson note?',
    a: 'Open Lesson Plan from the dashboard, tap "Create New Lesson Plan", fill in all sections and tap Save.' },
  { q: 'How do I share a resource with a class?',
    a: 'Open the Resources screen, tap a resource, then tap "Share to Class". Pick the classes and confirm.' },
  { q: 'How do I mark attendance?',
    a: 'Tap "Registers" from the dashboard or the Attendance tile. Pick the class, mark each student, then save.' },
  { q: 'How do I grade student work?',
    a: 'Open Marksheets from the dashboard. Pick a class, choose the assignment, and enter scores per student.' },
  { q: 'How do I reply to a parent message?',
    a: 'Tap the mail icon on the dashboard, open the thread, type your reply at the bottom, then tap Send.' },
  { q: 'Who do I contact for technical support?',
    a: 'Email the school ICT team at ict@school.edu.gh or call +233 30 000 0001 during school hours (7 AM – 4 PM).' },
];

export default function TeacherProfileScreen() {
  const [user, setUser] = useState(getProfile());
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp]         = useState(false);
  const unread = 1;

  const refresh = useCallback(() => setUser(getProfile()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  // Settings toggles
  const [pushNotifs, setPushNotifs]     = useState(true);
  const [emailAlerts, setEmailAlerts]   = useState(true);
  const [smsAlerts, setSmsAlerts]       = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [darkMode, setDarkMode]         = useState(false);
  const [autoBackup, setAutoBackup]     = useState(true);

  // FAQ
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const goToEdit = () => router.push('/(teacher)/update-information');

  const menuItems = [
    { icon: Edit2,       label: 'Edit Profile',  onPress: goToEdit,                                                                          danger: false },
    { icon: Bell,        label: 'Notifications', onPress: () => router.push('/(teacher)/notifications'),                                     danger: false },
    { icon: Zap,         label: 'Quick Actions', onPress: () => router.push('/(teacher)'),                                                   danger: false },
    { icon: Settings,    label: 'App Settings',  onPress: () => setShowSettings(true),                                                       danger: false },
    { icon: HelpCircle,  label: 'Help & Support',onPress: () => setShowHelp(true),                                                           danger: false },
    { icon: LogOut,      label: 'Sign Out',      onPress: () => router.replace('/auth/role-selection'),                                      danger: true  },
  ];

  const infoItems = [
    { icon: User,     label: 'Employee ID', value: user.employeeId },
    { icon: Mail,     label: 'Email',       value: user.email },
    { icon: Phone,    label: 'Phone',       value: user.phone },
    { icon: Calendar, label: 'Join Date',   value: user.joinDate },
    { icon: MapPin,   label: 'Address',     value: user.address },
    { icon: BookOpen, label: 'Department',  value: user.department },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* Header */}
        <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.iconCircle}
              activeOpacity={0.8}
              onPress={() => router.push('/(teacher)')}
            >
              <Home size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Profile</Text>

            <TouchableOpacity
              style={styles.mailWrap}
              activeOpacity={0.8}
              onPress={() => router.push('/(teacher)/notifications')}
            >
              <Mail size={wp('6%')} color="#FFFFFF" />
              {unread > 0 && (
                <View style={styles.mailBadge}>
                  <Text style={styles.mailBadgeText}>{unread}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Identity card */}
        <View style={styles.identityCard}>
          <View style={styles.avatarWrap}>
            {user.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarInitials}>
                  {user.name.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?'}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.profileName}>{user.name}</Text>
          <View style={styles.tagRow}>
            <View style={styles.roleTag}>
              <Text style={styles.roleTagText}>{user.role}</Text>
            </View>
            <View style={styles.deptTag}>
              <Text style={styles.deptTagText}>{user.department}</Text>
            </View>
          </View>
          <Text style={styles.employeeId}>Employee ID · {user.employeeId}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          {stats.map((s, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <TouchableOpacity onPress={goToEdit} style={styles.editInfoBtn}>
              <Edit2 size={wp('3.5%')} color="#38BDF8" />
              <Text style={styles.editInfoText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.infoCard}>
            {infoItems.map((item, i) => (
              <View key={i} style={[styles.infoItem, i < infoItems.length - 1 && styles.infoBorder]}>
                <View style={styles.infoIconWrap}>
                  <item.icon size={wp('4.5%')} color="#38BDF8" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Account Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.infoCard}>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.menuItem, i < menuItems.length - 1 && styles.infoBorder]}
                onPress={item.onPress}
                activeOpacity={0.75}
              >
                <View style={[styles.menuIconWrap, { backgroundColor: item.danger ? '#FEE2E2' : '#E0F2FE' }]}>
                  <item.icon size={wp('4.5%')} color={item.danger ? '#EF4444' : '#0369A1'} />
                </View>
                <Text style={[styles.menuLabel, item.danger && { color: '#EF4444' }]}>{item.label}</Text>
                <ChevronRight size={wp('4%')} color={item.danger ? '#EF4444' : '#9CA3AF'} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* ─── SETTINGS ─── */}
      <Modal visible={showSettings} animationType="slide" transparent onRequestClose={() => setShowSettings(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.sheetHeader}>
                <View style={styles.sheetHeaderLeft}>
                  <View style={[styles.sheetHeaderIcon, { backgroundColor: '#EDE9FE' }]}>
                    <Settings size={wp('4.5%')} color="#7C3AED" />
                  </View>
                  <View>
                    <Text style={styles.sheetTitle}>Settings</Text>
                    <Text style={styles.sheetSub}>Manage your app preferences</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={() => setShowSettings(false)}>
                  <X size={wp('4.5%')} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <Text style={styles.settingsGroup}>Notifications</Text>
              <View style={styles.settingsCard}>
                {[
                  { icon: Bell,           label: 'Push Notifications', sub: 'Alerts for messages & actions', value: pushNotifs,    setter: setPushNotifs,    color: '#38BDF8' },
                  { icon: Mail,           label: 'Email Alerts',       sub: 'Receive updates via email',     value: emailAlerts,   setter: setEmailAlerts,   color: '#3B82F6' },
                  { icon: MessageCircle,  label: 'SMS Alerts',         sub: 'Receive updates via SMS',       value: smsAlerts,     setter: setSmsAlerts,     color: '#F59E0B' },
                  { icon: Volume2,        label: 'Sound',              sub: 'Play sounds for notifications', value: soundEnabled,  setter: setSoundEnabled,  color: '#8B5CF6' },
                ].map((s, i, arr) => (
                  <View key={s.label} style={[styles.settingsItem, i < arr.length - 1 && styles.infoBorder]}>
                    <View style={[styles.settingsIconWrap, { backgroundColor: `${s.color}18` }]}>
                      <s.icon size={wp('4.5%')} color={s.color} />
                    </View>
                    <View style={styles.settingsContent}>
                      <Text style={styles.settingsLabel}>{s.label}</Text>
                      <Text style={styles.settingsSub}>{s.sub}</Text>
                    </View>
                    <Switch
                      value={s.value}
                      onValueChange={s.setter}
                      trackColor={{ false: '#E5E7EB', true: '#BAE6FD' }}
                      thumbColor={s.value ? '#38BDF8' : '#9CA3AF'}
                    />
                  </View>
                ))}
              </View>

              <Text style={styles.settingsGroup}>Appearance & Data</Text>
              <View style={styles.settingsCard}>
                {[
                  { icon: Moon, label: 'Dark Mode',   sub: 'Switch to dark theme',       value: darkMode,   setter: setDarkMode,   color: '#374151' },
                  { icon: Wifi, label: 'Auto Backup', sub: 'Back up data automatically', value: autoBackup, setter: setAutoBackup, color: '#0891B2' },
                ].map((s, i, arr) => (
                  <View key={s.label} style={[styles.settingsItem, i < arr.length - 1 && styles.infoBorder]}>
                    <View style={[styles.settingsIconWrap, { backgroundColor: `${s.color}18` }]}>
                      <s.icon size={wp('4.5%')} color={s.color} />
                    </View>
                    <View style={styles.settingsContent}>
                      <Text style={styles.settingsLabel}>{s.label}</Text>
                      <Text style={styles.settingsSub}>{s.sub}</Text>
                    </View>
                    <Switch
                      value={s.value}
                      onValueChange={s.setter}
                      trackColor={{ false: '#E5E7EB', true: '#BAE6FD' }}
                      thumbColor={s.value ? '#38BDF8' : '#9CA3AF'}
                    />
                  </View>
                ))}
              </View>

              <Text style={styles.settingsGroup}>Account</Text>
              <View style={styles.settingsCard}>
                {[
                  { icon: Lock,     label: 'Change Password',  sub: 'Update your account password', color: '#38BDF8' },
                  { icon: Shield,   label: 'Privacy Policy',   sub: 'Read our privacy policy',      color: '#3B82F6' },
                  { icon: FileText, label: 'Terms of Service', sub: 'Review terms and conditions',  color: '#6B7280' },
                ].map((s, i, arr) => (
                  <TouchableOpacity
                    key={s.label}
                    style={[styles.settingsItem, i < arr.length - 1 && styles.infoBorder]}
                    onPress={() => Alert.alert(s.label, `Opening ${s.label.toLowerCase()}…`)}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.settingsIconWrap, { backgroundColor: `${s.color}18` }]}>
                      <s.icon size={wp('4.5%')} color={s.color} />
                    </View>
                    <View style={styles.settingsContent}>
                      <Text style={styles.settingsLabel}>{s.label}</Text>
                      <Text style={styles.settingsSub}>{s.sub}</Text>
                    </View>
                    <ChevronRight size={wp('4%')} color="#D1D5DB" />
                  </TouchableOpacity>
                ))}
              </View>

              <View style={{ height: hp('4%') }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ─── HELP & SUPPORT ─── */}
      <Modal visible={showHelp} animationType="slide" transparent onRequestClose={() => setShowHelp(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.sheetHeader}>
                <View style={styles.sheetHeaderLeft}>
                  <View style={[styles.sheetHeaderIcon, { backgroundColor: '#DBEAFE' }]}>
                    <HelpCircle size={wp('4.5%')} color="#3B82F6" />
                  </View>
                  <View>
                    <Text style={styles.sheetTitle}>Help & Support</Text>
                    <Text style={styles.sheetSub}>Frequently asked questions</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={() => setShowHelp(false)}>
                  <X size={wp('4.5%')} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {FAQ_ITEMS.map((faq, i) => {
                const isOpen = expandedFaq === i;
                return (
                  <TouchableOpacity
                    key={i}
                    activeOpacity={0.85}
                    onPress={() => setExpandedFaq(isOpen ? null : i)}
                    style={[styles.faqItem, isOpen && styles.faqItemOpen]}
                  >
                    <View style={styles.faqHeader}>
                      <Text style={[styles.faqQ, isOpen && styles.faqQOpen]}>{faq.q}</Text>
                      {isOpen
                        ? <ChevronUp   size={wp('4.5%')} color="#38BDF8" />
                        : <ChevronDown size={wp('4.5%')} color="#9CA3AF" />}
                    </View>
                    {isOpen && <Text style={styles.faqA}>{faq.a}</Text>}
                  </TouchableOpacity>
                );
              })}

              <View style={styles.contactBox}>
                <View style={styles.contactBoxTop}>
                  <View style={styles.contactBoxIcon}>
                    <MessageCircle size={wp('5.5%')} color="#38BDF8" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.contactBoxTitle}>Still need help?</Text>
                    <Text style={styles.contactBoxSub}>Reach the MeoTech support team directly</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.contactBtn}
                  onPress={() => Alert.alert('Contact Support', 'Email: it@meotech.com\nPhone: +233 55 203 5674\nHours: Mon–Fri, 7AM – 4PM')}
                  activeOpacity={0.85}
                >
                  <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.contactBtnInner}>
                    <Text style={styles.contactBtnText}>Contact MeoTech Team</Text>
                    <ChevronRight size={wp('4.5%')} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              <View style={{ height: hp('4%') }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('5%'),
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
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  /* Identity card */
  identityCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: -hp('3.5%'),
    borderRadius: wp('4%'),
    paddingTop: hp('3.5%'), paddingBottom: hp('2.5%'),
    paddingHorizontal: wp('5%'),
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  avatarWrap: { position: 'relative', marginBottom: hp('1.5%') },
  avatar: {
    width: wp('22%'), height: wp('22%'), borderRadius: wp('11%'),
    backgroundColor: '#E0F2FE',
    borderWidth: 3, borderColor: '#FFFFFF',
  },
  avatarFallback: { backgroundColor: '#38BDF8', justifyContent: 'center', alignItems: 'center' },
  avatarInitials: { fontSize: wp('8%'), color: '#FFFFFF', fontWeight: '700' },
  cameraBadge: {
    position: 'absolute', bottom: 2, right: 2,
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#38BDF8',
    borderWidth: 2, borderColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  profileName: { fontSize: wp('5%'), fontWeight: '700', color: '#1F2937' },
  tagRow: { flexDirection: 'row', gap: wp('2%'), marginTop: hp('1%') },
  roleTag: {
    backgroundColor: '#38BDF8',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.3%'),
    borderRadius: wp('3%'),
  },
  roleTagText: { fontSize: wp('3.2%'), color: '#FFFFFF', fontWeight: '700' },
  deptTag: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.3%'),
    borderRadius: wp('3%'),
  },
  deptTagText: { fontSize: wp('3.2%'), color: '#0369A1', fontWeight: '600' },
  employeeId: { fontSize: wp('3.2%'), color: '#9CA3AF', marginTop: hp('1.2%') },

  /* Stats */
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: wp('3%'),
    paddingHorizontal: wp('4%'),
    marginTop: hp('2%'),
  },
  statCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    paddingVertical: hp('2%'),
    alignItems: 'center',
    gap: hp('0.3%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  statValue: { fontSize: wp('6%'), fontWeight: 'bold' },
  statLabel: { fontSize: wp('3.2%'), color: '#6B7280', fontWeight: '500' },

  /* Section */
  section: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.2%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  editInfoBtn: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  editInfoText: { fontSize: wp('3.5%'), color: '#38BDF8', fontWeight: '700' },

  /* Info / menu shared card */
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  infoItem: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%') },
  infoBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  infoIconWrap: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    backgroundColor: '#E0F2FE',
    justifyContent: 'center', alignItems: 'center',
    marginRight: wp('3%'), flexShrink: 0,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: wp('3.2%'), color: '#6B7280', marginBottom: hp('0.3%') },
  infoValue: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'), gap: wp('3%'),
  },
  menuIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'), justifyContent: 'center', alignItems: 'center' },
  menuLabel: { flex: 1, fontSize: wp('4%'), color: '#1F2937', fontWeight: '500' },

  /* Modal base */
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'),
    paddingHorizontal: wp('5%'), paddingTop: hp('1%'), paddingBottom: hp('3%'),
    maxHeight: '92%',
  },
  handle: {
    width: wp('12%'), height: hp('0.5%'), borderRadius: wp('2%'),
    backgroundColor: '#E5E7EB', alignSelf: 'center', marginBottom: hp('1.5%'),
  },
  closeBtn: {
    width: wp('8.5%'), height: wp('8.5%'), borderRadius: wp('4.25%'),
    backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center',
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2.5%') },
  sheetHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  sheetHeaderIcon: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  sheetTitle: { fontSize: wp('4.5%'), fontWeight: '800', color: '#111827' },
  sheetSub: { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.2%') },

  /* Edit form */
  fieldGroup: { marginBottom: hp('1.8%') },
  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '700', color: '#374151', marginBottom: hp('0.7%') },
  fieldInput: {
    backgroundColor: '#F9FAFB', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.3%'),
    fontSize: wp('3.8%'), color: '#1F2937',
  },
  saveBtn: { borderRadius: wp('3%'), overflow: 'hidden', marginTop: hp('1%') },
  saveBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.8%'),
  },
  saveBtnText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },

  /* Settings */
  settingsGroup: {
    fontSize: wp('3.3%'), fontWeight: '700', color: '#6B7280',
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginTop: hp('2%'), marginBottom: hp('0.8%'),
  },
  settingsCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    overflow: 'hidden', marginBottom: hp('0.5%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  settingsItem: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.6%'),
  },
  settingsIconWrap: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  settingsContent: { flex: 1 },
  settingsLabel: { fontSize: wp('3.8%'), fontWeight: '600', color: '#111827' },
  settingsSub: { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.15%') },

  /* FAQ */
  faqItem: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#F3F4F6',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    marginBottom: hp('1%'),
  },
  faqItemOpen: { borderColor: '#BAE6FD', backgroundColor: '#F0F9FF' },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: wp('3%') },
  faqQ: { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#374151' },
  faqQOpen: { color: '#0369A1' },
  faqA: { fontSize: wp('3.5%'), color: '#6B7280', lineHeight: wp('5.5%'), marginTop: hp('1%') },

  /* Contact */
  contactBox: {
    backgroundColor: '#F0F9FF', borderRadius: wp('4%'),
    borderWidth: 1, borderColor: '#BAE6FD',
    padding: wp('4%'), marginTop: hp('1%'),
  },
  contactBoxTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('1.5%') },
  contactBoxIcon: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('2.8%'),
    backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center',
  },
  contactBoxTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#111827' },
  contactBoxSub: { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.2%') },
  contactBtn: { borderRadius: wp('3%'), overflow: 'hidden' },
  contactBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.6%'),
  },
  contactBtnText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#FFFFFF' },
});
