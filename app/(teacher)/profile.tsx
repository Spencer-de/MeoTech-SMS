import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Modal, TextInput, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  User, Mail, Phone, MapPin, Calendar, BookOpen,
  Settings, HelpCircle, LogOut, Edit2, ChevronRight, Zap,
  Bell, X, Save, Camera, ChevronDown, ChevronUp, MessageCircle,
  Shield, Volume2, Moon, Wifi, Lock, FileText,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';

type UserInfo = {
  name: string; email: string; role: string; department: string;
  employeeId: string; phone: string; address: string; joinDate: string;
};

const initialUser: UserInfo = {
  name: 'Ms. Sarah Johnson',
  email: 'sarah.johnson@school.com',
  role: 'Teacher',
  department: 'Mathematics',
  employeeId: 'TCH042',
  phone: '+233 24 567 8901',
  address: 'Accra, Greater Accra Region',
  joinDate: 'August 15, 2018',
};

const stats = [
  { label: 'Classes', value: '5', color: '#059669', bg: '#D1FAE5' },
  { label: 'Students', value: '120', color: '#3B82F6', bg: '#DBEAFE' },
  { label: 'Avg Grade', value: 'A-', color: '#F59E0B', bg: '#FEF3C7' },
  { label: 'Yrs Exp', value: '7', color: '#8B5CF6', bg: '#EDE9FE' },
];

const FAQ_ITEMS = [
  {
    q: 'How do I submit a lesson note?',
    a: 'Go to Quick Actions on the dashboard and tap "Lesson Note". Fill in all required fields and tap "Save Lesson Note" to submit.',
  },
  {
    q: 'How do I share a resource with a class?',
    a: 'Open the Resources screen, tap on any resource, then tap "Share to Class". Select the class(es) you want to share with and confirm.',
  },
  {
    q: 'How do I mark attendance?',
    a: 'Tap "Attendance" from the Quick Actions or the bottom tab. Select your class, mark each student present or absent, then save.',
  },
  {
    q: 'How do I grade student work?',
    a: 'Go to the Gradebook from Quick Actions or the bottom tab. Select a class, choose the assignment type, and enter scores for each student.',
  },
  {
    q: 'How do I reply to a parent message?',
    a: 'Tap the bell icon on the dashboard to open Notifications. Tap any message to open the full thread, type your reply at the bottom, and tap Send.',
  },
  {
    q: 'Who do I contact for technical support?',
    a: 'Please contact the school ICT department at ict@school.edu.gh or call +233 30 000 0001 during school hours (7AM – 4PM).',
  },
];

