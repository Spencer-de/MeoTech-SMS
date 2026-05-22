import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Settings, Bell, Mail, MessageCircle, Volume2,
  Moon, Wifi, Lock, Shield, FileText, ChevronRight, Smartphone,
} from 'lucide-react-native';
import { Card } from '../components/ui/Card';

/* ── Role theming ── */
type Role = 'teacher' | 'admin' | 'parent' | 'student';

const ROLE_THEME: Record<Role, { primary: string; light: string; grad: [string, string] }> = {
  teacher: { primary: '#059669', light: '#D1FAE5', grad: ['#059669', '#047857'] },
  admin:   { primary: '#7C3AED', light: '#EDE9FE', grad: ['#7C3AED', '#6D28D9'] },
  parent:  { primary: '#DC2626', light: '#FEE2E2', grad: ['#DC2626', '#B91C1C'] },
  student: { primary: '#8B5CF6', light: '#EDE9FE', grad: ['#8B5CF6', '#7C3AED'] },
};

const BACK_ROUTES: Record<Role, string> = {
  teacher: '/(teacher)/profile',
  admin:   '/(admin)/profile',
  parent:  '/(parent)/profile',
  student: '/(student)/profile',
};

export default function SettingsScreen() {
  const { role: roleParam } = useLocalSearchParams<{ role?: string }>();
  const role = (roleParam as Role) ?? 'teacher';
  const theme = ROLE_THEME[role] ?? ROLE_THEME.teacher;

  /* ── Toggles ── */
  const [pushNotifs,    setPushNotifs]    = useState(true);
  const [emailAlerts,   setEmailAlerts]   = useState(true);
  const [smsAlerts,     setSmsAlerts]     = useState(false);
  const [soundEnabled,  setSoundEnabled]  = useState(true);
  const [vibration,     setVibration]     = useState(true);
  const [darkMode,      setDarkMode]      = useState(false);
  const [autoBackup,    setAutoBackup]    = useState(true);
  const [dataSync,      setDataSync]      = useState(true);
  const [biometrics,    setBiometrics]    = useState(false);

  const notifToggles = [
    { icon: Bell,           label: 'Push Notifications', sub: 'Alerts for messages & actions',   value: pushNotifs,   setter: setPushNotifs,   color: theme.primary },
    { icon: Mail,           label: 'Email Alerts',        sub: 'Receive updates via email',       value: emailAlerts,  setter: setEmailAlerts,  color: '#3B82F6' },
    { icon: MessageCircle,  label: 'SMS Alerts',          sub: 'Receive updates via SMS',         value: smsAlerts,    setter: setSmsAlerts,    color: '#F59E0B' },
    { icon: Volume2,        label: 'Sound',               sub: 'Play sounds for notifications',   value: soundEnabled, setter: setSoundEnabled, color: '#8B5CF6' },
    { icon: Smartphone,     label: 'Vibration',           sub: 'Vibrate for notifications',       value: vibration,    setter: setVibration,    color: '#EC4899' },
  ];

  const appToggles = [
    { icon: Moon, label: 'Dark Mode',   sub: 'Switch to dark theme',        value: darkMode,   setter: setDarkMode,   color: '#374151' },
    { icon: Wifi, label: 'Auto Backup', sub: 'Back up data automatically',  value: autoBackup, setter: setAutoBackup, color: '#0891B2' },
    { icon: Wifi, label: 'Data Sync',   sub: 'Sync data in the background', value: dataSync,   setter: setDataSync,   color: '#059669' },
  ];

  const securityItems = [
    { icon: Lock,     label: 'Change Password', sub: 'Update your account password',      color: theme.primary },
    { icon: Shield,   label: 'Biometric Login', sub: 'Use fingerprint or face unlock',    color: '#3B82F6', toggle: true, value: biometrics, setter: setBiometrics },
    { icon: FileText, label: 'Privacy Policy',  sub: 'Read our privacy policy',           color: '#6B7280' },
    { icon: FileText, label: 'Terms of Service',sub: 'Review terms and conditions',       color: '#6B7280' },
  ];

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <LinearGradient colors={theme.grad} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push(BACK_ROUTES[role] as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerIconWrap}>
              <Settings size={wp('5.5%')} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Settings</Text>
              <Text style={styles.headerSub}>Manage your app preferences</Text>
            </View>
          </View>
          <View style={{ width: wp('9%') }} />
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* ── Notifications ── */}
        <Text style={[styles.groupLabel, { color: theme.primary }]}>Notifications</Text>
        <Card style={styles.groupCard}>
          {notifToggles.map((item, i) => (
            <View key={item.label} style={[styles.row, i < notifToggles.length - 1 && styles.rowBorder]}>
              <View style={[styles.rowIcon, { backgroundColor: `${item.color}18` }]}>
                <item.icon size={wp('4.5%')} color={item.color} />
              </View>
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>{item.label}</Text>
                <Text style={styles.rowSub}>{item.sub}</Text>
              </View>
              <Switch
                value={item.value}
                onValueChange={item.setter}
                trackColor={{ false: '#E5E7EB', true: theme.light }}
                thumbColor={item.value ? theme.primary : '#9CA3AF'}
              />
            </View>
          ))}
        </Card>

        {/* ── App Preferences ── */}
        <Text style={[styles.groupLabel, { color: theme.primary }]}>App Preferences</Text>
        <Card style={styles.groupCard}>
          {appToggles.map((item, i) => (
            <View key={item.label} style={[styles.row, i < appToggles.length - 1 && styles.rowBorder]}>
              <View style={[styles.rowIcon, { backgroundColor: `${item.color}18` }]}>
                <item.icon size={wp('4.5%')} color={item.color} />
              </View>
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>{item.label}</Text>
                <Text style={styles.rowSub}>{item.sub}</Text>
              </View>
              <Switch
                value={item.value}
                onValueChange={item.setter}
                trackColor={{ false: '#E5E7EB', true: theme.light }}
                thumbColor={item.value ? theme.primary : '#9CA3AF'}
              />
            </View>
          ))}
        </Card>

        {/* ── Security & Privacy ── */}
        <Text style={[styles.groupLabel, { color: theme.primary }]}>Security & Privacy</Text>
        <Card style={styles.groupCard}>
          {securityItems.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.row, i < securityItems.length - 1 && styles.rowBorder]}
              activeOpacity={item.toggle ? 1 : 0.75}
              onPress={() => !item.toggle && Alert.alert(item.label, `Opening ${item.label.toLowerCase()}…`)}
            >
              <View style={[styles.rowIcon, { backgroundColor: `${item.color}18` }]}>
                <item.icon size={wp('4.5%')} color={item.color} />
              </View>
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>{item.label}</Text>
                <Text style={styles.rowSub}>{item.sub}</Text>
              </View>
              {item.toggle
                ? <Switch
                    value={item.value}
                    onValueChange={item.setter}
                    trackColor={{ false: '#E5E7EB', true: theme.light }}
                    thumbColor={item.value ? theme.primary : '#9CA3AF'}
                  />
                : <ChevronRight size={wp('4%')} color="#D1D5DB" />}
            </TouchableOpacity>
          ))}
        </Card>

        {/* ── App Info ── */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoTitle}>EduManage SMS</Text>
          <Text style={styles.appInfoVersion}>Version 1.0.0 · Build 2025.04</Text>
          <Text style={styles.appInfoCopy}>© 2025 MeoTech. All rights reserved.</Text>
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header:     { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter:  { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  headerIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },

  content: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },

  groupLabel: {
    fontSize: wp('3.3%'), fontWeight: '800',
    textTransform: 'uppercase', letterSpacing: 1,
    marginBottom: hp('0.8%'),
  },
  groupCard: { padding: 0, marginBottom: hp('2.5%') },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.7%'),
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  rowIcon: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  rowContent:  { flex: 1 },
  rowLabel:    { fontSize: wp('3.8%'), fontWeight: '600', color: '#111827' },
  rowSub:      { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.15%') },

  appInfo: { alignItems: 'center', paddingVertical: hp('2%'), gap: hp('0.4%') },
  appInfoTitle:   { fontSize: wp('3.8%'), fontWeight: '700', color: '#374151' },
  appInfoVersion: { fontSize: wp('3.2%'), color: '#9CA3AF' },
  appInfoCopy:    { fontSize: wp('3%'), color: '#D1D5DB' },
});
