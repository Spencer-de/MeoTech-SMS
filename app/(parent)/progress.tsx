import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, TrendingUp, TrendingDown, Star, Award, BookOpen } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import {
  getChildren, getActiveChild, setActiveChild, subscribe,
  type Child,
} from '../../data/childrenStore';

export default function ProgressScreen() {
  const [child, setChild] = useState<Child>(getActiveChild());
  const [children] = useState(getChildren());

  const refresh = useCallback(() => setChild(getActiveChild()), []);
  useEffect(() => subscribe(refresh), [refresh]);

  const avg = Math.round(child.subjects.reduce((s, x) => s + x.percentage, 0) / child.subjects.length);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('3%') }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#DC2626', '#B91C1C'] as const} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(parent)')} activeOpacity={0.8}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerIconWrap}>
            <BookOpen size={wp('6%')} color="#FFFFFF" />
          </View>
          <Text style={styles.headerTitle}>Academic Progress</Text>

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

        {/* ── GPA Hero Card ── */}
        <View style={styles.paddedSection}>
          <Card style={styles.gpaCard}>
            <View style={styles.gpaLeft}>
              <View style={styles.gpaIconWrap}>
                <Star size={wp('6%')} color="#8B5CF6" />
              </View>
              <View>
                <Text style={styles.gpaLabel}>Overall GPA</Text>
                <Text style={styles.gpaValue}>{child.gpa}</Text>
                <View style={styles.trendBadge}>
                  <TrendingUp size={wp('3.5%')} color="#059669" />
                  <Text style={styles.trendText}>+0.2 this term</Text>
                </View>
              </View>
            </View>
            <View style={styles.gpaRight}>
              <View style={styles.rankBadge}>
                <Award size={wp('4%')} color="#F59E0B" />
                <Text style={styles.rankText}>Rank {child.rank}</Text>
              </View>
              <Text style={styles.avgText}>Class avg: {avg}%</Text>
            </View>
          </Card>
        </View>

        {/* ── Subject Breakdown ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subject Breakdown</Text>
          <Card style={styles.subjectsCard}>
            {child.subjects.map((s, i) => (
              <View key={i} style={[styles.subjectRow, i < child.subjects.length - 1 && styles.subjectBorder]}>
                <View style={[styles.subjectAccent, { backgroundColor: s.color }]} />
                <View style={styles.subjectInfo}>
                  <View style={styles.subjectTopRow}>
                    <Text style={styles.subjectName}>{s.name}</Text>
                    <View style={styles.subjectRight}>
                      {s.trend === 'up'
                        ? <TrendingUp size={wp('3.5%')} color="#059669" />
                        : <TrendingDown size={wp('3.5%')} color="#EF4444" />}
                      <Text style={[styles.gradeLabel, { color: s.color }]}>{s.grade}</Text>
                    </View>
                  </View>
                  <View style={styles.progressBg}>
                    <View style={[styles.progressFill, { width: `${s.percentage}%` as any, backgroundColor: s.color }]} />
                  </View>
                  <Text style={[styles.percentText, { color: s.color }]}>{s.percentage}%</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* ── Recent Grades ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Grades</Text>
          <Card style={styles.recentCard}>
            {child.recentGrades.map((g, i) => (
              <View key={i} style={[styles.recentRow, i < child.recentGrades.length - 1 && styles.recentBorder]}>
                <View style={[styles.gradeCircle, { backgroundColor: g.color + '22' }]}>
                  <Text style={[styles.gradeCircleText, { color: g.color }]}>{g.grade}</Text>
                </View>
                <View style={styles.recentInfo}>
                  <Text style={styles.recentItem}>{g.item}</Text>
                  <Text style={styles.recentSubject}>{g.subject}</Text>
                </View>
                <Text style={styles.recentScore}>{g.score}</Text>
              </View>
            ))}
          </Card>
        </View>

      </ScrollView>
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
  headerIconWrap: {
    width: wp('14%'), height: wp('14%'), borderRadius: wp('7%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: hp('1%'),
  },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('1.5%') },

  switcherRow: { flexDirection: 'row', gap: wp('2%') },
  switcherPill: { paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'), borderRadius: wp('5%'), backgroundColor: 'rgba(255,255,255,0.2)' },
  switcherPillActive: { backgroundColor: '#FFFFFF' },
  switcherText: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.9)', fontWeight: '700' },
  switcherTextActive: { color: '#DC2626' },

  paddedSection: { paddingHorizontal: wp('4%'), marginTop: hp('2%'), marginBottom: hp('1%') },
  gpaCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: hp('2.5%') },
  gpaLeft: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  gpaIconWrap: { width: wp('14%'), height: wp('14%'), borderRadius: wp('7%'), backgroundColor: '#EDE9FE', justifyContent: 'center', alignItems: 'center' },
  gpaLabel: { fontSize: wp('3%'), color: '#6B7280' },
  gpaValue: { fontSize: wp('10%'), fontWeight: 'bold', color: '#DC2626', lineHeight: wp('12%') },
  trendBadge: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), backgroundColor: '#D1FAE5', paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('3%') },
  trendText: { fontSize: wp('2.8%'), color: '#059669', fontWeight: '700' },
  gpaRight: { alignItems: 'flex-end', gap: hp('0.6%') },
  rankBadge: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), backgroundColor: '#FEF3C7', paddingHorizontal: wp('3%'), paddingVertical: hp('0.5%'), borderRadius: wp('3%') },
  rankText: { fontSize: wp('3.2%'), color: '#92400E', fontWeight: '700' },
  avgText: { fontSize: wp('3%'), color: '#9CA3AF' },

  section: { paddingHorizontal: wp('4%'), marginBottom: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },

  subjectsCard: { padding: 0, overflow: 'hidden' },
  subjectRow: { flexDirection: 'row', alignItems: 'stretch', paddingVertical: hp('1.8%'), paddingRight: wp('4%') },
  subjectBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  subjectAccent: { width: wp('1%'), borderRadius: wp('0.5%'), marginRight: wp('3%') },
  subjectInfo: { flex: 1 },
  subjectTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('0.8%') },
  subjectName: { fontSize: wp('4%'), fontWeight: '600', color: '#1F2937' },
  subjectRight: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  gradeLabel: { fontSize: wp('4.5%'), fontWeight: 'bold' },
  progressBg: { height: hp('0.8%'), backgroundColor: '#F3F4F6', borderRadius: wp('2%'), overflow: 'hidden', marginBottom: hp('0.3%') },
  progressFill: { height: '100%', borderRadius: wp('2%') },
  percentText: { fontSize: wp('3%'), fontWeight: '600', textAlign: 'right' },

  recentCard: { padding: 0, overflow: 'hidden' },
  recentRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'), gap: wp('3%') },
  recentBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  gradeCircle: { width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'), justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  gradeCircleText: { fontSize: wp('4%'), fontWeight: 'bold' },
  recentInfo: { flex: 1 },
  recentItem: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  recentSubject: { fontSize: wp('3.2%'), color: '#9CA3AF', marginTop: hp('0.2%') },
  recentScore: { fontSize: wp('3.5%'), fontWeight: '700', color: '#374151', flexShrink: 0 },
});
