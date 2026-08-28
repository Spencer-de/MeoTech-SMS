import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, Mail, ChevronLeft, ChevronRight } from 'lucide-react-native';

type ExamView = 'timetable' | 'results';
const VIEWS: ExamView[] = ['timetable', 'results'];
const VIEW_TITLE: Record<ExamView, string> = {
  timetable: 'Exam timetable',
  results:   'Exam results',
};

type ExamSlot = {
  id: number;
  date: string;
  time: string;
  board: string;
  level: string;
  code: string;
  subject: string;
  room: string;
  seat: string;
  duration: string;
};

type ExamResult = {
  id: number;
  date: string;
  board: string;
  level: string;
  code: string;
  subject: string;
  grade: string;
  equivalent: string;
};

const timetable: ExamSlot[] = [
  { id: 1, date: '14 Jun 2026', time: '8:00 AM',  board: 'District',  level: 'Mock Exam',          code: 'ENG-1', subject: 'English Language',           room: 'Main Hall',   seat: 'A12', duration: '2hr 30m' },
  { id: 2, date: '14 Jun 2026', time: '1:00 PM',  board: 'District',  level: 'Mock Exam',          code: 'MTH-1', subject: 'Core Mathematics',           room: 'Main Hall',   seat: 'A12', duration: '2hr 30m' },
  { id: 3, date: '16 Jun 2026', time: '9:00 AM',  board: 'School',    level: 'Mid-Term Exam',      code: 'SCI-1', subject: 'Integrated Science',          room: 'Main Hall',   seat: 'A12', duration: '2hr 15m' },
  { id: 4, date: '17 Jun 2026', time: '8:30 AM',  board: 'School',    level: 'Mid-Term Exam',      code: 'SOC-1', subject: 'Social Studies',              room: 'Hall B',      seat: 'C04', duration: '2hr 30m' },
  { id: 5, date: '20 Jun 2026', time: '8:00 AM',  board: 'School',    level: 'End of Term Exam',   code: 'EMTH-2',subject: 'Elective Mathematics',        room: 'Block C',     seat: 'D18', duration: '2hr 30m' },
  { id: 6, date: '21 Jun 2026', time: '1:00 PM',  board: 'School',    level: 'End of Term Exam',   code: 'PHY-2', subject: 'Physics',                     room: 'Science Lab', seat: 'L07', duration: '2hr 45m' },
  { id: 7, date: '22 Jun 2026', time: '9:00 AM',  board: 'School',    level: 'End of Term Exam',   code: 'CHE-2', subject: 'Chemistry',                   room: 'Science Lab', seat: 'L07', duration: '2hr 30m' },
  { id: 8, date: '23 Jun 2026', time: '8:00 AM',  board: 'WAEC',      level: 'WASSCE Mock',        code: 'BIO-2', subject: 'Biology',                     room: 'Science Lab', seat: 'L07', duration: '2hr 30m' },
  { id: 9, date: '24 Jun 2026', time: '8:30 AM',  board: 'WAEC',      level: 'WASSCE Mock',        code: 'ICT-1', subject: 'ICT (Core)',                  room: 'Computer Lab',seat: 'P03', duration: '1hr 30m' },
];

const results: ExamResult[] = [
  { id: 1, date: '2025-02-01', board: 'District', level: 'Mock Exam',         code: 'ENG-9', subject: 'English Language',          grade: 'A1', equivalent: 'Excellent' },
  { id: 2, date: '2025-02-01', board: 'District', level: 'Mock Exam',         code: 'MTH-9', subject: 'Mathematics',               grade: 'B2', equivalent: 'Very Good' },
  { id: 3, date: '2025-02-01', board: 'District', level: 'Mock Exam',         code: 'SCI-9', subject: 'Integrated Science',        grade: 'B3', equivalent: 'Good'      },
  { id: 4, date: '2024-12-10', board: 'School',   level: 'End of Term Exam',  code: 'SOC-9', subject: 'Social Studies',            grade: 'A1', equivalent: 'Excellent' },
  { id: 5, date: '2024-12-10', board: 'School',   level: 'End of Term Exam',  code: 'RME-9', subject: 'Religious & Moral Education',grade: 'B2', equivalent: 'Very Good' },
  { id: 6, date: '2024-12-10', board: 'School',   level: 'End of Term Exam',  code: 'GHL-9', subject: 'Ghanaian Language (Twi)',   grade: 'A1', equivalent: 'Excellent' },
  { id: 7, date: '2024-10-15', board: 'School',   level: 'Mid-Term Exam',     code: 'FRE-S', subject: 'French',                    grade: 'B3', equivalent: 'Good'      },
  { id: 8, date: '2024-10-15', board: 'School',   level: 'Mid-Term Exam',     code: 'BDT-S', subject: 'Basic Design & Technology', grade: 'C4', equivalent: 'Credit'    },
];

