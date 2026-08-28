import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, CreditCard, CheckCircle, X, ChevronRight, Smartphone, Banknote, Building2 } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import {
  getChildren, getActiveChild, setActiveChild, subscribe,
  type Child,
} from '../../data/childrenStore';

const methodColors: Record<string, { bg: string; text: string }> = {
  MoMo:     { bg: '#FEF3C7', text: '#92400E' },
  Cash:     { bg: '#D1FAE5', text: '#059669' },
  Transfer: { bg: '#EDE9FE', text: '#7C3AED' },
  Pending:  { bg: '#FEE2E2', text: '#DC2626' },
};

const paymentMethods = [
  { id: 'momo', icon: Smartphone, label: 'Mobile Money', sub: 'MTN, Vodafone, AirtelTigo', color: '#F59E0B', bg: '#FEF3C7' },
  { id: 'bank', icon: Building2,  label: 'Bank Transfer', sub: 'Direct bank deposit',      color: '#3B82F6', bg: '#DBEAFE' },
  { id: 'cash', icon: Banknote,   label: 'Cash Payment',  sub: 'Pay at the school office',  color: '#10B981', bg: '#D1FAE5' },
];

export default function FeesScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState(getChildren());
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setChild(getActiveChild());
    setPayModalVisible(false);
    setSelectedMethod(null);
  }, []);
  useEffect(() => subscribe(refresh), [refresh]);

  const paidPct = child.feesTotal > 0
    ? Math.min(100, Math.round((child.feesPaid / child.feesTotal) * 100))
    : 0;

  const handleConfirmPayment = () => {
    if (!selectedMethod) {
      Alert.alert('Select Payment Method', 'Please choose a payment method to continue.');
      return;
    }
    setPayModalVisible(false);
    const method = paymentMethods.find(m => m.id === selectedMethod);
    Alert.alert(
      'Payment Initiated',
      `Your payment of GHS ${child.feesOutstanding.toLocaleString()} for ${child.name} via ${method?.label} has been initiated. You will receive a confirmation shortly.`,
      [{ text: 'OK' }],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#DC2626', '#B91C1C'] as const} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(parent)')} activeOpacity={0.8}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerIconWrap}>
            <CreditCard size={wp('6%')} color="#FFFFFF" />
          </View>
          <Text style={styles.headerTitle}>Fee Management</Text>
          <Text style={styles.headerSub}>Academic Year 2025–2026</Text>

          {/* Child Switcher */}
          <View style={styles.switcherRow}>
            {children.map(c => (
              <TouchableOpacity
                key={c.id}
                style={[styles.switcherPill, child.id === c.id && styles.switcherPillActive]}
                onPress={() => setActiveChild(c.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.switcherText, child.id === c.id && styles.switcherTextActive]}>
                  {c.name.split(' ')[0]}  ·  {c.grade}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>

        {/* ── Summary Card ── */}
        <View style={styles.paddedSection}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>{child.name}'s Fee Summary</Text>
            <View style={styles.summaryRow}>
              {[
                { label: 'Total Fees',  value: child.feesTotal,       color: '#1F2937' },
                { label: 'Paid',        value: child.feesPaid,        color: '#10B981' },
                { label: 'Outstanding', value: child.feesOutstanding, color: child.feesOutstanding > 0 ? '#DC2626' : '#6B7280' },
              ].map((item, i) => (
                <View key={i} style={styles.summaryItem}>
                  <Text style={styles.summaryItemLabel}>{item.label}</Text>
                  <Text style={[styles.summaryItemValue, { color: item.color }]}>
                    GHS {item.value.toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${paidPct}%` as any }]} />
            </View>
            <Text style={styles.progressLabel}>{paidPct}% paid for the year</Text>

            {child.feesOutstanding > 0 ? (
              <TouchableOpacity style={styles.payNowBtn} onPress={() => { setSelectedMethod(null); setPayModalVisible(true); }} activeOpacity={0.85}>
                <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.payNowInner}>
                  <Text style={styles.payNowText}>Pay Now  ·  GHS {child.feesOutstanding.toLocaleString()}</Text>
                  <ChevronRight size={wp('4.5%')} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <View style={styles.allPaidBadge}>
                <CheckCircle size={wp('4%')} color="#059669" />
                <Text style={styles.allPaidText}>All fees paid. No outstanding balance.</Text>
              </View>
            )}
          </Card>
        </View>

        {/* ── Payment History ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment History</Text>
          <Card style={styles.historyCard}>
            {child.paymentHistory.map((p, i) => {
              const mc = methodColors[p.method] ?? { bg: '#F3F4F6', text: '#374151' };
              const isPending = p.status === 'Pending';
              return (
                <View key={p.id} style={[styles.receiptRow, i < child.paymentHistory.length - 1 && styles.receiptBorder]}>
                  <View style={[styles.receiptIconWrap, isPending && { backgroundColor: '#FEE2E2' }]}>
                    <CreditCard size={wp('4.5%')} color={isPending ? '#DC2626' : '#DC2626'} />
                  </View>
                  <View style={styles.receiptInfo}>
                    <Text style={styles.receiptDesc}>{p.description}</Text>
                    <Text style={styles.receiptDate}>{p.date || 'Not yet paid'}</Text>
                    <View style={styles.receiptBadges}>
                      {p.method ? (
                        <View style={[styles.methodBadge, { backgroundColor: mc.bg }]}>
                          <Text style={[styles.methodText, { color: mc.text }]}>{p.method}</Text>
                        </View>
                      ) : null}
                      <View style={[styles.statusBadge, isPending ? { backgroundColor: '#FEE2E2' } : { backgroundColor: '#D1FAE5' }]}>
                        <Text style={[styles.statusText, { color: isPending ? '#DC2626' : '#059669' }]}>{p.status}</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={[styles.receiptAmount, isPending && { color: '#DC2626' }]}>
                    GHS {p.amount.toLocaleString()}
                  </Text>
                </View>
              );
            })}
          </Card>
        </View>

      </ScrollView>

      {/* ── Payment Modal ── */}
      <Modal visible={payModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Choose Payment Method</Text>
                <Text style={styles.modalSub}>{child.name}  ·  GHS {child.feesOutstanding.toLocaleString()} due</Text>
              </View>
              <TouchableOpacity onPress={() => setPayModalVisible(false)} style={styles.modalCloseBtn}>
                <X size={wp('5%')} color="#6B7280" />
              </TouchableOpacity>
            </View>
            {paymentMethods.map(m => (
              <TouchableOpacity
                key={m.id}
                style={[styles.methodCard, selectedMethod === m.id && { borderColor: m.color, borderWidth: 2 }]}
                onPress={() => setSelectedMethod(m.id)}
                activeOpacity={0.85}
              >
                <View style={[styles.methodIconWrap, { backgroundColor: m.bg }]}>
                  <m.icon size={wp('5.5%')} color={m.color} />
                </View>
                <View style={styles.methodInfo}>
                  <Text style={styles.methodLabel}>{m.label}</Text>
                  <Text style={styles.methodSub}>{m.sub}</Text>
                </View>
                {selectedMethod === m.id && <CheckCircle size={wp('5%')} color={m.color} />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.confirmBtn, !selectedMethod && { opacity: 0.5 }]}
              onPress={handleConfirmPayment}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#DC2626', '#B91C1C']} style={styles.confirmBtnInner}>
                <Text style={styles.confirmBtnText}>Confirm Payment</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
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

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3.5%'), alignItems: 'center' },
  headerIconWrap: { width: wp('14%'), height: wp('14%'), borderRadius: wp('7%'), backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: hp('1%') },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%'), marginBottom: hp('1.5%') },

  switcherRow: { flexDirection: 'row', gap: wp('2%') },
  switcherPill: { paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'), borderRadius: wp('5%'), backgroundColor: 'rgba(255,255,255,0.2)' },
  switcherPillActive: { backgroundColor: '#FFFFFF' },
  switcherText: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.9)', fontWeight: '700' },
  switcherTextActive: { color: '#DC2626' },

  paddedSection: { paddingHorizontal: wp('4%'), marginTop: hp('2%'), marginBottom: hp('1%') },
  summaryCard: { padding: hp('2.5%') },
  summaryTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('2%') },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: hp('2%') },
  summaryItem: { alignItems: 'center' },
  summaryItemLabel: { fontSize: wp('3%'), color: '#6B7280', marginBottom: hp('0.3%') },
  summaryItemValue: { fontSize: wp('4.5%'), fontWeight: 'bold' },
  progressBg: { height: hp('1%'), backgroundColor: '#F3F4F6', borderRadius: wp('2%'), overflow: 'hidden', marginBottom: hp('0.5%') },
  progressFill: { height: '100%', backgroundColor: '#10B981', borderRadius: wp('2%') },
  progressLabel: { fontSize: wp('3%'), color: '#6B7280', marginBottom: hp('1.5%') },
  payNowBtn: { borderRadius: wp('3%'), overflow: 'hidden', marginTop: hp('0.5%') },
  payNowInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp('2%'), paddingVertical: hp('1.8%') },
  payNowText: { fontSize: wp('4%'), fontWeight: '700', color: '#FFFFFF' },
  allPaidBadge: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), backgroundColor: '#D1FAE5', padding: hp('1.5%'), borderRadius: wp('2.5%'), justifyContent: 'center' },
  allPaidText: { fontSize: wp('3.5%'), color: '#059669', fontWeight: '600' },

  section: { paddingHorizontal: wp('4%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },
  historyCard: { padding: 0, overflow: 'hidden' },
  receiptRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'), gap: wp('3%') },
  receiptBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  receiptIconWrap: { width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'), backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  receiptInfo: { flex: 1 },
  receiptDesc: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('0.2%') },
  receiptDate: { fontSize: wp('3%'), color: '#6B7280', marginBottom: hp('0.5%') },
  receiptBadges: { flexDirection: 'row', gap: wp('2%') },
  methodBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  methodText: { fontSize: wp('2.8%'), fontWeight: '600' },
  statusBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  statusText: { fontSize: wp('2.8%'), fontWeight: '600' },
  receiptAmount: { fontSize: wp('4%'), fontWeight: 'bold', color: '#1F2937', flexShrink: 0 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: wp('6%'), borderTopRightRadius: wp('6%'), paddingHorizontal: wp('5%'), paddingBottom: hp('4%'), paddingTop: hp('1.5%') },
  modalHandle: { width: wp('10%'), height: hp('0.5%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), alignSelf: 'center', marginBottom: hp('2%') },
  modalHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: hp('2.5%') },
  modalTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#1F2937' },
  modalSub: { fontSize: wp('3.5%'), color: '#6B7280', marginTop: hp('0.3%') },
  modalCloseBtn: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  methodCard: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), backgroundColor: '#F9FAFB', borderRadius: wp('3.5%'), padding: wp('4%'), marginBottom: hp('1.5%'), borderWidth: 1.5, borderColor: '#F3F4F6' },
  methodIconWrap: { width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'), justifyContent: 'center', alignItems: 'center' },
  methodInfo: { flex: 1 },
  methodLabel: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  methodSub: { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.2%') },
  confirmBtn: { borderRadius: wp('3.5%'), overflow: 'hidden', marginTop: hp('1%') },
  confirmBtnInner: { paddingVertical: hp('2%'), alignItems: 'center', justifyContent: 'center' },
  confirmBtnText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },
});
