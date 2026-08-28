import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, UtensilsCrossed, Clock, MapPin,
  CheckCircle2, XCircle, Wallet, Leaf, AlertCircle,
} from 'lucide-react-native';
import { getPaidDays, subscribe, DAILY_FEE as STORE_FEE } from '../../data/feedingFee';

type Lunch = {
  title: string;
  items: string[];
  calories: number;
  tags: ('Vegetarian' | 'Halal' | 'Contains nuts' | 'Contains fish' | 'Contains gluten')[];
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
type DayKey = typeof DAYS[number];
const DAY_FULL: Record<DayKey, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday',
};

const LUNCH_TIME = '12:30 PM';
const LUNCH_LOCATION = 'School Dining Hall';
const DAILY_FEE = STORE_FEE;

const menu: Record<DayKey, Lunch> = {
  Mon: { title: 'Jollof Rice with Chicken',         items: ['Jollof rice', 'Grilled chicken', 'Coleslaw', 'Fried plantain'],          calories: 720, tags: ['Halal'] },
  Tue: { title: 'Banku with Okro Stew',             items: ['Banku', 'Okro stew', 'Tilapia / mackerel', 'Pepper'],                     calories: 690, tags: ['Contains fish', 'Halal'] },
  Wed: { title: 'Waakye with Stew',                 items: ['Waakye (rice & beans)', 'Tomato stew', 'Boiled egg', 'Gari', 'Shito'],   calories: 730, tags: ['Halal'] },
  Thu: { title: 'Fufu with Light Soup',             items: ['Fufu (cassava & plantain)', 'Light soup', 'Goat meat / chicken'],         calories: 760, tags: ['Halal'] },
  Fri: { title: 'Red Red with Fried Plantain',      items: ['Red red (beans stew)', 'Fried plantain', 'Gari', 'Boiled egg'],           calories: 680, tags: ['Vegetarian'] },
};

const TAG_COLOR: Record<string, string> = {
  'Vegetarian':      '#10B981',
  'Halal':           '#3B82F6',
  'Contains nuts':   '#F59E0B',
  'Contains fish':   '#0EA5E9',
  'Contains gluten': '#A855F7',
};

function getTodayKey(): DayKey {
  const idx = new Date().getDay();
  return idx >= 1 && idx <= 5 ? DAYS[idx - 1] : 'Mon';
}

function formatCedis(amount: number): string {
  return `GH₵ ${amount.toFixed(2)}`;
}