const GRADE_COLOR: Record<string, string> = {
  A1: '#059669', B2: '#10B981', B3: '#3B82F6',
  C4: '#F59E0B', C5: '#F59E0B', C6: '#F59E0B',
  D7: '#EF4444', E8: '#EF4444', F9: '#DC2626',
};

export default function ExamsScreen() {
  const [viewIdx, setViewIdx] = useState(0);
  const view = VIEWS[viewIdx];
  const unread = 1;

  const goPrev = () => setViewIdx(i => (i - 1 + VIEWS.length) % VIEWS.length);
  const goNext = () => setViewIdx(i => (i + 1) % VIEWS.length);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#7C8DD3', '#5C6FBE'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(student)')}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>My exams</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(student)/messages')}
          >
            <Mail size={wp('6%')} color="#FFFFFF" />
            {unread > 0 && (
              <View style={styles.mailBadge}>
                <Text style={styles.mailBadgeText}>{unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Pager controls */}
      <View style={styles.pagerRow}>
        <TouchableOpacity style={styles.arrowBtn} onPress={goPrev} activeOpacity={0.7}>
          <ChevronLeft size={wp('6%')} color="#9CA3AF" />
        </TouchableOpacity>

        <View style={styles.pagerCenter}>
          <Text style={styles.pagerTitle}>{VIEW_TITLE[view]}</Text>
          <View style={styles.dotsRow}>
            {VIEWS.map((_, i) => (
              <View key={i} style={[styles.dot, i === viewIdx && styles.dotActive]} />
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.arrowBtn} onPress={goNext} activeOpacity={0.7}>
          <ChevronRight size={wp('6%')} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {view === 'timetable'
          ? timetable.map(e => <TimetableCard key={e.id} exam={e} />)
          : results.map(r => <ResultCard key={r.id} result={r} />)
        }
        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor && { color: valueColor }]}>{value}</Text>
    </View>
  );
}

function TimetableCard({ exam }: { exam: ExamSlot }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Date & Start Time:</Text>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.rowValueDim}>{exam.date}</Text>
          <Text style={styles.rowValue}>{exam.time}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Board & Level:</Text>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.rowValueDim}>{exam.board}</Text>
          <Text style={styles.rowValue}>{exam.level}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Code & Exam:</Text>
        <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
          <Text style={styles.rowValueDim}>{exam.code}</Text>
          <Text style={[styles.rowValue, { textAlign: 'right' }]}>{exam.subject}</Text>
        </View>
      </View>
      <Row label="Room:"     value={exam.room} />
      <Row label="Seat:"     value={exam.seat} />
      <Row label="Duration:" value={exam.duration} />
    </View>
  );
}

function ResultCard({ result }: { result: ExamResult }) {
  const gradeColor = GRADE_COLOR[result.grade] ?? '#374151';
  return (
    <View style={styles.card}>
      <Row label="Date:" value={result.date} />
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Board & Level:</Text>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.rowValueDim}>{result.board}</Text>
          <Text style={styles.rowValue}>{result.level}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Code & Exam:</Text>
        <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
          <Text style={styles.rowValueDim}>{result.code}</Text>
          <Text style={[styles.rowValue, { textAlign: 'right' }]}>{result.subject}</Text>
        </View>
      </View>
      <Row label="Result:" value={result.grade} valueColor={gradeColor} />
      <View style={styles.row}>
        <Text style={styles.rowLabel}>EXAM.EQUIVALENT:</Text>
        <Text style={[styles.rowValue, { color: gradeColor }]}>{result.equivalent}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF2F8' },

  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3.5%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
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

  pagerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('2.2%'),
  },
  arrowBtn: { padding: wp('1.5%') },
  pagerCenter: { alignItems: 'center', gap: hp('0.6%') },
  pagerTitle: { fontSize: wp('5%'), color: '#1F2937', fontWeight: '500' },
  dotsRow: { flexDirection: 'row', gap: wp('1.5%') },
  dot: {
    width: wp('2%'),
    height: wp('2%'),
    borderRadius: wp('1%'),
    backgroundColor: '#D1D5DB',
  },
  dotActive: { backgroundColor: '#5C6FBE', width: wp('2.2%'), height: wp('2.2%'), borderRadius: wp('1.1%') },

  scrollContent: { paddingHorizontal: wp('4%'), gap: hp('1.8%'), paddingBottom: hp('3%') },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    gap: hp('1.3%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: wp('3%') },
  rowLabel: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937', flexShrink: 0 },
  rowValue: { fontSize: wp('4%'), color: '#1F2937', flexShrink: 1, textAlign: 'right' },
  rowValueDim: { fontSize: wp('3.6%'), color: '#9CA3AF' },
});
