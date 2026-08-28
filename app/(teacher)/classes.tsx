import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, Users, BookOpen, ClipboardList, ChevronRight, AlertTriangle } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { ClassItem, getClasses, subscribe, findConflicts, formatScheduleString } from '../../data/teacherSchedule';

export default function ClassesScreen() {
  const { highlight } = useLocalSearchParams<{ highlight?: string }>();
  const [classes, setClasses]     = useState<ClassItem[]>(getClasses());
  const [conflicts, setConflicts] = useState<Set<number>>(new Set());

  const refresh = useCallback(() => {
    const fresh = getClasses();
    setClasses([...fresh]);
    setConflicts(findConflicts(fresh));
  }, []);

  useEffect(() => {
    refresh();
    return subscribe(refresh);
  }, [refresh]);

  const totalStudents = classes.reduce((s, c) => s + c.students, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)')} activeOpacity={0.8}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTop}>
            <View style={styles.headerIconWrap}>
              <BookOpen size={wp('6%')} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>My Classes</Text>
              <Text style={styles.headerSub}>{classes.length} classes · {totalStudents} students</Text>
            </View>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{classes.length}</Text>
              <Text style={styles.statLabel}>Classes</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{totalStudents}</Text>
              <Text style={styles.statLabel}>Students</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNum}>5</Text>
              <Text style={styles.statLabel}>Subjects</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Conflict notice ── */}
        {conflicts.size > 0 && (
          <TouchableOpacity
            style={styles.conflictBanner}
            onPress={() => router.push('/(teacher)/schedule' as any)}
          >
            <AlertTriangle size={wp('4%')} color="#DC2626" />
            <Text style={styles.conflictBannerText}>
              {conflicts.size} class{conflicts.size > 1 ? 'es have' : ' has'} a time conflict — tap to fix
            </Text>
            <ChevronRight size={wp('4%')} color="#DC2626" />
          </TouchableOpacity>
        )}

        {/* ── Class Cards ── */}
        <View style={styles.classSection}>
          <Text style={styles.sectionTitle}>All Classes</Text>
          {classes.map(cls => {
            const hasConflict = conflicts.has(cls.id);
            const isHighlighted = highlight === `${cls.name} – ${cls.subject}`;
            return (
              <Card key={cls.id} style={[styles.classCard, hasConflict && styles.classCardConflict, isHighlighted && styles.classCardHighlight]}>
                <LinearGradient colors={cls.gradientColors} style={styles.classBanner}>
                  <View style={styles.bannerRow}>
                    <Text style={styles.bannerName}>{cls.name} – {cls.subject}</Text>
                    <View style={styles.avgBadge}>
                      <Text style={styles.avgBadgeText}>{cls.avgGrade}</Text>
                    </View>
                  </View>
                  <View style={styles.bannerMeta}>
                    <View style={styles.metaItem}>
                      <Users size={wp('3.5%')} color="rgba(255,255,255,0.9)" />
                      <Text style={styles.metaText}>{cls.students} students</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <BookOpen size={wp('3.5%')} color="rgba(255,255,255,0.9)" />
                      <Text style={styles.metaText}>{formatScheduleString(cls)}</Text>
                    </View>
                  </View>
                  {hasConflict && (
                    <View style={styles.conflictBadge}>
                      <AlertTriangle size={wp('3%')} color="#DC2626" />
                      <Text style={styles.conflictBadgeText}>Time Conflict</Text>
                    </View>
                  )}
                </LinearGradient>

                <View style={styles.classBody}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    activeOpacity={0.85}
                    onPress={() => router.push({ pathname: '/(teacher)/students' as any, params: { className: `${cls.name} – ${cls.subject}` } })}
                  >
                    <Users size={wp('4%')} color="#059669" />
                    <Text style={styles.actionBtnText}>View Students</Text>
                    <ChevronRight size={wp('4%')} color="#059669" />
                  </TouchableOpacity>

                  <View style={styles.actionDivider} />

                  <TouchableOpacity
                    style={styles.actionBtn}
                    activeOpacity={0.85}
                    onPress={() => router.push({ pathname: '/(teacher)/gradebook' as any, params: { className: `${cls.name} – ${cls.subject}` } })}
                  >
                    <ClipboardList size={wp('4%')} color="#3B82F6" />
                    <Text style={[styles.actionBtnText, { color: '#3B82F6' }]}>Grade Work</Text>
                    <ChevronRight size={wp('4%')} color="#3B82F6" />
                  </TouchableOpacity>

                  {hasConflict && (
                    <>
                      <View style={styles.actionDivider} />
                      <TouchableOpacity
                        style={styles.actionBtn}
                        activeOpacity={0.85}
                        onPress={() => router.push('/(teacher)/schedule' as any)}
                      >
                        <AlertTriangle size={wp('4%')} color="#DC2626" />
                        <Text style={[styles.actionBtnText, { color: '#DC2626' }]}>Fix Conflict</Text>
                        <ChevronRight size={wp('4%')} color="#DC2626" />
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </Card>
            );
          })}
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },
  backBtn: {
    position: 'absolute', top: hp('2%'), left: wp('4%'),
    width: wp('10%'), height: wp('10%'), borderRadius: wp('5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center', zIndex: 10,
  },

  /* Header */
  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2.5%') },
  headerIconWrap: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%') },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: wp('3%'),
    paddingVertical: hp('1.5%'),
  },
  statCard: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: 'rgba(255,255,255,0.3)' },
  statNum: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },

  /* Conflict Banner */
  conflictBanner: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2%'),
    backgroundColor: '#FEE2E2', marginHorizontal: wp('4%'), marginTop: hp('2%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    borderRadius: wp('3%'), borderWidth: 1, borderColor: '#FECACA',
  },
  conflictBannerText: { flex: 1, fontSize: wp('3.3%'), color: '#DC2626', fontWeight: '600' },

  /* Class Cards */
  classSection: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%') },
  classCard: { marginTop: hp('1.5%'), padding: 0, overflow: 'hidden', borderRadius: wp('4%') },
  classCardConflict: { borderWidth: 1.5, borderColor: '#FECACA' },
  classCardHighlight: { borderWidth: 2, borderColor: '#059669' },
  conflictBadge: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: 'rgba(255,255,255,0.9)', alignSelf: 'flex-start',
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'),
    borderRadius: wp('2%'), marginTop: hp('0.8%'),
  },
  conflictBadgeText: { fontSize: wp('2.8%'), color: '#DC2626', fontWeight: '700' },
  classBanner: { paddingHorizontal: wp('4%'), paddingVertical: hp('2%') },
  bannerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('1%') },
  bannerName: { flex: 1, fontSize: wp('4.2%'), fontWeight: '700', color: '#FFFFFF' },
  avgBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.3%'), borderRadius: wp('3%'),
  },
  avgBadgeText: { fontSize: wp('3.5%'), fontWeight: '800', color: '#FFFFFF' },
  bannerMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%') },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  metaText: { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.9)' },

  classBody: { paddingHorizontal: wp('4%'), paddingVertical: hp('0.5%') },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    paddingVertical: hp('1.5%'),
  },
  actionBtnText: { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#059669' },
  actionDivider: { height: 1, backgroundColor: '#F3F4F6' },
});