export default function CateringScreen() {
  const today = getTodayKey();
  const [activeDay, setActiveDay] = useState<DayKey>(today);
  const [paidDays, setPaidDays] = useState(getPaidDays());

  const refresh = useCallback(() => setPaidDays(getPaidDays()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const lunch = menu[activeDay];
  const isPaid = paidDays[activeDay];

  const totalPaid = DAYS.filter(d => paidDays[d]).length * DAILY_FEE;
  const weekTotal = DAYS.length * DAILY_FEE;
  const fullyPaid = totalPaid === weekTotal;

  const goToPayment = (day: DayKey) => {
    router.push({
      pathname: '/(student)/payment',
      params: {
        day,
        amount: String(DAILY_FEE),
        purpose: 'Feeding Fee',
        returnTo: '/(student)/catering',
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#34D399', '#059669'] as const} style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Catering</Text>
            <Text style={styles.headerSub}>Weekly lunch menu</Text>
          </View>

          <View style={{ flex: 1 }} />

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(student)/messages')}
          >
            <Mail size={wp('6%')} color="#FFFFFF" />
            <View style={styles.mailBadge}>
              <Text style={styles.mailBadgeText}>1</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Fee summary */}
        <View style={styles.feeCard}>
          <View style={styles.feeIconWrap}>
            <Wallet size={wp('6%')} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.feeLabel}>Feeding Fee · This Week</Text>
            <Text style={styles.feeAmount}>{formatCedis(totalPaid)}</Text>
            <Text style={styles.feeSub}>
              {fullyPaid
                ? 'Fully paid for the week'
                : `Paid for ${DAYS.filter(d => paidDays[d]).length} of ${DAYS.length} days · ${formatCedis(weekTotal - totalPaid)} outstanding`}
            </Text>
          </View>
          <View style={[styles.statusPill, fullyPaid ? styles.statusPaid : styles.statusPartial]}>
            <Text style={styles.statusPillText}>{fullyPaid ? 'PAID' : 'PARTIAL'}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Day selector with paid dots */}
      <View style={styles.dayStrip}>
        {DAYS.map(d => (
          <TouchableOpacity
            key={d}
            style={[styles.dayBtn, activeDay === d && styles.dayBtnActive]}
            onPress={() => setActiveDay(d)}
          >
            <Text style={[styles.dayBtnText, activeDay === d && styles.dayBtnTextActive]}>{d}</Text>
            <View style={[
              styles.payDot,
              { backgroundColor: paidDays[d] ? '#10B981' : '#EF4444' },
              activeDay === d && { borderColor: '#FFFFFF', borderWidth: 1 },
            ]} />
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Lunch card */}
        <View style={[styles.lunchCard, !isPaid && styles.lunchCardLocked]}>
          {/* Day & status */}
          <View style={styles.lunchTopRow}>
            <View style={styles.lunchIconWrap}>
              <UtensilsCrossed size={wp('6%')} color="#DC2626" />
            </View>
            <View style={styles.lunchHeaderText}>
              <Text style={styles.lunchDay}>{DAY_FULL[activeDay]}</Text>
              <View style={styles.metaRow}>
                <Clock size={wp('3.3%')} color="#9CA3AF" />
                <Text style={styles.metaText}>{LUNCH_TIME}</Text>
                <MapPin size={wp('3.3%')} color="#9CA3AF" />
                <Text style={styles.metaText}>{LUNCH_LOCATION}</Text>
              </View>
            </View>
            <View style={[styles.paymentBadge, isPaid ? styles.paymentBadgePaid : styles.paymentBadgeUnpaid]}>
              {isPaid
                ? <CheckCircle2 size={wp('3.8%')} color="#FFFFFF" />
                : <XCircle size={wp('3.8%')} color="#FFFFFF" />}
              <Text style={styles.paymentBadgeText}>{isPaid ? 'PAID' : 'NOT PAID'}</Text>
            </View>
          </View>

          {/* Dish */}
          <Text style={styles.dishTitle}>{lunch.title}</Text>

          {/* Items */}
          <View style={styles.itemsList}>
            {lunch.items.map((item, idx) => (
              <View key={idx} style={styles.itemRow}>
                <View style={styles.itemBullet} />
                <Text style={styles.itemText}>{item}</Text>
              </View>
            ))}
          </View>

          {/* Tags */}
          <View style={styles.tagRow}>
            {lunch.tags.map((t, idx) => {
              const isAllergy = t.startsWith('Contains');
              return (
                <View
                  key={idx}
                  style={[
                    styles.tag,
                    { backgroundColor: `${TAG_COLOR[t]}18`, borderColor: `${TAG_COLOR[t]}40` },
                  ]}
                >
                  {isAllergy
                    ? <AlertCircle size={wp('3%')} color={TAG_COLOR[t]} />
                    : <Leaf size={wp('3%')} color={TAG_COLOR[t]} />}
                  <Text style={[styles.tagText, { color: TAG_COLOR[t] }]}>{t}</Text>
                </View>
              );
            })}
            <View style={styles.calBadge}>
              <Text style={styles.calText}>{lunch.calories} kcal</Text>
            </View>
          </View>

          {/* Footer with cost */}
          <View style={styles.costRow}>
            <Text style={styles.costLabel}>Cost</Text>
            <Text style={styles.costValue}>{formatCedis(DAILY_FEE)}</Text>
          </View>

          {/* Action if not paid */}
          {!isPaid && (
            <TouchableOpacity
              style={styles.payBtn}
              activeOpacity={0.85}
              onPress={() => goToPayment(activeDay)}
            >
              <Wallet size={wp('4.5%')} color="#FFFFFF" />
              <Text style={styles.payBtnText}>Pay feeding fee for {DAY_FULL[activeDay]}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Note */}
        <View style={styles.noteBanner}>
          <AlertCircle size={wp('4%')} color="#059669" />
          <Text style={styles.noteText}>
            Lunch is the only daily meal served. Students who have paid the feeding fee for the day
            will be served. Inform the matron about any allergies or dietary needs.
          </Text>
        </View>

        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  backBtn: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('3%') },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: wp('4.5%'),
    height: wp('4.5%'),
    borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  feeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('3%'),
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1.5%'),
    marginTop: hp('2%'),
  },
  feeIconWrap: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  feeLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: '700' },
  feeAmount: { fontSize: wp('5.5%'), color: '#FFFFFF', fontWeight: 'bold', marginTop: hp('0.2%') },
  feeSub: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%') },

  statusPill: {
    paddingHorizontal: wp('2.5%'),
    paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'),
  },
  statusPaid: { backgroundColor: '#FFFFFF' },
  statusPartial: { backgroundColor: '#FCD34D' },
  statusPillText: { fontSize: wp('2.8%'), fontWeight: '800', color: '#059669', letterSpacing: 0.6 },

  dayStrip: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1.5%'),
    gap: wp('2%'),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dayBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: hp('0.9%'),
    borderRadius: wp('5%'),
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    position: 'relative',
  },
  dayBtnActive: { backgroundColor: '#059669', borderColor: '#059669' },
  dayBtnText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '600' },
  dayBtnTextActive: { color: '#FFFFFF' },
  payDot: {
    position: 'absolute',
    top: hp('0.5%'),
    right: wp('2%'),
    width: wp('1.8%'),
    height: wp('1.8%'),
    borderRadius: wp('0.9%'),
  },

  scroll: { padding: wp('4%'), gap: hp('1.5%') },

  lunchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    padding: hp('2%'),
    gap: hp('1.2%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  lunchCardLocked: { backgroundColor: '#FAFAFA' },

  lunchTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  lunchIconWrap: {
    width: wp('13%'),
    height: wp('13%'),
    borderRadius: wp('3.5%'),
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lunchHeaderText: { flex: 1, gap: hp('0.3%') },
  lunchDay: { fontSize: wp('5%'), color: '#111827', fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), flexWrap: 'wrap' },
  metaText: { fontSize: wp('3.2%'), color: '#6B7280', marginRight: wp('1.5%') },

  paymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1.2%'),
    paddingHorizontal: wp('2.5%'),
    paddingVertical: hp('0.5%'),
    borderRadius: wp('2%'),
  },
  paymentBadgePaid: { backgroundColor: '#10B981' },
  paymentBadgeUnpaid: { backgroundColor: '#EF4444' },
  paymentBadgeText: { fontSize: wp('2.8%'), color: '#FFFFFF', fontWeight: '800', letterSpacing: 0.5 },

  dishTitle: { fontSize: wp('4.8%'), fontWeight: '700', color: '#111827', marginTop: hp('0.5%') },

  itemsList: { gap: hp('0.5%') },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  itemBullet: { width: wp('1.6%'), height: wp('1.6%'), borderRadius: wp('0.8%'), backgroundColor: '#DC2626' },
  itemText: { flex: 1, fontSize: wp('3.6%'), color: '#374151' },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('1.5%'), marginTop: hp('0.3%') },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1%'),
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.3%'),
    borderRadius: wp('2%'),
    borderWidth: 1,
  },
  tagText: { fontSize: wp('2.8%'), fontWeight: '600' },
  calBadge: {
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.3%'),
    borderRadius: wp('2%'),
    backgroundColor: '#F3F4F6',
  },
  calText: { fontSize: wp('2.8%'), color: '#374151', fontWeight: '700' },

  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1.2%'),
    borderRadius: wp('2.5%'),
    marginTop: hp('0.5%'),
  },
  costLabel: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '600' },
  costValue: { fontSize: wp('4.5%'), color: '#111827', fontWeight: 'bold' },

  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp('2%'),
    backgroundColor: '#DC2626',
    paddingVertical: hp('1.5%'),
    borderRadius: wp('3%'),
    marginTop: hp('0.5%'),
  },
  payBtnText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },

  noteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2.5%'),
    backgroundColor: '#D1FAE5',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    borderRadius: wp('3%'),
    marginTop: hp('1%'),
  },
  noteText: { flex: 1, fontSize: wp('3.2%'), color: '#065F46', lineHeight: wp('4.5%') },
});
