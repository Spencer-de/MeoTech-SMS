import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Bell, ChevronRight, Shield, User, CheckCheck, Reply, GraduationCap,
} from 'lucide-react-native';
import {
  getNotifications, markAllRead, markAsRead, subscribe,
  type Notification,
} from '../../data/notificationsStore';

const FILTERS = ['All', 'Admin', 'Parents', 'Teachers'];

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>(getNotifications());
  const [activeFilter, setActiveFilter]   = useState('All');

  const refresh = useCallback(() => setNotifications([...getNotifications()]), []);
  useEffect(() => { refresh(); return subscribe(refresh); }, [refresh]);

  const filtered = notifications.filter(n => {
    if (activeFilter === 'All')      return true;
    if (activeFilter === 'Admin')    return n.type === 'admin';
    if (activeFilter === 'Teachers') return n.type === 'teacher';
    return n.type === 'parent';
  });

  const unreadCount   = notifications.filter(n => !n.read).length;
  const unreadAdmin   = notifications.filter(n => !n.read && n.type === 'admin').length;
  const unreadParent  = notifications.filter(n => !n.read && n.type === 'parent').length;
  const unreadTeacher = notifications.filter(n => !n.read && n.type === 'teacher').length;

  const openThread = (n: Notification) => {
    markAsRead(n.id);
    router.push({ pathname: '/(teacher)/notification-thread' as any, params: { id: n.id } });
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerIconWrap}>
              <Bell size={wp('5.5%')} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Notifications</Text>
              <Text style={styles.headerSub}>
                {unreadCount > 0 ? `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </Text>
            </View>
          </View>
          {unreadCount > 0 ? (
            <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
              <CheckCheck size={wp('4.5%')} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: wp('9%') }} />
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'All',      count: notifications.length,                                count2: unreadCount,   icon: Bell          },
            { label: 'Admin',    count: notifications.filter(n => n.type === 'admin').length,   count2: unreadAdmin,   icon: Shield        },
            { label: 'Parents',  count: notifications.filter(n => n.type === 'parent').length,  count2: unreadParent,  icon: User          },
            { label: 'Teachers', count: notifications.filter(n => n.type === 'teacher').length, count2: unreadTeacher, icon: GraduationCap },
          ].map(({ label, count, count2: unread, icon: Icon }, i, arr) => (
            <View key={label} style={styles.statItem}>
              <View style={styles.statIconWrap}>
                <Icon size={wp('3.8%')} color="rgba(255,255,255,0.9)" />
              </View>
              <Text style={styles.statNum}>{count}</Text>
              <Text style={styles.statLabel}>{label}</Text>
              {unread > 0 && (
                <View style={styles.statUnreadBadge}>
                  <Text style={styles.statUnreadText}>{unread}</Text>
                </View>
              )}
              {i < arr.length - 1 && <View style={styles.statDivider} />}
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* ── Filter bar ── */}
      <View style={styles.filterBar}>
        {FILTERS.map(f => {
          const isActive = activeFilter === f;
          const badge = f === 'All' ? unreadCount : f === 'Admin' ? unreadAdmin : f === 'Teachers' ? unreadTeacher : unreadParent;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterTab, isActive && styles.filterTabActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>{f}</Text>
              {badge > 0 && (
                <View style={[styles.filterBadge, isActive && styles.filterBadgeActive]}>
                  <Text style={[styles.filterBadgeText, isActive && styles.filterBadgeTextActive]}>{badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── List ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Bell size={wp('10%')} color="#D1FAE5" />
            </View>
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptySubtitle}>You're all caught up!</Text>
          </View>
        )}

        {filtered.map(n => {
          const accentColor = n.type === 'admin' ? '#059669' : n.type === 'teacher' ? '#F59E0B' : '#3B82F6';
          const accentBg    = n.type === 'admin' ? '#D1FAE5' : n.type === 'teacher' ? '#FEF3C7' : '#DBEAFE';
          const SenderIcon  = n.type === 'admin' ? Shield : n.type === 'teacher' ? GraduationCap : User;
          const typeLabel   = n.type === 'admin' ? 'Admin' : n.type === 'teacher' ? 'Teacher' : 'Parent';
          return (
            <TouchableOpacity key={n.id} activeOpacity={0.85} onPress={() => openThread(n)}>
              <View style={[styles.notifCard, !n.read && styles.notifCardUnread, { borderLeftColor: accentColor }]}>
                {!n.read && <View style={[styles.unreadDot, { backgroundColor: accentColor }]} />}

                <View style={[styles.senderAvatar, { backgroundColor: accentBg }]}>
                  <SenderIcon size={wp('5%')} color={accentColor} />
                </View>

                <View style={styles.notifContent}>
                  <View style={styles.notifTopRow}>
                    <Text style={[styles.senderName, !n.read && styles.senderNameUnread]} numberOfLines={1}>
                      {n.senderName}
                    </Text>
                    <View style={styles.notifTopRight}>
                      <Text style={styles.notifTime}>{n.time}</Text>
                      {n.replies.length > 0 && (
                        <View style={styles.repliedBadge}>
                          <Reply size={wp('2.8%')} color="#059669" />
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={[styles.typePill, { backgroundColor: accentBg }]}>
                    <Text style={[styles.typePillText, { color: accentColor }]}>{typeLabel}</Text>
                  </View>

                  <Text style={[styles.notifSubject, !n.read && styles.notifSubjectUnread]} numberOfLines={1}>
                    {n.subject}
                  </Text>
                  <Text style={styles.notifPreview} numberOfLines={2}>{n.message}</Text>
                </View>

                <ChevronRight size={wp('4%')} color="#D1D5DB" />
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  headerIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },
  markAllBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },

  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp('3%'), paddingVertical: hp('1.5%'),
  },
  statItem:     { flex: 1, alignItems: 'center', gap: hp('0.2%'), position: 'relative' },
  statIconWrap: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
    marginBottom: hp('0.2%'),
  },
  statNum:   { fontSize: wp('4.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel: { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.8)' },
  statUnreadBadge: {
    position: 'absolute', top: 0, right: wp('10%'),
    backgroundColor: '#EF4444', borderRadius: wp('3%'),
    paddingHorizontal: wp('1.5%'), minWidth: wp('4.5%'), alignItems: 'center',
    borderWidth: 1.5, borderColor: '#047857',
  },
  statUnreadText: { fontSize: wp('2.5%'), fontWeight: '800', color: '#FFFFFF' },
  statDivider:    { position: 'absolute', right: 0, top: '10%', width: 1, height: '80%', backgroundColor: 'rgba(255,255,255,0.3)' },

  filterBar: {
    flexDirection: 'row', backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  filterTab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('1.5%'), paddingVertical: hp('1.5%'),
    borderBottomWidth: 2.5, borderBottomColor: 'transparent',
  },
  filterTabActive:     { borderBottomColor: '#059669' },
  filterTabText:       { fontSize: wp('3.5%'), color: '#9CA3AF', fontWeight: '600' },
  filterTabTextActive: { color: '#059669', fontWeight: '700' },
  filterBadge: {
    backgroundColor: '#F3F4F6', borderRadius: wp('3%'),
    paddingHorizontal: wp('1.8%'), minWidth: wp('5%'), alignItems: 'center',
  },
  filterBadgeActive:     { backgroundColor: '#D1FAE5' },
  filterBadgeText:       { fontSize: wp('2.8%'), color: '#6B7280', fontWeight: '700' },
  filterBadgeTextActive: { color: '#059669' },

  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2%'), gap: hp('1.2%') },

  notifCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: wp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingVertical: hp('1.8%'), paddingHorizontal: wp('4%'),
    borderLeftWidth: 4, position: 'relative',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  notifCardUnread: { backgroundColor: '#FAFFFE', shadowOpacity: 0.1, elevation: 3 },
  unreadDot: {
    position: 'absolute', top: hp('1.5%'), right: wp('12%'),
    width: wp('2%'), height: wp('2%'), borderRadius: wp('1%'),
  },
  senderAvatar: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    justifyContent: 'center', alignItems: 'center', flexShrink: 0, marginTop: hp('0.3%'),
  },
  notifContent:        { flex: 1, gap: hp('0.35%') },
  notifTopRow:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  senderName:          { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151', flex: 1 },
  senderNameUnread:    { fontWeight: '800', color: '#111827' },
  notifTopRight:       { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  notifTime:           { fontSize: wp('2.8%'), color: '#9CA3AF' },
  repliedBadge: {
    width: wp('5.5%'), height: wp('5.5%'), borderRadius: wp('2.75%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
  },
  typePill:            { alignSelf: 'flex-start', paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('2%') },
  typePillText:        { fontSize: wp('2.6%'), fontWeight: '700' },
  notifSubject:        { fontSize: wp('3.5%'), fontWeight: '600', color: '#374151' },
  notifSubjectUnread:  { fontWeight: '800', color: '#111827' },
  notifPreview:        { fontSize: wp('3.2%'), color: '#9CA3AF', lineHeight: wp('4.8%') },

  emptyState: { alignItems: 'center', paddingVertical: hp('8%'), gap: hp('1.5%') },
  emptyIconWrap: {
    width: wp('20%'), height: wp('20%'), borderRadius: wp('10%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center', marginBottom: hp('1%'),
  },
  emptyTitle:    { fontSize: wp('4.5%'), fontWeight: '700', color: '#374151' },
  emptySubtitle: { fontSize: wp('3.5%'), color: '#9CA3AF' },
});
