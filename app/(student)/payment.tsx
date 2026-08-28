import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Smartphone,
  ShieldCheck, Wallet, Lock,
} from 'lucide-react-native';
import { markDayPaid, type DayKey } from '../../data/feedingFee';

type Method = 'mtn' | 'vodafone' | 'airteltigo';

const DAY_FULL: Record<string, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday',
};

const METHODS: { id: Method; label: string; sub: string; icon: any; color: string; bg: string }[] = [
  { id: 'mtn',        label: 'MTN Mobile Money', sub: 'Pay with MoMo',           icon: Smartphone, color: '#FBBF24', bg: '#FEF3C7' },
  { id: 'vodafone',   label: 'Vodafone Cash',    sub: 'Pay with Vodafone Cash',  icon: Smartphone, color: '#DC2626', bg: '#FEE2E2' },
  { id: 'airteltigo', label: 'AirtelTigo Money', sub: 'Pay with AT Money',       icon: Smartphone, color: '#3B82F6', bg: '#DBEAFE' },
];

function formatCedis(amount: number): string {
  return `GH₵ ${Number(amount).toFixed(2)}`;
}

export default function PaymentScreen() {
  const params = useLocalSearchParams<{
    day?: string;
    amount?: string;
    purpose?: string;
    returnTo?: string;
  }>();

  const day = (params.day ?? 'Fri') as DayKey;
  const amount = Number(params.amount ?? 30);
  const purpose = params.purpose ?? 'Feeding Fee';
  const returnTo = params.returnTo ?? '/(student)/catering';

  const [method, setMethod] = useState<Method>('mtn');
  const [momoNumber, setMomoNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  const selectedMethod = METHODS.find(m => m.id === method)!;

  const validate = (): string | null => {
    if (!/^[0-9]{10}$/.test(momoNumber.trim())) return 'Enter a valid 10-digit mobile number.';
    return null;
  };

  const handlePay = () => {
    const err = validate();
    if (err) {
      Alert.alert('Check details', err);
      return;
    }
    setProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      const receipt = markDayPaid(day, selectedMethod.label);
      setProcessing(false);
      Alert.alert(
        'Payment Successful',
        `${purpose} for ${DAY_FULL[day] ?? day} has been paid.\n\nAmount: ${formatCedis(amount)}\nMethod: ${selectedMethod.label}\nReference: ${receipt.reference}`,
        [{ text: 'Done', onPress: () => router.push(returnTo as any) }],
      );
    }, 1600);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <LinearGradient colors={['#1F2937', '#111827'] as const} style={styles.header}>
          <View style={styles.headerTopRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Secure Payment</Text>
              <View style={styles.secureRow}>
                <ShieldCheck size={wp('3.5%')} color="#10B981" />
                <Text style={styles.secureText}>Encrypted · Verified</Text>
              </View>
            </View>
          </View>

          {/* Amount summary */}
          <View style={styles.amountCard}>
            <View style={styles.amountIconWrap}>
              <Wallet size={wp('6%')} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.amountLabel}>{purpose} · {DAY_FULL[day] ?? day}</Text>
              <Text style={styles.amountValue}>{formatCedis(amount)}</Text>
              <Text style={styles.amountSub}>School Dining Hall · Lunch</Text>
            </View>
          </View>
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionTitle}>Choose payment method</Text>

          {METHODS.map(m => {
            const selected = method === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                activeOpacity={0.85}
                style={[styles.methodRow, selected && { borderColor: m.color, backgroundColor: `${m.color}10` }]}
                onPress={() => setMethod(m.id)}
              >
                <View style={[styles.methodIcon, { backgroundColor: m.bg }]}>
                  <m.icon size={wp('5.5%')} color={m.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.methodLabel}>{m.label}</Text>
                  <Text style={styles.methodSub}>{m.sub}</Text>
                </View>
                <View style={[styles.radioOuter, selected && { borderColor: m.color }]}>
                  {selected && <View style={[styles.radioInner, { backgroundColor: m.color }]} />}
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Mobile-money number field */}
          <Text style={styles.sectionTitle}>Mobile money number</Text>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Registered mobile number</Text>
            <TextInput
              style={styles.input}
              value={momoNumber}
              onChangeText={t => setMomoNumber(t.replace(/[^0-9]/g, ''))}
              placeholder="0241234567"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              maxLength={10}
            />
            <Text style={styles.fieldHelp}>
              You'll receive a prompt on your phone to authorize {formatCedis(amount)}.
            </Text>
          </View>

          {/* Total */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total to pay</Text>
            <Text style={styles.totalValue}>{formatCedis(amount)}</Text>
          </View>

          {/* Pay button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handlePay}
            disabled={processing}
            style={processing ? { opacity: 0.7 } : undefined}
          >
            <LinearGradient
              colors={['#10B981', '#059669'] as const}
              style={styles.payBtn}
            >
              {processing
                ? <ActivityIndicator color="#FFFFFF" />
                : <Lock size={wp('4.5%')} color="#FFFFFF" />}
              <Text style={styles.payBtnText}>
                {processing ? 'Processing…' : `Pay ${formatCedis(amount)} securely`}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Trust footer */}
          <View style={styles.trustRow}>
            <ShieldCheck size={wp('4%')} color="#10B981" />
            <Text style={styles.trustText}>
              Your payment details are encrypted end-to-end. Powered by EduManage Secure Payments.
            </Text>
          </View>

          <View style={{ height: hp('4%') }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  backBtn: {
    width: wp('9%'),
    height: wp('9%'),
    borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('1.5%'), paddingBottom: hp('3%') },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2%') },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: 'bold' },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), marginTop: hp('0.3%') },
  secureText: { fontSize: wp('3%'), color: '#10B981', fontWeight: '600' },

  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('3%'),
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: wp('3%'),
    padding: hp('1.8%'),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  amountIconWrap: {
    width: wp('12%'),
    height: wp('12%'),
    borderRadius: wp('3%'),
    backgroundColor: 'rgba(16,185,129,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  amountLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: '700' },
  amountValue: { fontSize: wp('7%'), color: '#FFFFFF', fontWeight: 'bold', marginTop: hp('0.2%') },
  amountSub: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.7)', marginTop: hp('0.2%') },

  scroll: { padding: wp('4%'), gap: hp('1%') },

  sectionTitle: {
    fontSize: wp('3.2%'),
    color: '#6B7280',
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: hp('1%'),
    marginBottom: hp('0.5%'),
  },

  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('3%'),
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    borderRadius: wp('3%'),
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    marginBottom: hp('1%'),
  },
  methodIcon: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('3%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  methodLabel: { fontSize: wp('4%'), color: '#111827', fontWeight: '700' },
  methodSub: { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.2%') },
  radioOuter: {
    width: wp('5.5%'),
    height: wp('5.5%'),
    borderRadius: wp('2.75%'),
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: { width: wp('2.8%'), height: wp('2.8%'), borderRadius: wp('1.4%') },

  fieldGroup: {
    backgroundColor: '#FFFFFF',
    padding: hp('2%'),
    borderRadius: wp('3%'),
    gap: hp('1%'),
    marginBottom: hp('1%'),
  },
  fieldLabel: { fontSize: wp('3.4%'), color: '#374151', fontWeight: '600' },
  fieldHelp: { fontSize: wp('3%'), color: '#6B7280', fontStyle: 'italic' },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: wp('2.5%'),
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('1.2%'),
    fontSize: wp('4%'),
    color: '#111827',
    backgroundColor: '#FAFAFA',
  },
  cardRow: { flexDirection: 'row', gap: wp('2.5%') },

  bankInfo: {
    backgroundColor: '#F0FDF4',
    padding: hp('1.5%'),
    borderRadius: wp('2.5%'),
    gap: hp('0.4%'),
    marginBottom: hp('1%'),
  },
  bankBankName: { fontSize: wp('3.6%'), color: '#065F46', fontWeight: '700' },
  bankAccount: { fontSize: wp('5%'), color: '#065F46', fontWeight: 'bold', letterSpacing: 1 },
  bankNote: { fontSize: wp('3.1%'), color: '#065F46', lineHeight: wp('4.5%') },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.8%'),
    borderRadius: wp('3%'),
    marginTop: hp('1%'),
  },
  totalLabel: { fontSize: wp('3.8%'), color: '#374151', fontWeight: '600' },
  totalValue: { fontSize: wp('5.5%'), color: '#059669', fontWeight: 'bold' },

  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp('2%'),
    paddingVertical: hp('2%'),
    borderRadius: wp('3.5%'),
    marginTop: hp('1.5%'),
  },
  payBtnText: { fontSize: wp('4.3%'), color: '#FFFFFF', fontWeight: 'bold' },

  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2%'),
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('1.2%'),
    marginTop: hp('1%'),
  },
  trustText: { flex: 1, fontSize: wp('3%'), color: '#6B7280', lineHeight: wp('4.5%') },
});
