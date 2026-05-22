import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { User, Mail, Phone, MapPin, Calendar, Settings, Circle as HelpCircle, LogOut, CreditCard as Edit, ChevronRight, GraduationCap, Users, BookOpen } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';

const admin = {
  name: 'Mr. Robert Clark',
  email: 'robert.clark@school.com',
  role: 'Administrator',
  title: 'School Principal',
  phone: '+1 (555) 456-7890',
  address: '1 School Drive, Anytown, ST 12345',
  since: 'January 1, 2015',
};

const stats = [
  { label: 'Students',    value: '1,240', color: '#7C3AED' },
  { label: 'Staff',       value: '86',    color: '#3B82F6' },
  { label: 'Departments', value: '6',     color: '#F59E0B' },
];

export default function AdminProfileScreen() {
  const menuItems = [
    { icon: Edit,       label: 'Edit Profile',    onPress: () => {} },
    { icon: Settings,   label: 'Settings',        onPress: () => router.push({ pathname: '/settings' as any,      params: { role: 'admin' } }) },
    { icon: HelpCircle, label: 'Help & Support',  onPress: () => router.push({ pathname: '/help-support' as any, params: { role: 'admin' } }) },
    { icon: LogOut,     label: 'Sign Out',        onPress: () => router.replace('/auth/role-selection'), danger: true },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#7C3AED', '#6D28D9'] as const} style={styles.header}>
          <View style={styles.profileSection}>
            <Avatar name={admin.name} size={wp('20%')} backgroundColor="#6D28D9" />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{admin.name}</Text>
              <Text style={styles.profileRole}>{admin.role}</Text>
              <Text style={styles.profileTitle}>{admin.title}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.statsContainer}>
          {stats.map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Card>
            {[
              { icon: Mail,     label: 'Email',          value: admin.email },
              { icon: Phone,    label: 'Phone',          value: admin.phone },
              { icon: Calendar, label: 'Principal Since', value: admin.since },
              { icon: MapPin,   label: 'Address',        value: admin.address },
            ].map((item, i, arr) => (
              <View key={i} style={[styles.infoItem, i === arr.length - 1 && styles.lastItem]}>
                <item.icon size={wp('5%')} color="#6B7280" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>School Overview</Text>
          <Card>
            {[
              { icon: GraduationCap, label: 'Total Students', value: '1,240' },
              { icon: Users,         label: 'Total Staff',    value: '86' },
              { icon: BookOpen,      label: 'Departments',    value: '6 (Science, Arts, Commerce, Humanities, PE, Admin)' },
            ].map((item, i, arr) => (
              <View key={i} style={[styles.infoItem, i === arr.length - 1 && styles.lastItem]}>
                <item.icon size={wp('5%')} color="#6B7280" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.section}>
          <Card style={styles.menuCard}>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.menuItem, i < menuItems.length - 1 && styles.menuBorder]}
                onPress={item.onPress}
              >
                <View style={styles.menuLeft}>
                  <item.icon size={wp('5%')} color={item.danger ? '#EF4444' : '#6B7280'} />
                  <Text style={[styles.menuLabel, item.danger && { color: '#EF4444' }]}>{item.label}</Text>
                </View>
                <ChevronRight size={wp('4%')} color={item.danger ? '#EF4444' : '#9CA3AF'} />
              </TouchableOpacity>
            ))}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    paddingHorizontal: hp('3%'),
    paddingVertical: hp('4%'),
    borderBottomLeftRadius: wp('6%'),
    borderBottomRightRadius: wp('6%'),
  },
  profileSection: { alignItems: 'center' },
  profileInfo: { alignItems: 'center', marginTop: hp('2%') },
  profileName: { color: '#FFFFFF', fontSize: wp('6%'), fontWeight: 'bold', marginBottom: hp('0.5%') },
  profileRole: { color: '#FFFFFF', fontSize: wp('4%'), opacity: 0.9, marginBottom: hp('0.5%') },
  profileTitle: { color: '#FFFFFF', fontSize: wp('3.5%'), opacity: 0.8 },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: hp('3%'),
    marginTop: -hp('3%'),
    marginBottom: hp('3%'),
  },
  statCard: { flex: 1, alignItems: 'center', marginHorizontal: hp('0.5%'), paddingVertical: hp('3%') },
  statValue: { fontSize: wp('5.5%'), fontWeight: 'bold', lineHeight: wp('7%'), marginBottom: hp('0.5%') },
  statLabel: { fontSize: wp('3.5%'), color: '#6B7280' },
  section: { paddingHorizontal: hp('3%'), marginBottom: hp('3%') },
  sectionTitle: { fontSize: wp('5%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('2%') },
  infoItem: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: hp('2%'), borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  lastItem: { borderBottomWidth: 0 },
  infoContent: { flex: 1, marginLeft: hp('2%') },
  infoLabel: { fontSize: wp('3.5%'), color: '#6B7280', marginBottom: hp('0.5%') },
  infoValue: { fontSize: wp('4%'), color: '#1F2937' },
  menuCard: { padding: 0 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: hp('2%'), paddingVertical: hp('2%') },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  menuLabel: { fontSize: wp('4%'), color: '#1F2937', marginLeft: hp('2%') },
});
