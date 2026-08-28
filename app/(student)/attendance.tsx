import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, CheckCircle2, XCircle, Clock, CalendarDays, TrendingUp,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

type DayStatus = 'present' | 'absent' | 'late' | 'weekend' | 'none';

const MONTHS = ['April', 'March', 'February'];

const monthData: Record<string, Record<number, DayStatus>> = {
  April: {
    1: 'present',  2: 'present',  3: 'late',     4: 'present',  5: 'weekend', 6: 'weekend',
    7: 'present',  8: 'present',  9: 'present',  10: 'absent',  11: 'present',12: 'weekend', 13: 'weekend',
    14: 'present', 15: 'present', 16: 'late',    17: 'present', 18: 'present',19: 'weekend', 20: 'weekend',
    21: 'present', 22: 'present', 23: 'present', 24: 'present', 25: 'present',26: 'weekend', 27: 'weekend',
    28: 'present', 29: 'present', 30: 'present',
  },
  March: {
    1: 'weekend', 2: 'weekend', 3: 'present', 4: 'present', 5: 'present', 6: 'late', 7: 'present', 8: 'weekend', 9: 'weekend',
    10: 'present', 11: 'present', 12: 'absent', 13: 'present', 14: 'present', 15: 'weekend', 16: 'weekend',
    17: 'present', 18: 'present', 19: 'present', 20: 'present', 21: 'present', 22: 'weekend', 23: 'weekend',
    24: 'present', 25: 'present', 26: 'present', 27: 'late', 28: 'present', 29: 'weekend', 30: 'weekend', 31: 'present',
  },
  February: {
    1: 'weekend', 2: 'weekend', 3: 'present', 4: 'present', 5: 'present', 6: 'present', 7: 'present', 8: 'weekend', 9: 'weekend',
    10: 'present', 11: 'absent', 12: 'present', 13: 'present', 14: 'present', 15: 'weekend', 16: 'weekend',
    17: 'present', 18: 'present', 19: 'late', 20: 'present', 21: 'present', 22: 'weekend', 23: 'weekend',
    24: 'present', 25: 'present', 26: 'present', 27: 'present', 28: 'present',
  },
};

const recentAbsences = [
  { date: 'Apr 10, 2025', reason: 'Medical appointment',          excused: true  },
  { date: 'Mar 12, 2025', reason: 'Family emergency',             excused: true  },
  { date: 'Feb 11, 2025', reason: 'Unexcused absence',            excused: false },
];

const statusConfig: Record<DayStatus, { bg: string; text: string }> = {
  present: { bg: '#D1FAE5', text: '#059669' },
  absent:  { bg: '#FEE2E2', text: '#DC2626' },
  late:    { bg: '#FEF3C7', text: '#D97706' },
  weekend: { bg: '#F3F4F6', text: '#9CA3AF' },
  none:    { bg: '#FFFFFF', text: '#9CA3AF' },
};

function countStatus(month: Record<number, DayStatus>, status: DayStatus) {
  return Object.values(month).filter(s => s === status).length;
}