export default function TeacherProfileScreen() {
  const [user, setUser] = useState<UserInfo>(initialUser);
  const [showEdit, setShowEdit] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editPhone, setEditPhone] = useState(user.phone);
  const [editAddress, setEditAddress] = useState(user.address);
  const [editDept, setEditDept] = useState(user.department);

  // Settings toggles
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);

  // FAQ expand state
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const openEdit = () => {
    setEditName(user.name); setEditEmail(user.email);
    setEditPhone(user.phone); setEditAddress(user.address);
    setEditDept(user.department);
    setShowEdit(true);
  };

  const saveProfile = () => {
    if (!editName.trim()) { Alert.alert('Required', 'Name cannot be empty.'); return; }
    if (!editEmail.trim()) { Alert.alert('Required', 'Email cannot be empty.'); return; }
    setUser(prev => ({ ...prev, name: editName.trim(), email: editEmail.trim(), phone: editPhone.trim(), address: editAddress.trim(), department: editDept.trim() }));
    setShowEdit(false);
    Alert.alert('Saved', 'Your profile has been updated.');
  };

  const menuItems = [
    { icon: Edit2, label: 'Edit Profile', onPress: openEdit, danger: false },
    { icon: Bell, label: 'Notifications', onPress: () => router.push('/(teacher)/notifications' as any), danger: false },
    { icon: Zap, label: 'Quick Actions', onPress: () => router.push('/(teacher)/' as any), danger: false },
    { icon: Settings,   label: 'Settings',       onPress: () => router.push({ pathname: '/settings' as any,      params: { role: 'teacher' } }), danger: false },
    { icon: HelpCircle, label: 'Help & Support', onPress: () => router.push({ pathname: '/help-support' as any, params: { role: 'teacher' } }), danger: false },
    { icon: LogOut, label: 'Sign Out', onPress: () => router.replace('/auth/role-selection' as any), danger: true },
  ];

  const infoItems = [
    { icon: User, label: 'Employee ID', value: user.employeeId },
    { icon: Mail, label: 'Email', value: user.email },
    { icon: Phone, label: 'Phone', value: user.phone },
    { icon: Calendar, label: 'Join Date', value: user.joinDate },
    { icon: MapPin, label: 'Address', value: user.address },
    { icon: BookOpen, label: 'Department', value: user.department },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarRing}>
              <Avatar name={user.name} size={wp('20%')} backgroundColor="#047857" />
            </View>
            <TouchableOpacity style={styles.editBadge} onPress={openEdit}>
              <Camera size={wp('3.5%')} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>{user.name}</Text>
          <View style={styles.roleRow}>
            <View style={styles.rolePill}>
              <Text style={styles.roleText}>{user.role}</Text>
            </View>
            <Text style={styles.deptText}>{user.department}</Text>
          </View>
          <Text style={styles.employeeId}>Employee ID: {user.employeeId}</Text>
        </LinearGradient>

        {/* ── Stats ── */}
        <View style={styles.statsGrid}>
          {stats.map((s, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: s.bg }]}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: s.color }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Personal Information ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <TouchableOpacity onPress={openEdit} style={styles.editInfoBtn}>
              <Edit2 size={wp('3.5%')} color="#059669" />
              <Text style={styles.editInfoText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Card style={styles.infoCard}>
            {infoItems.map((item, i) => (
              <View key={i} style={[styles.infoItem, i < infoItems.length - 1 && styles.infoBorder]}>
                <View style={styles.infoIconWrap}>
                  <item.icon size={wp('4.5%')} color="#059669" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* ── Account Menu ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Card style={styles.menuCard}>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.menuItem, i < menuItems.length - 1 && styles.menuBorder]}
                onPress={item.onPress}
                activeOpacity={0.75}
              >
                <View style={[styles.menuIconWrap, { backgroundColor: item.danger ? '#FEE2E2' : '#F0FDF4' }]}>
                  <item.icon size={wp('4.5%')} color={item.danger ? '#EF4444' : '#059669'} />
                </View>
                <Text style={[styles.menuLabel, item.danger && { color: '#EF4444' }]}>{item.label}</Text>
                <ChevronRight size={wp('4%')} color={item.danger ? '#EF4444' : '#9CA3AF'} />
              </TouchableOpacity>
            ))}
          </Card>
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>

      {/* ══════════════════════════════════════
          EDIT PROFILE MODAL
      ══════════════════════════════════════ */}
      <Modal visible={showEdit} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

              {/* Header */}
              <View style={styles.sheetHeader}>
                <View style={styles.sheetHeaderLeft}>
                  <View style={[styles.sheetHeaderIcon, { backgroundColor: '#D1FAE5' }]}>
                    <Edit2 size={wp('4.5%')} color="#059669" />
                  </View>
                  <View>
                    <Text style={styles.sheetTitle}>Edit Profile</Text>
                    <Text style={styles.sheetSub}>Update your personal information</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.closeBtn} onPress={() => setShowEdit(false)}>
                  <X size={wp('4.5%')} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {[
                { label: 'Full Name', value: editName, setter: setEditName, placeholder: 'Ms. Sarah Johnson', keyboard: 'default' as const },
                { label: 'Email', value: editEmail, setter: setEditEmail, placeholder: 'sarah@school.edu.gh', keyboard: 'email-address' as const },
                { label: 'Phone', value: editPhone, setter: setEditPhone, placeholder: '+233 24 000 0000', keyboard: 'phone-pad' as const },
                { label: 'Department', value: editDept, setter: setEditDept, placeholder: 'e.g. Mathematics', keyboard: 'default' as const },
                { label: 'Address', value: editAddress, setter: setEditAddress, placeholder: 'City, Region', keyboard: 'default' as const },
              ].map(f => (
                <View key={f.label} style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>{f.label}</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={f.value}
                    onChangeText={f.setter}
                    placeholder={f.placeholder}
                    placeholderTextColor="#9CA3AF"
                    keyboardType={f.keyboard}
                    autoCapitalize={f.keyboard === 'email-address' ? 'none' : 'words'}
                  />
                </View>
              ))}

              <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
                <LinearGradient colors={['#059669', '#047857']} style={styles.saveBtnInner}>
                  <Save size={wp('4.5%')} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </LinearGradient>
              </TouchableOpacity>
              <View style={{ height: hp('3%') }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ══════════════════════════════════════
          SETTINGS MODAL
      ══════════════════════════════════════ */}
      <Modal visible={showSettings} animationType="slide" transparent>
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

              {/* Notifications group */}
              <Text style={styles.settingsGroup}>Notifications</Text>
              <Card style={styles.settingsCard}>
                {[
                  { icon: Bell, label: 'Push Notifications', sub: 'Alerts for messages & actions', value: pushNotifs, setter: setPushNotifs, color: '#059669' },
                  { icon: Mail, label: 'Email Alerts', sub: 'Receive updates via email', value: emailAlerts, setter: setEmailAlerts, color: '#3B82F6' },
                  { icon: MessageCircle, label: 'SMS Alerts', sub: 'Receive updates via SMS', value: smsAlerts, setter: setSmsAlerts, color: '#F59E0B' },
                  { icon: Volume2, label: 'Sound', sub: 'Play sounds for notifications', value: soundEnabled, setter: setSoundEnabled, color: '#8B5CF6' },
                ].map((s, i, arr) => (
                  <View key={s.label} style={[styles.settingsItem, i < arr.length - 1 && styles.settingsBorder]}>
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
                      trackColor={{ false: '#E5E7EB', true: '#D1FAE5' }}
                      thumbColor={s.value ? '#059669' : '#9CA3AF'}
                    />
                  </View>
                ))}
              </Card>

              {/* Appearance group */}
              <Text style={styles.settingsGroup}>Appearance & Data</Text>
              <Card style={styles.settingsCard}>
                {[
                  { icon: Moon, label: 'Dark Mode', sub: 'Switch to dark theme', value: darkMode, setter: setDarkMode, color: '#374151' },
                  { icon: Wifi, label: 'Auto Backup', sub: 'Back up data automatically', value: autoBackup, setter: setAutoBackup, color: '#0891B2' },
                ].map((s, i, arr) => (
                  <View key={s.label} style={[styles.settingsItem, i < arr.length - 1 && styles.settingsBorder]}>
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
                      trackColor={{ false: '#E5E7EB', true: '#D1FAE5' }}
                      thumbColor={s.value ? '#059669' : '#9CA3AF'}
                    />
                  </View>
                ))}
              </Card>

              {/* Account actions */}
              <Text style={styles.settingsGroup}>Account</Text>
              <Card style={styles.settingsCard}>
                {[
                  { icon: Lock, label: 'Change Password', sub: 'Update your account password', color: '#059669' },
                  { icon: Shield, label: 'Privacy Policy', sub: 'Read our privacy policy', color: '#3B82F6' },
                  { icon: FileText, label: 'Terms of Service', sub: 'Review terms and conditions', color: '#6B7280' },
                ].map((s, i, arr) => (
                  <TouchableOpacity
                    key={s.label}
                    style={[styles.settingsItem, i < arr.length - 1 && styles.settingsBorder]}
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
              </Card>

              <View style={{ height: hp('4%') }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ══════════════════════════════════════
          HELP & SUPPORT MODAL
      ══════════════════════════════════════ */}
      <Modal visible={showHelp} animationType="slide" transparent>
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

              {/* FAQ */}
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
                        ? <ChevronUp size={wp('4.5%')} color="#059669" />
                        : <ChevronDown size={wp('4.5%')} color="#9CA3AF" />}
                    </View>
                    {isOpen && (
                      <Text style={styles.faqA}>{faq.a}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}

              {/* Contact Support */}
              <View style={styles.contactBox}>
                <View style={styles.contactBoxTop}>
                  <View style={styles.contactBoxIcon}>
                    <MessageCircle size={wp('5.5%')} color="#059669" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.contactBoxTitle}>Still need help?</Text>
                    <Text style={styles.contactBoxSub}>Reach the ICT support team directly</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.contactBtn}
                  onPress={() => Alert.alert('Contact Support', 'Email: It@meotech.com\nPhone: +233 55 203 5674\nHours: Mon–Fri, 7AM – 4PM')}
                >
                  <LinearGradient colors={['#059669', '#047857']} style={styles.contactBtnInner}>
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
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  /* Header */
  header: { paddingTop: hp('3%'), paddingBottom: hp('4%'), alignItems: 'center', paddingHorizontal: wp('5%') },
  avatarRow: { position: 'relative', marginBottom: hp('1.5%') },
  avatarRing: {
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: wp('13%'), padding: wp('0.5%'),
  },
  editBadge: {
    position: 'absolute', bottom: 2, right: 2,
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#059669', borderWidth: 2, borderColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  profileName: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('1%') },
  roleRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'), marginBottom: hp('0.5%') },
  rolePill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.3%'), borderRadius: wp('3%'),
  },
  roleText: { fontSize: wp('3.2%'), fontWeight: '700', color: '#FFFFFF' },
  deptText: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.9)' },
  employeeId: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.75)', marginTop: hp('0.3%') },

  /* Stats */
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: wp('4%'), paddingTop: hp('2.5%'), gap: wp('3%'),
  },
  statCard: { width: '47%', borderRadius: wp('4%'), paddingVertical: hp('2%'), alignItems: 'center', gap: hp('0.3%') },
  statValue: { fontSize: wp('6%'), fontWeight: 'bold' },
  statLabel: { fontSize: wp('3.2%'), fontWeight: '600' },

  /* Section */
  section: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.2%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  editInfoBtn: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  editInfoText: { fontSize: wp('3.5%'), color: '#059669', fontWeight: '600' },

  /* Info */
  infoCard: { padding: 0 },
  infoItem: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%') },
  infoBorder: { borderBottomWidth: 1, borderBottomColor: '#F0FDF4' },
  infoIconWrap: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
    marginRight: wp('3%'), flexShrink: 0,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: wp('3.2%'), color: '#6B7280', marginBottom: hp('0.3%') },
  infoValue: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  /* Menu */
  menuCard: { padding: 0 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'), gap: wp('3%'),
  },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: '#F0FDF4' },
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

  /* Sheet header */
  sheetHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2.5%'),
  },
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
  settingsCard: { padding: 0, marginBottom: hp('0.5%') },
  settingsItem: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.6%'),
  },
  settingsBorder: { borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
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
  faqItemOpen: { borderColor: '#D1FAE5', backgroundColor: '#FAFFFE' },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: wp('3%') },
  faqQ: { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#374151' },
  faqQOpen: { color: '#059669' },
  faqA: { fontSize: wp('3.5%'), color: '#6B7280', lineHeight: wp('5.5%'), marginTop: hp('1%') },

  /* Contact box */
  contactBox: {
    backgroundColor: '#F0FDF4', borderRadius: wp('4%'),
    borderWidth: 1, borderColor: '#D1FAE5',
    padding: wp('4%'), marginTop: hp('1%'),
  },
  contactBoxTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('1.5%') },
  contactBoxIcon: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('2.8%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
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
