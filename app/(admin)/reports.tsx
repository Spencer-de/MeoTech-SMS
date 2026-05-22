import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Download } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const REPORT_TYPES = ['Academic', 'Attendance', 'Financial'];

const reportData: Record<string, {
  stats: { label: string; value: string; color: string }[];
  bars: { label: string; value: number; color: string }[];
}> = {
  Academic: {
    stats: [
      { label: 'Overall GPA',   value: '3.4',  color: '#7C3AED' },
      { label: 'Pass Rate',     value: '94%',  color: '#10B981' },
      { label: 'Top Students',  value: '48',   color: '#3B82F6' },
      { label: 'Fail Rate',     value: '6%',   color: '#EF4444' },
    ],
    bars: [
      { label: 'Form 1', value: 88, color: '#7C3AED' },
      { label: 'Form 2', value: 84, color: '#6D28D9' },
      { label: 'Form 3', value: 91, color: '#5B21B6' },
      { label: 'Science',  value: 87, color: '#3B82F6' },
      { label: 'Arts',     value: 82, color: '#8B5CF6' },
    ],
  },
  Attendance: {
    stats: [
      { label: 'Avg Attendance', value: '94%', color: '#10B981' },
      { label: 'Perfect Attend.', value: '312', color: '#059669' },
      { label: 'Chronic Absent', value: '18',  color: '#EF4444' },
      { label: 'Late Arrivals',  value: '56',  color: '#F59E0B' },
    ],
    bars: [
      { label: 'Form 1', value: 95, color: '#10B981' },
      { label: 'Form 2', value: 93, color: '#059669' },
      { label: 'Form 3', value: 94, color: '#047857' },
      { label: 'Mon',      value: 96, color: '#34D399' },
      { label: 'Fri',      value: 88, color: '#6EE7B7' },
    ],
  },
  Financial: {
    stats: [
      { label: 'Fee Collection', value: '87%',    color: '#F59E0B' },
      { label: 'Total Collected', value: 'GHS 1.2M', color: '#059669' },
      { label: 'Outstanding',    value: 'GHS 178K',  color: '#EF4444' },
      { label: 'Defaulters',     value: '94',     color: '#DC2626' },
    ],
    bars: [
      { label: 'Term 1',    value: 94, color: '#F59E0B' },
      { label: 'Term 2',    value: 87, color: '#D97706' },
      { label: 'Form 1',  value: 91, color: '#B45309' },
      { label: 'Form 2',  value: 85, color: '#92400E' },
      { label: 'Form 3',  value: 82, color: '#78350F' },
    ],
  },
};

export default function ReportsScreen() {
  const [activeType, setActiveType] = useState('Academic');
  const data = reportData[activeType];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.pageTitle}>Reports</Text>
          <Text style={styles.pageSubtitle}>Academic Year 2025–2026</Text>
        </View>
        <TouchableOpacity
          style={styles.exportBtn}
          onPress={() => Alert.alert('Export', 'Exporting report as PDF...')}
        >
          <Download size={wp('5%')} color="#7C3AED" />
          <Text style={styles.exportBtnText}>Export</Text>
        </TouchableOpacity>
      </View>

      {/* Type Selector */}
      <View style={styles.typeRow}>
        {REPORT_TYPES.map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.typeBtn, activeType === t && styles.typeBtnActive]}
            onPress={() => setActiveType(t)}
          >
            <Text style={[styles.typeBtnText, activeType === t && styles.typeBtnTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Stats */}
        <View style={styles.statsGrid}>
          {data.stats.map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Bar Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Breakdown</Text>
          <Card style={styles.chartCard}>
            {data.bars.map((bar, i) => (
              <View key={i} style={styles.barRow}>
                <Text style={styles.barLabel}>{bar.label}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${bar.value}%` as any, backgroundColor: bar.color }]} />
                </View>
                <Text style={styles.barValue}>{bar.value}%</Text>
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.section}>
          <Button
            title={`Generate ${activeType} Report`}
            gradient
            onPress={() => Alert.alert('Report Generated', `${activeType} report is being generated and will be emailed to admin@school.com`)}
          />
        </View>
        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('1%') },
  pageTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#1F2937' },
  pageSubtitle: { fontSize: wp('3.5%'), color: '#6B7280', marginTop: hp('0.3%') },
  exportBtn: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'), backgroundColor: '#EDE9FE', paddingHorizontal: wp('3%'), paddingVertical: hp('1%'), borderRadius: wp('2%') },
  exportBtnText: { fontSize: wp('3.5%'), color: '#7C3AED', fontWeight: '600' },
  typeRow: { flexDirection: 'row', paddingHorizontal: wp('4%'), marginBottom: hp('2%'), gap: wp('2%') },
  typeBtn: { flex: 1, paddingVertical: hp('1%'), borderRadius: wp('2%'), backgroundColor: '#F3F4F6', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  typeBtnActive: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  typeBtnText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  typeBtnTextActive: { color: '#FFFFFF' },
  content: { flex: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: wp('4%'), gap: wp('3%'), marginBottom: hp('1%') },
  statCard: { width: '47%', alignItems: 'center', paddingVertical: hp('2%') },
  statValue: { fontSize: wp('5.5%'), fontWeight: 'bold', marginBottom: hp('0.3%') },
  statLabel: { fontSize: wp('3%'), color: '#6B7280', textAlign: 'center' },
  section: { paddingHorizontal: wp('4%'), marginBottom: hp('2%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '600', color: '#1F2937', marginBottom: hp('1.5%') },
  chartCard: { padding: hp('2%') },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: hp('1.5%') },
  barLabel: { width: wp('18%'), fontSize: wp('3.2%'), color: '#374151' },
  barTrack: { flex: 1, height: hp('2%'), backgroundColor: '#F3F4F6', borderRadius: wp('2%'), overflow: 'hidden', marginHorizontal: wp('2%') },
  barFill: { height: '100%', borderRadius: wp('2%') },
  barValue: { width: wp('10%'), fontSize: wp('3%'), color: '#6B7280', textAlign: 'right' },
});
