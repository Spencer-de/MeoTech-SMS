import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, Phone, MapPin, Settings, Circle as HelpCircle, LogOut,
  Edit2, ChevronRight, Star, CheckCircle, X, Award, Users,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import {
  getChildren, setActiveChild, subscribe,
  type Child,
} from '../../data/childrenStore';

type ParentInfo = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export default function ParentProfileScreen() {
  const [children, setChildren] = useState<Child[]>(getChildren());
  const [editVisible, setEditVisible] = useState(false);

  const [parent, setParent] = useState<ParentInfo>({
    name: 'Mrs. Jane Doe',
    email: 'jane.doe@parent.school.com',
    phone: '+1 (555) 345-6789',
    address: '789 Elm Street, Anytown, ST 12345',
  });
  const [draft, setDraft] = useState<ParentInfo>(parent);

  const refresh = useCallback(() => setChildren(getChildren()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const openEdit = () => {
    setDraft(parent);
    setEditVisible(true);
  };

  const handleChildPress = (child: Child) => {
    setActiveChild(child.id);
    router.push('/(parent)/progress' as any);
  };

  // Average GPA and attendance across all children
  const avgGpa = (
    children.reduce((sum, c) => sum + parseFloat(c.gpa), 0) / children.length
  ).toFixed(1);
  const avgAtt = Math.round(
    children.reduce((sum, c) => sum + parseInt(c.attendance), 0) / children.length
  ) + '%';

  const menuItems = [
    { icon: Edit2,      label: 'Edit Profile',  sub: 'Update your info',        onPress: openEdit,                                                                    danger: false },
    { icon: Settings,   label: 'Settings',       sub: 'App preferences',         onPress: () => router.push({ pathname: '/settings' as any,      params: { role: 'parent' } }), danger: false },
    { icon: HelpCircle, label: 'Help & Support', sub: 'FAQs and contact us',     onPress: () => router.push({ pathname: '/help-support' as any, params: { role: 'parent' } }), danger: false },
    { icon: LogOut,     label: 'Sign Out',        sub: 'Log out of your account', onPress: () => router.replace('/auth/role-selection'),                              danger: true  },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#DC2626', '#B91C1C'] as const} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(parent)')} activeOpacity={0.8}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Avatar name={parent.name} size={wp('22%')} backgroundColor="rgba(255,255,255,0.25)" />
              <TouchableOpacity style={styles.editAvatarBtn} onPress={openEdit}>
                <Edit2 size={wp('3.5%')} color="#DC2626" />
              </TouchableOpacity>
            </View>
            <Text style={styles.profileName}>{parent.name}</Text>
            <Text style={styles.profileRole}>Parent</Text>
            <View style={styles.rolePill}>
              <Users size={wp('3.5%')} color="#FFFFFF" />
              <Text style={styles.rolePillText}>Parent of {children.length}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          {[
            { label: 'Children',   value: String(children.length), color: '#DC2626', bg: '#FEE2E2' },
            { label: 'Avg GPA',    value: avgGpa,                  color: '#8B5CF6', bg: '#EDE9FE' },
            { label: 'Avg Attend', value: avgAtt,                  color: '#10B981', bg: '#D1FAE5' },
          ].map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: s.bg }]}>
                <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              </View>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* ── Personal Information ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Card style={styles.infoCard}>
            {[
              { icon: Mail,   label: 'Email',   value: parent.email },
              { icon: Phone,  label: 'Phone',   value: parent.phone },
              { icon: MapPin, label: 'Address', value: parent.address },
            ].map((item, i, arr) => (
              <View key={i} style={[styles.infoRow, i < arr.length - 1 && styles.infoRowBorder]}>
                <View style={styles.infoIconWrap}>
                  <item.icon size={wp('4.5%')} color="#DC2626" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue} numberOfLines={2}>{item.value}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* ── Children Information ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Children ({children.length})</Text>
          {children.map((child, idx) => (
            <TouchableOpacity
              key={child.id}
              activeOpacity={0.85}
              onPress={() => handleChildPress(child)}
              style={idx < children.length - 1 ? { marginBottom: hp('1.5%') } : {}}
            >
              <Card style={styles.childCard}>
                {/* Colored top accent bar */}
                <View style={[styles.childAccentBar, { backgroundColor: idx === 0 ? '#8B5CF6' : '#3B82F6' }]} />
                <View style={styles.childCardBody}>
                  <View style={styles.childTop}>
                    <Avatar
                      name={child.name}
                      size={wp('14%')}
                      backgroundColor={idx === 0 ? '#8B5CF6' : '#3B82F6'}
                    />
                    <View style={styles.childInfo}>
                      <Text style={styles.childName}>{child.name}</Text>
                      <Text style={styles.childGrade}>{child.grade} · ID: {child.studentId}</Text>
                      <View style={styles.childStats}>
                        <View style={styles.childStat}>
                          <Star size={wp('3.5%')} color="#8B5CF6" />
                          <Text style={styles.childStatText}>GPA {child.gpa}</Text>
                        </View>
                        <View style={styles.childStat}>
                          <CheckCircle size={wp('3.5%')} color="#10B981" />
                          <Text style={styles.childStatText}>{child.attendance}</Text>
                        </View>
                        <View style={styles.childStat}>
                          <Award size={wp('3.5%')} color="#F59E0B" />
                          <Text style={styles.childStatText}>Rank {child.rank}</Text>
                        </View>
                      </View>
                    </View>
                    <ChevronRight size={wp('4.5%')} color="#DC2626" />
                  </View>
                  <View style={styles.childFooter}>
                    <Text style={styles.childFooterText}>Tap to view academic report</Text>
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Account Menu ── */}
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
                <View style={[styles.menuIconWrap, { backgroundColor: item.danger ? '#FEE2E2' : '#FEF2F2' }]}>
                  <item.icon size={wp('4.5%')} color={item.danger ? '#EF4444' : '#DC2626'} />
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
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setEditVisible(false)} style={styles.modalCloseBtn}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {([
                { key: 'name',    label: 'Full Name',     placeholder: 'Your name' },
                { key: 'email',   label: 'Email Address', placeholder: 'your@email.com' },
                { key: 'phone',   label: 'Phone Number',  placeholder: '+1 (555) 000-0000' },
                { key: 'address', label: 'Home Address',  placeholder: 'Street, City, State' },
              ] as { key: keyof ParentInfo; label: string; placeholder: string }[]).map(f => (
                <View key={f.key} style={styles.fieldWrap}>
                  <Text style={styles.fieldLabel}>{f.label}</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={draft[f.key]}
                    onChangeText={v => setDraft(prev => ({ ...prev, [f.key]: v }))}
                    placeholder={f.placeholder}
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={() => { setParent(draft); setEditVisible(false); }}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.saveBtnInner}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEF2F2' },
  backBtn: {
    position: 'absolute', top: hp('2%'), left: wp('4%'),
    width: wp('10%'), height: wp('10%'), borderRadius: wp('5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center', zIndex: 10,
  },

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
  profileName: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  profileRole: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%'), marginBottom: hp('1%') },
  rolePill: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('0.5%'), borderRadius: wp('4%'),
  },
  rolePillText: { fontSize: wp('3.2%'), color: '#FFFFFF', fontWeight: '600' },

  statsRow: {
    flexDirection: 'row', paddingHorizontal: wp('4%'), gap: wp('3%'),
    marginTop: -hp('4%'), marginBottom: hp('2%'),
  },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: hp('1.8%'), gap: hp('0.4%') },
  statIconWrap: { width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'), justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.2%') },
  statValue: { fontSize: wp('4.5%'), fontWeight: 'bold' },
  statLabel: { fontSize: wp('2.8%'), color: '#6B7280' },

  section: { paddingHorizontal: wp('4%'), marginBottom: hp('2%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },

  infoCard: { padding: 0, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%') },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  infoIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'), backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center', marginRight: wp('3%') },
  infoContent: { flex: 1, justifyContent: 'center' },
  infoLabel: { fontSize: wp('3%'), color: '#9CA3AF', marginBottom: hp('0.3%') },
  infoValue: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '500' },

  childCard: { padding: 0, overflow: 'hidden' },
  childAccentBar: { height: hp('0.6%'), width: '100%' },
  childCardBody: { padding: wp('4%') },
  childTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  childInfo: { flex: 1 },
  childName: { fontSize: wp('4.5%'), fontWeight: 'bold', color: '#1F2937' },
  childGrade: { fontSize: wp('3.2%'), color: '#6B7280', marginBottom: hp('0.6%') },
  childStats: { flexDirection: 'row', gap: wp('3%'), flexWrap: 'wrap' },
  childStat: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  childStatText: { fontSize: wp('3.2%'), color: '#374151', fontWeight: '500' },
  childFooter: { marginTop: hp('1.5%'), paddingTop: hp('1%'), borderTopWidth: 1, borderTopColor: '#F3F4F6', alignItems: 'center' },
  childFooterText: { fontSize: wp('3%'), color: '#DC2626', fontWeight: '600' },

  menuCard: { padding: 0, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%') },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('2.5%'), justifyContent: 'center', alignItems: 'center', marginRight: wp('3%') },
  menuInfo: { flex: 1 },
  menuLabel: { fontSize: wp('4%'), fontWeight: '600', color: '#1F2937' },
  menuSub: { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.2%') },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'),
    paddingHorizontal: wp('5%'), paddingBottom: hp('4%'), paddingTop: hp('1.5%'), maxHeight: '85%',
  },
  modalHandle: { width: wp('10%'), height: hp('0.5%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), alignSelf: 'center', marginBottom: hp('2%') },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2.5%') },
  modalTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#1F2937' },
  modalCloseBtn: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  fieldWrap: { marginBottom: hp('2%') },
  fieldLabel: { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151', marginBottom: hp('0.7%') },
  fieldInput: {
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    fontSize: wp('4%'), color: '#1F2937', backgroundColor: '#F9FAFB',
  },
  saveBtn: { borderRadius: wp('3.5%'), overflow: 'hidden', marginTop: hp('1%') },
  saveBtnInner: { paddingVertical: hp('2%'), alignItems: 'center' },
  saveBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },
});
