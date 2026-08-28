import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, Mail, ArrowLeftRight, Check, X } from 'lucide-react-native';
import {
  getChildren, getActiveChild, setActiveChild, subscribe, type Child,
} from '../../data/childrenStore';
import { getContacts } from '../../data/contactsStore';

const PINK = '#E8497F';
const PINK_DARK = '#D93A72';
const PAGE_BG = '#EEF2F7';

const childAvatars: Record<string, string> = {
  emma:  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
  james: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
};

export default function ParentContactsScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState<Child[]>(getChildren());
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const contacts = useMemo(() => getContacts(child.id), [child.id]);
  const unread = 1;

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const open = (url: string) => { Linking.openURL(url).catch(() => {}); };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Pink header with angled base ── */}
      <LinearGradient colors={[PINK, PINK_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My contact</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(parent)/messages' as any)}
          >
            <Mail size={wp('7%')} color="#FFFFFF" />
            {unread > 0 && (
              <View style={styles.mailBadge}>
                <Text style={styles.mailBadgeText}>{unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.headerWedge} pointerEvents="none" />
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp('5%') }}
      >
        {/* ── Child ── */}
        <View style={styles.childBlock}>
          <View style={styles.childAvatarRing}>
            <Image
              source={{ uri: childAvatars[child.id] ?? childAvatars.emma }}
              style={styles.childAvatar}
            />
          </View>
          <TouchableOpacity
            style={styles.childNameRow}
            activeOpacity={0.7}
            onPress={() => setSwitcherOpen(true)}
            disabled={children.length < 2}
          >
            <Text style={styles.childName}>{child.name}</Text>
            {children.length > 1 && (
              <ArrowLeftRight size={wp('5.5%')} color="#1F2937" strokeWidth={2.5} />
            )}
          </TouchableOpacity>
        </View>

        {/* ── Contacts ── */}
        {contacts.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No contacts are held for this child.</Text>
          </View>
        ) : contacts.map(c => (
          <View key={c.id} style={styles.card}>
            <Text style={styles.label}>{c.relationship}</Text>
            <Text style={styles.value}>{c.name}</Text>

            <Text style={styles.label}>Parental Responsibility</Text>
            {c.parentalResponsibility
              ? <Check size={wp('7%')} color="#3E9F45" strokeWidth={2.5} style={styles.tick} />
              : <X     size={wp('7%')} color="#E74C3C" strokeWidth={2.5} style={styles.tick} />}

            <Text style={styles.label}>Address</Text>
            <Text style={styles.value}>{c.address}</Text>

            <Text style={styles.label}>Phone Number</Text>
            <TouchableOpacity activeOpacity={0.6} onPress={() => open(`tel:${c.phoneNumber.replace(/\s/g, '')}`)}>
              <Text style={styles.value}>{c.phoneNumber}</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Email</Text>
            <TouchableOpacity activeOpacity={0.6} onPress={() => open(`mailto:${c.email}`)}>
              <Text style={styles.value}>{c.email}</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Priority</Text>
            <Text style={styles.value}>{c.priority}</Text>
          </View>
        ))}
      </ScrollView>

      {/* ── Child switcher ── */}
      <Modal
        visible={switcherOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSwitcherOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setSwitcherOpen(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select child</Text>
            {children.map(c => {
              const active = c.id === child.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.switcherRow, active && styles.switcherRowActive]}
                  activeOpacity={0.8}
                  onPress={() => { setActiveChild(c.id); setSwitcherOpen(false); }}
                >
                  <Image
                    source={{ uri: childAvatars[c.id] ?? childAvatars.emma }}
                    style={styles.switcherAvatar}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.switcherName}>{c.name}</Text>
                    <Text style={styles.switcherGrade}>{c.grade}</Text>
                  </View>
                  {active && <Check size={wp('4.5%')} color={PINK_DARK} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAGE_BG },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('2.5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerWedge: {
    position: 'absolute',
    left: -wp('10%'),
    right: -wp('10%'),
    bottom: -hp('1.4%'),
    height: hp('3%'),
    backgroundColor: PAGE_BG,
    transform: [{ rotate: '-1.6deg' }],
  },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#3A4A63',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%'), width: wp('11%'), alignItems: 'flex-end' },
  mailBadge: {
    position: 'absolute', top: -hp('0.3%'), right: -wp('0.5%'),
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '700' },

  /* Child */
  childBlock: { alignItems: 'center', paddingTop: hp('1.5%') },
  childAvatarRing: {
    width: wp('45%'), height: wp('45%'), borderRadius: wp('22.5%'),
    borderWidth: 4, borderColor: '#FFFFFF',
    overflow: 'hidden', backgroundColor: '#E5E7EB',
  },
  childAvatar: { width: '100%', height: '100%' },
  childNameRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    marginTop: hp('1.2%'),
  },
  childName: { fontSize: wp('6.5%'), color: '#1F2937', fontWeight: '500' },

  /* Contact cards */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('5%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('2.5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  label: { fontSize: wp('3.6%'), color: '#94A3B8', marginTop: hp('1.8%') },
  value: {
    fontSize: wp('5%'), color: '#1F2937', fontWeight: '400',
    marginTop: hp('0.4%'), lineHeight: wp('6.6%'),
  },
  tick: { marginTop: hp('0.6%') },
  emptyText: {
    fontSize: wp('3.8%'), color: '#9CA3AF', textAlign: 'center',
    paddingVertical: hp('3%'),
  },

  /* Modal */
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  modalCard: {
    width: '100%', backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingHorizontal: wp('5%'), paddingVertical: hp('2.2%'),
  },
  modalTitle: { fontSize: wp('4.6%'), color: '#1F2937', fontWeight: '700' },
  switcherRow: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    paddingHorizontal: wp('3%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'), marginTop: hp('1%'),
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  switcherRowActive: { backgroundColor: '#FCE7F0', borderColor: PINK_DARK },
  switcherAvatar: { width: wp('12%'), height: wp('12%'), borderRadius: wp('6%') },
  switcherName: { fontSize: wp('4%'), color: '#1F2937', fontWeight: '700' },
  switcherGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
});
