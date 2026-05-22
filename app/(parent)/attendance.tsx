import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { CalendarCheck, CheckCircle, XCircle, Clock } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import {
  getChildren, getActiveChild, setActiveChild, subscribe,
  type Child,
} from '../../data/childrenStore';

const daysInMonth = 30;
const startDay = 2; // April 2026 starts on Tuesday
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_COLORS: Record<string, string | null> = {
  present: '#10B981',
  absent:  '#EF4444',
  late:    '#F59E0B',
  weekend: null,
  none:    null,
};

export default function ParentAttendanceScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState(getChildren());

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const cells: (number | null)[] = [
    ...Array(startDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const present = Object.values(child.attendanceData).filter(v => v === 'present').length;
  const absent  = Object.values(child.attendanceData).filter(v => v === 'absent').length;
  const late    = Object.values(child.attendanceData).filter(v => v === 'late').length;
  const schoolDays = present + absent + late;
  const pct = schoolDays > 0 ? Math.round((present / schoolDays) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#DC2626', '#B91C1C'] as const} style={styles.header}>
          <View style={styles.headerIconWrap}>
            <CalendarCheck size={wp('6%')} color="#FFFFFF" />
          </View>
          <Text style={styles.headerTitle}>Attendance</Text>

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

          {/* Rate Badge */}
          <View style={styles.rateBadge}>
            <Text style={styles.rateValue}>{pct}%</Text>
            <Text style={styles.rateLabel}>Attendance Rate · April 2026</Text>
          </View>
        </LinearGradient>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          {[
            { icon: CheckCircle, value: present, label: 'Present', color: '#10B981', bg: '#D1FAE5' },
            { icon: XCircle,     value: absent,  label: 'Absent',  color: '#EF4444', bg: '#FEE2E2' },
            { icon: Clock,       value: late,    label: 'Late',    color: '#F59E0B', bg: '#FEF3C7' },
          ].map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <View style={[styles.statIconWrap, { backgroundColor: s.bg }]}>
                <s.icon size={wp('5%')} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* ── Calendar ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>April 2026</Text>
          <Card style={styles.calendarCard}>
            <View style={styles.calRow}>
              {DOW.map((d, i) => (
                <Text key={i} style={[styles.dowLabel, (i === 0 || i === 6) && { color: '#DC2626' }]}>{d}</Text>
              ))}
            </View>
            <View style={styles.calDivider} />
            {Array.from({ length: cells.length / 7 }, (_, w) => (
              <View key={w} style={styles.calRow}>
                {cells.slice(w * 7, w * 7 + 7).map((day, di) => {
                  if (!day) return <View key={di} style={styles.calCell} />;
                  const status = child.attendanceData[day] ?? 'none';
                  const dotColor = STATUS_COLORS[status];
                  const isWeekend = status === 'weekend';
                  return (
                    <View
                      key={di}
                      style={[styles.calCell, dotColor && { backgroundColor: dotColor + '22', borderRadius: wp('1.5%') }]}
                    >
                      <Text style={[
                        styles.dayNum,
                        isWeekend && { color: '#D1D5DB' },
                        dotColor && { color: dotColor, fontWeight: '700' },
                      ]}>
                        {day}
                      </Text>
                      {dotColor && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
                    </View>
                  );
                })}
              </View>
            ))}
            <View style={styles.legend}>
              {([['#10B981', 'Present'], ['#EF4444', 'Absent'], ['#F59E0B', 'Late']] as [string, string][]).map(([color, label]) => (
                <View key={label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: color }]} />
                  <Text style={styles.legendLabel}>{label}</Text>
                </View>
              ))}
            </View>
          </Card>
        </View>

        {/* ── Absence Details ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Absence Records</Text>
          {child.absences.length === 0 ? (
            <Card style={styles.emptyCard}>
              <CheckCircle size={wp('8%')} color="#10B981" />
              <Text style={styles.emptyText}>No absences this month!</Text>
            </Card>
          ) : (
            child.absences.map((a, i) => (
              <Card key={i} style={styles.absenceCard}>
                <View style={styles.absenceLeft}>
                  <View style={styles.absenceIconWrap}>
                    <XCircle size={wp('5%')} color="#EF4444" />
                  </View>
                  <View>
                    <Text style={styles.absenceDate}>{a.date}</Text>
                    <Text style={styles.absenceReason}>{a.reason}</Text>
                  </View>
                </View>
                <View style={styles.absentBadge}>
                  <Text style={styles.absentBadgeText}>Absent</Text>
                </View>
              </Card>
            ))
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEF2F2' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('4%'), alignItems: 'center' },
  headerIconWrap: {
    width: wp('14%'), height: wp('14%'), borderRadius: wp('7%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: hp('1%'),
  },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('1.5%') },

  switcherRow: { flexDirection: 'row', gap: wp('2%'), marginBottom: hp('1.5%') },
  switcherPill: { paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'), borderRadius: wp('5%'), backgroundColor: 'rgba(255,255,255,0.2)' },
  switcherPillActive: { backgroundColor: '#FFFFFF' },
  switcherText: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.9)', fontWeight: '700' },
  switcherTextActive: { color: '#DC2626' },

  rateBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: wp('8%'), paddingVertical: hp('1.5%'), borderRadius: wp('4%'), alignItems: 'center' },
  rateValue: { fontSize: wp('8%'), fontWeight: 'bold', color: '#FFFFFF' },
  rateLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  statsRow: { flexDirection: 'row', paddingHorizontal: wp('4%'), gap: wp('3%'), marginTop: -hp('2%'), marginBottom: hp('2%') },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: hp('1.8%'), gap: hp('0.3%') },
  statIconWrap: { width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'), justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.2%') },
  statValue: { fontSize: wp('5.5%'), fontWeight: 'bold' },
  statLabel: { fontSize: wp('3%'), color: '#6B7280' },

  section: { paddingHorizontal: wp('4%'), marginBottom: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },

  calendarCard: { padding: hp('2%') },
  calRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: hp('0.5%') },
  calDivider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: hp('1%') },
  dowLabel: { width: wp('12%'), textAlign: 'center', fontSize: wp('2.8%'), fontWeight: '700', color: '#9CA3AF' },
  calCell: { width: wp('12%'), alignItems: 'center', paddingVertical: hp('0.6%') },
  dayNum: { fontSize: wp('3.3%'), color: '#374151' },
  dot: { width: wp('1.5%'), height: wp('1.5%'), borderRadius: wp('0.75%'), marginTop: hp('0.2%') },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: wp('5%'), marginTop: hp('1.5%'), paddingTop: hp('1.5%'), borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  legendDot: { width: wp('2.5%'), height: wp('2.5%'), borderRadius: wp('1.25%') },
  legendLabel: { fontSize: wp('3%'), color: '#6B7280' },

  emptyCard: { alignItems: 'center', gap: hp('1%'), paddingVertical: hp('3%') },
  emptyText: { fontSize: wp('4%'), color: '#10B981', fontWeight: '600' },

  absenceCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1.2%'), padding: hp('1.8%') },
  absenceLeft: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  absenceIconWrap: { width: wp('10%'), height: wp('10%'), borderRadius: wp('5%'), backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center' },
  absenceDate: { fontSize: wp('3.8%'), fontWeight: '700', color: '#1F2937' },
  absenceReason: { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.2%') },
  absentBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: wp('3%'), paddingVertical: hp('0.4%'), borderRadius: wp('3%') },
  absentBadgeText: { fontSize: wp('3%'), color: '#EF4444', fontWeight: '700' },
});