export default function AttendanceScreen() {
  const [activeMonth, setActiveMonth] = useState('April');
  const data = monthData[activeMonth] ?? {};
  const days = Object.keys(data).map(Number).sort((a, b) => a - b);

  const present = countStatus(data, 'present');
  const absent  = countStatus(data, 'absent');
  const late    = countStatus(data, 'late');
  const schoolDays = present + absent + late;
  const percentage = schoolDays > 0 ? Math.round((present / schoolDays) * 100) : 0;

  // Build calendar grid: pad start so day-of-week alignment isn't required; we just show days in 7-col rows
  const weeks: (number | null)[][] = [];
  let current: (number | null)[] = [];
  days.forEach(d => {
    current.push(d);
    if (current.length === 7) {
      weeks.push(current);
      current = [];
    }
  });
  if (current.length > 0) {
    while (current.length < 7) current.push(null);
    weeks.push(current);
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>My Attendance</Text>
            <Text style={styles.headerSub}>Track your school attendance</Text>
          </View>
        </View>

        {/* Percentage ring + summary */}
        <View style={styles.summaryWrap}>
          <View style={styles.percentageBlock}>
            <Text style={styles.percentageValue}>{percentage}%</Text>
            <Text style={styles.percentageLabel}>This month</Text>
          </View>
          <View style={styles.summaryStats}>
            <View style={styles.statRow}>
              <View style={[styles.statDot, { backgroundColor: '#86EFAC' }]} />
              <Text style={styles.statText}>{present} Present</Text>
            </View>
            <View style={styles.statRow}>
              <View style={[styles.statDot, { backgroundColor: '#FCA5A5' }]} />
              <Text style={styles.statText}>{absent} Absent</Text>
            </View>
            <View style={styles.statRow}>
              <View style={[styles.statDot, { backgroundColor: '#FCD34D' }]} />
              <Text style={styles.statText}>{late} Late</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Month picker */}
      <View style={styles.monthRow}>
        {MONTHS.map(m => (
          <TouchableOpacity
            key={m}
            style={[styles.monthChip, activeMonth === m && styles.monthChipActive]}
            onPress={() => setActiveMonth(m)}
          >
            <Text style={[styles.monthChipText, activeMonth === m && styles.monthChipTextActive]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Calendar */}
        <Card style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <CalendarDays size={wp('5%')} color="#8B5CF6" />
            <Text style={styles.calendarTitle}>{activeMonth} 2025</Text>
          </View>
          <View style={styles.calendarGrid}>
            {weeks.map((week, wi) => (
              <View key={wi} style={styles.calendarRow}>
                {week.map((d, di) => {
                  if (d === null) return <View key={di} style={styles.dayCell} />;
                  const status = data[d];
                  const cfg = statusConfig[status];
                  return (
                    <View
                      key={di}
                      style={[styles.dayCell, { backgroundColor: cfg.bg }]}
                    >
                      <Text style={[styles.dayText, { color: cfg.text }]}>{d}</Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>

          {/* Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#D1FAE5' }]} />
              <Text style={styles.legendText}>Present</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FEE2E2' }]} />
              <Text style={styles.legendText}>Absent</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FEF3C7' }]} />
              <Text style={styles.legendText}>Late</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F3F4F6' }]} />
              <Text style={styles.legendText}>Weekend</Text>
            </View>
          </View>
        </Card>

        {/* Stat tiles */}
        <View style={styles.statTilesRow}>
          <Card style={styles.statTile}>
            <View style={[styles.statTileIcon, { backgroundColor: '#D1FAE5' }]}>
              <CheckCircle2 size={wp('5%')} color="#059669" />
            </View>
            <Text style={[styles.statTileValue, { color: '#059669' }]}>{present}</Text>
            <Text style={styles.statTileLabel}>Present Days</Text>
          </Card>
          <Card style={styles.statTile}>
            <View style={[styles.statTileIcon, { backgroundColor: '#FEE2E2' }]}>
              <XCircle size={wp('5%')} color="#DC2626" />
            </View>
            <Text style={[styles.statTileValue, { color: '#DC2626' }]}>{absent}</Text>
            <Text style={styles.statTileLabel}>Absences</Text>
          </Card>
          <Card style={styles.statTile}>
            <View style={[styles.statTileIcon, { backgroundColor: '#FEF3C7' }]}>
              <Clock size={wp('5%')} color="#D97706" />
            </View>
            <Text style={[styles.statTileValue, { color: '#D97706' }]}>{late}</Text>
            <Text style={styles.statTileLabel}>Late Marks</Text>
          </Card>
        </View>

        {/* Term overview */}
        <Card style={styles.termCard}>
          <View style={styles.termHeader}>
            <TrendingUp size={wp('5%')} color="#10B981" />
            <Text style={styles.termTitle}>Term Performance</Text>
          </View>
          <Text style={styles.termText}>
            You've maintained a strong attendance rate of <Text style={{ fontWeight: '700', color: '#059669' }}>{percentage}%</Text> this month.
            {percentage >= 90 ? ' Keep it up — you\'re on track for the attendance award.' : ' Aim for 90% or above this term.'}
          </Text>
        </Card>

        {/* Recent absences */}
        <Text style={styles.sectionTitle}>Recent Absences</Text>
        {recentAbsences.map((a, i) => (
          <Card key={i} style={styles.absenceCard}>
            <View style={[styles.absenceIcon, { backgroundColor: a.excused ? '#DBEAFE' : '#FEE2E2' }]}>
              <XCircle size={wp('5%')} color={a.excused ? '#2563EB' : '#DC2626'} />
            </View>
            <View style={styles.absenceBody}>
              <Text style={styles.absenceDate}>{a.date}</Text>
              <Text style={styles.absenceReason}>{a.reason}</Text>
            </View>
            <View style={[styles.absenceBadge, { backgroundColor: a.excused ? '#DBEAFE' : '#FEE2E2' }]}>
              <Text style={[styles.absenceBadgeText, { color: a.excused ? '#2563EB' : '#DC2626' }]}>
                {a.excused ? 'Excused' : 'Unexcused'}
              </Text>
            </View>
          </Card>
        ))}

        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  backBtn: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2%') },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3.4%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },

  summaryWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('4%') },
  percentageBlock: {
    width: wp('25%'),
    height: wp('25%'),
    borderRadius: wp('12.5%'),
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  percentageValue: { fontSize: wp('6.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  percentageLabel: { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.85)' },

  summaryStats: { flex: 1, gap: hp('0.8%') },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  statDot: { width: wp('3%'), height: wp('3%'), borderRadius: wp('1.5%') },
  statText: { fontSize: wp('3.6%'), color: '#FFFFFF', fontWeight: '600' },

  monthRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    gap: wp('2%'),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  monthChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: hp('0.9%'),
    borderRadius: wp('5%'),
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  monthChipActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
  monthChipText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  monthChipTextActive: { color: '#FFFFFF' },

  content: { padding: wp('4%'), gap: hp('1.5%') },

  calendarCard: { padding: hp('2%'), borderRadius: wp('4%') },
  calendarHeader: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('1.5%') },
  calendarTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  calendarGrid: { gap: hp('0.6%') },
  calendarRow: { flexDirection: 'row', gap: wp('1.2%') },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: wp('2%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: { fontSize: wp('3.2%'), fontWeight: '600' },

  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: hp('1.5%'),
    paddingTop: hp('1.5%'),
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    flexWrap: 'wrap',
    gap: hp('0.5%'),
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  legendDot: { width: wp('3%'), height: wp('3%'), borderRadius: wp('1.5%') },
  legendText: { fontSize: wp('3%'), color: '#6B7280' },

  statTilesRow: { flexDirection: 'row', gap: wp('3%') },
  statTile: { flex: 1, alignItems: 'center', paddingVertical: hp('1.5%'), gap: hp('0.4%') },
  statTileIcon: {
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: wp('5%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('0.4%'),
  },
  statTileValue: { fontSize: wp('5%'), fontWeight: 'bold' },
  statTileLabel: { fontSize: wp('3%'), color: '#6B7280' },

  termCard: { padding: hp('2%'), borderRadius: wp('4%'), backgroundColor: '#F0FDF4' },
  termHeader: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.8%') },
  termTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  termText: { fontSize: wp('3.4%'), color: '#374151', lineHeight: wp('5%') },

  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginTop: hp('1%') },

  absenceCard: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), padding: hp('1.5%') },
  absenceIcon: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('3%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  absenceBody: { flex: 1 },
  absenceDate: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937' },
  absenceReason: { fontSize: wp('3.3%'), color: '#6B7280', marginTop: hp('0.2%') },
  absenceBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  absenceBadgeText: { fontSize: wp('3%'), fontWeight: '700' },
});
