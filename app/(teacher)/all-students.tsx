import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Users, Search, ChevronRight } from 'lucide-react-native';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import { CLASS_LIST, getProfilesByClass } from '../../data/studentProfiles';

const gradeConfig: Record<string, { bg: string; text: string }> = {
  'A+': { bg: '#D1FAE5', text: '#059669' }, 'A':  { bg: '#D1FAE5', text: '#059669' },
  'A-': { bg: '#D1FAE5', text: '#059669' }, 'B+': { bg: '#DBEAFE', text: '#2563EB' },
  'B':  { bg: '#DBEAFE', text: '#2563EB' }, 'B-': { bg: '#DBEAFE', text: '#2563EB' },
  'C+': { bg: '#FEF3C7', text: '#D97706' }, 'C':  { bg: '#FEF3C7', text: '#D97706' },
  'C-': { bg: '#FEF3C7', text: '#D97706' }, 'D':  { bg: '#FEE2E2', text: '#EF4444' },
  'F':  { bg: '#FEE2E2', text: '#DC2626' }, 'N/A':{ bg: '#F3F4F6', text: '#9CA3AF' },
};

export default function AllStudentsScreen() {
  const [selectedClass, setSelectedClass] = useState(CLASS_LIST[0]);
  const [search, setSearch] = useState('');

  const students = getProfilesByClass(selectedClass).filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll.toLowerCase().includes(search.toLowerCase()),
  );

  const total = getProfilesByClass(selectedClass).length;
  const males = getProfilesByClass(selectedClass).filter(s => s.gender === 'Male').length;
  const females = total - males;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/' as any)}>
              <ArrowLeft size={wp('5%')} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={[styles.headerIconWrap]}>
              <Users size={wp('6%')} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Students</Text>
              <Text style={styles.headerSub}>{selectedClass}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{males}</Text>
              <Text style={styles.statLabel}>Male</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{females}</Text>
              <Text style={styles.statLabel}>Female</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Class Filter ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Class</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {CLASS_LIST.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, selectedClass === c && styles.chipActive]}
                onPress={() => { setSelectedClass(c); setSearch(''); }}
              >
                <Text style={[styles.chipText, selectedClass === c && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Search ── */}
        <View style={styles.searchWrap}>
          <Search size={wp('4.5%')} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or roll number…"
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* ── Student List ── */}
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>
            {students.length} student{students.length !== 1 ? 's' : ''} — {selectedClass}
          </Text>

          {students.map((s, idx) => (
            <TouchableOpacity
              key={s.id}
              activeOpacity={0.8}
              onPress={() => router.push({
                pathname: '/(teacher)/student-profile' as any,
                params: { classId: s.classId, studentId: String(s.id) },
              })}
            >
              <Card style={styles.studentCard}>
                {/* Rank */}
                <View style={[
                  styles.rankBubble,
                  idx === 0 && styles.rankGold,
                  idx === 1 && styles.rankSilver,
                  idx === 2 && styles.rankBronze,
                ]}>
                  <Text style={[styles.rankText, idx < 3 && { color: '#FFFFFF' }]}>{idx + 1}</Text>
                </View>

                {/* Avatar */}
                <Avatar name={s.name} size={wp('11%')} />

                {/* Info */}
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName}>{s.name}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.rollText}>Roll #{s.roll}</Text>
                    <View style={[
                      styles.genderPill,
                      { backgroundColor: s.gender === 'Male' ? '#DBEAFE' : '#FCE7F3' },
                    ]}>
                      <Text style={[
                        styles.genderText,
                        { color: s.gender === 'Male' ? '#2563EB' : '#DB2777' },
                      ]}>
                        {s.gender === 'Male' ? '♂' : '♀'} {s.gender}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.subText}>Age {s.age} · Admitted {s.admissionYear}</Text>
                </View>

                <ChevronRight size={wp('4%')} color="#9CA3AF" />
              </Card>
            </TouchableOpacity>
          ))}

          {students.length === 0 && (
            <View style={styles.emptyWrap}>
              <Users size={wp('12%')} color="#D1FAE5" />
              <Text style={styles.emptyText}>No students found</Text>
            </View>
          )}
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('3%') },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('2.5%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerIconWrap: {
    width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3.2%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.3%') },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: wp('3%'), paddingVertical: hp('1.5%'),
  },
  statCard:    { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: 'rgba(255,255,255,0.3)' },
  statNum:     { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel:   { fontSize: wp('2.8%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  section:      { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  sectionTitle: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1%') },
  chipRow:      { flexDirection: 'row', gap: wp('2%'), flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'), backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  chipActive:     { backgroundColor: '#059669', borderColor: '#059669' },
  chipText:       { fontSize: wp('3.5%'), color: '#374151', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: wp('2.5%'),
    marginHorizontal: wp('4%'), marginTop: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.2%'),
    borderWidth: 1, borderColor: '#D1FAE5',
  },
  searchInput: { flex: 1, fontSize: wp('3.8%'), color: '#1F2937' },

  listSection: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },

  studentCard: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    marginBottom: hp('1%'), padding: hp('1.5%'), borderRadius: wp('4%'),
  },
  rankBubble: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  rankGold:   { backgroundColor: '#F59E0B' },
  rankSilver: { backgroundColor: '#9CA3AF' },
  rankBronze: { backgroundColor: '#CD7C54' },
  rankText:   { fontSize: wp('3%'), fontWeight: '800', color: '#059669' },

  studentInfo: { flex: 1 },
  studentName: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  metaRow:     { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginTop: hp('0.3%') },
  rollText:    { fontSize: wp('3%'), color: '#6B7280' },
  genderPill:  { paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('3%') },
  genderText:  { fontSize: wp('2.8%'), fontWeight: '600' },
  subText:     { fontSize: wp('2.8%'), color: '#9CA3AF', marginTop: hp('0.2%') },

  emptyWrap: { alignItems: 'center', paddingVertical: hp('6%'), gap: hp('1%') },
  emptyText: { fontSize: wp('4%'), color: '#9CA3AF', fontWeight: '500' },
});
