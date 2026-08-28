import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Edit3, Shield, User, GraduationCap, Check,
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
} from 'lucide-react-native';
import {
  getNotifications, getSentMessages, markAllRead, markAsRead, subscribe,
  type Notification, type SentMessage,
} from '../../data/notificationsStore';

const FILTERS = ['All', 'Admin', 'Parents', 'Teachers'] as const;
type Filter = typeof FILTERS[number];
type Tab = 'received' | 'sent';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>(getNotifications());
  const [sent,          setSent]          = useState<SentMessage[]>(getSentMessages());
  const [activeFilter, setActiveFilter]   = useState<Filter>('All');
  const [activeTab,    setActiveTab]      = useState<Tab>('received');
  const [filterOpen,   setFilterOpen]     = useState(false);
  const [archive,      setArchive]        = useState(false);

  const refresh = useCallback(() => {
    setNotifications([...getNotifications()]);
    setSent([...getSentMessages()]);
  }, []);
  useEffect(() => { refresh(); return subscribe(refresh); }, [refresh]);

  const filtered = notifications.filter(n => {
    if (activeFilter === 'Admin')    return n.type === 'admin';
    if (activeFilter === 'Teachers') return n.type === 'teacher';
    if (activeFilter === 'Parents')  return n.type === 'parent';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const openThread = (n: Notification) => {
    markAsRead(n.id);
    router.push({ pathname: '/(teacher)/notification-thread' as any, params: { id: n.id } });
  };

  const compose = () => router.push('/(teacher)/compose-message' as any);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Coral header */}
      <LinearGradient colors={['#F87171', '#EF4444'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)' as any)}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Notifications</Text>

          <TouchableOpacity
            style={styles.composeCircle}
            activeOpacity={0.85}
            onPress={compose}
          >
            <Edit3 size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>

        {/* RECEIVED / SENT segmented control */}
        <View style={styles.segRow}>
          <TouchableOpacity
            style={[styles.segTab, activeTab === 'received' && styles.segTabActive]}
            activeOpacity={0.85}
            onPress={() => setActiveTab('received')}
          >
            <Text style={[styles.segTabText, activeTab === 'received' && styles.segTabTextActive]}>
              RECEIVED
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segTab, activeTab === 'sent' && styles.segTabActive]}
            activeOpacity={0.85}
            onPress={() => setActiveTab('sent')}
          >
            <Text style={[styles.segTabText, activeTab === 'sent' && styles.segTabTextActive]}>
              SENT
            </Text>
          </TouchableOpacity>
        </View>

        {/* Action row: Mark all read + Archive */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.markBtn, unreadCount === 0 && { opacity: 0.5 }]}
            activeOpacity={0.85}
            onPress={() => unreadCount > 0 && markAllRead()}
            disabled={unreadCount === 0}
          >
            <Text style={styles.markBtnText}>Mark all read</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.archiveRow}
            activeOpacity={0.7}
            onPress={() => setArchive(v => !v)}
          >
            <View style={[styles.archiveBox, archive && styles.archiveBoxActive]}>
              {archive && <Check size={wp('3.5%')} color="#FFFFFF" />}
            </View>
            <Text style={styles.archiveLabel}>Archive</Text>
          </TouchableOpacity>
        </View>

        {/* Filter dropdown */}
        <View style={styles.filterWrap}>
          <FormDropdown
            placeholder="Filter messages"
            value={activeFilter}
            options={FILTERS as unknown as string[]}
            open={filterOpen}
            onToggle={() => setFilterOpen(o => !o)}
            onSelect={v => { setActiveFilter(v as Filter); setFilterOpen(false); }}
          />
        </View>

        {/* Message list */}
        {activeTab === 'sent' ? (
          (() => {
            const sentFiltered = sent.filter(m => {
              if (activeFilter === 'Admin')    return m.recipientType === 'admin';
              if (activeFilter === 'Teachers') return m.recipientType === 'teacher';
              if (activeFilter === 'Parents')  return m.recipientType === 'parent';
              return true;
            });
            if (sentFiltered.length === 0) {
              return (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>No Sent Messages</Text>
                  <Text style={styles.emptySubtitle}>
                    Messages you send will appear here.
                  </Text>
                </View>
              );
            }
            return (
              <View style={styles.list}>
                {sentFiltered.map(m => {
                  const accentColor = m.recipientType === 'admin' ? '#10B981' : m.recipientType === 'teacher' ? '#F59E0B' : '#3B82F6';
                  const accentBg    = m.recipientType === 'admin' ? '#D1FAE5' : m.recipientType === 'teacher' ? '#FEF3C7' : '#DBEAFE';
                  const RecipIcon   = m.recipientType === 'admin' ? Shield : m.recipientType === 'teacher' ? GraduationCap : User;
                  const toLabel     = m.recipients.length === 1
                    ? m.recipients[0].name
                    : `${m.recipients[0].name} + ${m.recipients.length - 1} more`;
                  return (
                    <TouchableOpacity
                      key={m.id}
                      style={styles.msgCard}
                      activeOpacity={0.85}
                      onPress={() => router.push({ pathname: '/(teacher)/sent-message' as any, params: { id: m.id } })}
                    >
                      <View style={[styles.msgAvatar, { backgroundColor: accentBg }]}>
                        <RecipIcon size={wp('5.5%')} color={accentColor} />
                      </View>
                      <View style={styles.msgBody}>
                        <View style={styles.msgNameRow}>
                          <Text style={styles.msgName} numberOfLines={1}>To: {toLabel}</Text>
                        </View>
                        <Text style={styles.msgSubject} numberOfLines={1}>{m.subject}</Text>
                      </View>
                      <View style={styles.msgRight}>
                        <Text style={styles.msgDate}>{m.time}</Text>
                        <Text style={styles.msgEmail}>email</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            );
          })()
        ) : filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No Messages</Text>
            <Text style={styles.emptySubtitle}>You're all caught up!</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {filtered.map(n => {
              const accentColor = n.type === 'admin' ? '#10B981' : n.type === 'teacher' ? '#F59E0B' : '#3B82F6';
              const accentBg    = n.type === 'admin' ? '#D1FAE5' : n.type === 'teacher' ? '#FEF3C7' : '#DBEAFE';
              const SenderIcon  = n.type === 'admin' ? Shield : n.type === 'teacher' ? GraduationCap : User;

              return (
                <TouchableOpacity
                  key={n.id}
                  style={styles.msgCard}
                  activeOpacity={0.85}
                  onPress={() => openThread(n)}
                >
                  <View style={[styles.msgAvatar, { backgroundColor: accentBg }]}>
                    <SenderIcon size={wp('5.5%')} color={accentColor} />
                  </View>

                  <View style={styles.msgBody}>
                    <View style={styles.msgNameRow}>
                      <Text style={styles.msgName} numberOfLines={1}>{n.senderName}</Text>
                      {!n.read && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.msgSubject} numberOfLines={1}>{n.subject}</Text>
                  </View>

                  <View style={styles.msgRight}>
                    <Text style={styles.msgDate}>{n.time}</Text>
                    <Text style={styles.msgEmail}>email</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Pagination */}
        <View style={styles.pagerRow}>
          <View style={styles.pagerArrow}>
            <ChevronLeft size={wp('4%')} color="#9CA3AF" />
            <ChevronLeft size={wp('4%')} color="#9CA3AF" style={{ marginLeft: -wp('2.5%') }} />
          </View>
          <View style={styles.pagerCurrent}>
            <Text style={styles.pagerCurrentText}>1</Text>
          </View>
          <View style={styles.pagerArrow}>
            <ChevronRight size={wp('4%')} color="#9CA3AF" />
            <ChevronRight size={wp('4%')} color="#9CA3AF" style={{ marginLeft: -wp('2.5%') }} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Sub-components ── */

function FormDropdown({ placeholder, value, options, open, onToggle, onSelect }: {
  placeholder: string;
  value: string;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onSelect: (v: string) => void;
}) {
  return (
    <View>
      <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.8} onPress={onToggle}>
        <Text style={[styles.dropdownText, !value && styles.dropdownPlaceholder]}>
          {value || placeholder}
        </Text>
        {open
          ? <ChevronUp   size={wp('4.5%')} color="#6B7280" />
          : <ChevronDown size={wp('4.5%')} color="#6B7280" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {options.map(opt => {
            const selected = opt === value;
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.dropdownItem, selected && styles.dropdownItemActive]}
                onPress={() => onSelect(opt)}
              >
                <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextActive]}>
                  {opt}
                </Text>
                {selected && <Check size={wp('4%')} color="#EF4444" />}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Coral header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('4%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  composeCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#10B981',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },

  /* Segmented control */
  segRow: {
    flexDirection: 'row',
    marginHorizontal: wp('4%'),
    marginTop: hp('2%'),
    borderRadius: wp('2%'),
    overflow: 'hidden',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  segTab: { flex: 1, paddingVertical: hp('1.6%'), backgroundColor: '#E5E7EB', alignItems: 'center' },
  segTabActive: { backgroundColor: '#FFFFFF' },
  segTabText: { fontSize: wp('3.6%'), color: '#9CA3AF', fontWeight: '700', letterSpacing: 0.5 },
  segTabTextActive: { color: '#1F2937' },

  /* Action row */
  actionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('4%'), paddingTop: hp('2%'),
  },
  markBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1%'),
    borderRadius: wp('2%'),
  },
  markBtnText: { fontSize: wp('3.4%'), color: '#FFFFFF', fontWeight: '700' },
  archiveRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  archiveBox: {
    width: wp('5%'), height: wp('5%'), borderRadius: wp('1%'),
    borderWidth: 1.5, borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
  },
  archiveBoxActive: { backgroundColor: '#EF4444', borderColor: '#EF4444' },
  archiveLabel: { fontSize: wp('3.6%'), color: '#374151' },

  /* Dropdown */
  filterWrap: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%') },
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.4%'),
  },
  dropdownText: { fontSize: wp('3.9%'), color: '#1F2937', fontWeight: '600' },
  dropdownPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.5%'), paddingVertical: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
  },
  dropdownItemActive: { backgroundColor: '#FEE2E2' },
  dropdownItemText: { fontSize: wp('3.7%'), color: '#1F2937' },
  dropdownItemTextActive: { color: '#B91C1C', fontWeight: '700' },

  /* List */
  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2%'), gap: hp('1.2%') },
  msgCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1.6%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  msgAvatar: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('6%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  msgBody: { flex: 1, gap: hp('0.3%') },
  msgNameRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  msgName: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', maxWidth: '90%' },
  unreadDot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'), backgroundColor: '#EF4444' },
  msgSubject: { fontSize: wp('3.4%'), color: '#9CA3AF' },
  msgRight: { alignItems: 'flex-end', gap: hp('0.3%'), flexShrink: 0 },
  msgDate: { fontSize: wp('3%'), color: '#9CA3AF', fontWeight: '500' },
  msgEmail: { fontSize: wp('3.2%'), color: '#3B82F6', fontWeight: '600' },

  /* Empty */
  emptyState: { alignItems: 'center', paddingVertical: hp('8%'), gap: hp('1%'), paddingHorizontal: wp('8%') },
  emptyTitle: { fontSize: wp('4.4%'), fontWeight: '700', color: '#374151' },
  emptySubtitle: { fontSize: wp('3.4%'), color: '#9CA3AF', textAlign: 'center' },

  /* Pager */
  pagerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('5%'),
    paddingTop: hp('3%'),
  },
  pagerArrow: { flexDirection: 'row', alignItems: 'center' },
  pagerCurrent: {
    backgroundColor: '#EF4444',
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('0.6%'),
    borderRadius: wp('1%'),
    minWidth: wp('9%'), alignItems: 'center',
  },
  pagerCurrentText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },
});
