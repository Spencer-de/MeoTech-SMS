import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, TrendingUp, Users, UserCheck, Award,
  ChevronDown, ChevronUp, Check, Download,
} from 'lucide-react-native';

type ReportType = 'Performance' | 'Attendance' | 'Overview';

const REPORT_TYPES: ReportType[] = ['Performance', 'Attendance', 'Overview'];
const TERMS = ['Term 1', 'Term 2', 'Term 3'];
const CLASSES = ['All Classes', 'Primary 4A', 'Primary 5A', 'Primary 6A', 'JHS 1', 'JHS 2', 'Form 3A'];
const TEST_TYPES = ['All Tests', 'Mid-Term Exam', 'End of Term Exam', 'Standard Exam', 'Class Test', 'Quiz', 'Assignment'];

const classPerformance = [
  { class: 'JHS 2',      avg: 91, grade: 'A-', students: 40, color: '#0EA5E9', trend: '+3%' },
  { class: 'Primary 4A', avg: 87, grade: 'B+', students: 38, color: '#3B82F6', trend: '+1%' },
  { class: 'JHS 1',      avg: 84, grade: 'B',  students: 42, color: '#8B5CF6', trend: '-2%' },
  { class: 'Primary 5A', avg: 79, grade: 'C+', students: 35, color: '#F59E0B', trend: '+4%' },
  { class: 'Primary 6A', avg: 76, grade: 'C+', students: 33, color: '#EF4444', trend: '0%'  },
];

const attendanceData = [
  { class: 'Primary 4A', rate: 95, present: 36, absent: 2, late: 0 },
  { class: 'Primary 5A', rate: 90, present: 31, absent: 3, late: 1 },
  { class: 'Primary 6A', rate: 92, present: 30, absent: 2, late: 1 },
  { class: 'JHS 1',      rate: 88, present: 37, absent: 4, late: 1 },
  { class: 'JHS 2',      rate: 96, present: 38, absent: 1, late: 1 },
];

const overview = [
  { label: 'Total Students',    value: '144',   icon: Users,     color: '#0369A1', bg: '#E0F2FE' },
  { label: 'Avg Performance',   value: '83%',   icon: Award,     color: '#3B82F6', bg: '#DBEAFE' },
  { label: 'Avg Attendance',    value: '92%',   icon: UserCheck, color: '#8B5CF6', bg: '#EDE9FE' },
  { label: 'Top Class',         value: 'JHS 2', icon: TrendingUp, color: '#F59E0B', bg: '#FEF3C7' },
];

const topStudents = [
  { name: 'Yaw Adjei',    class: 'Primary 4A', score: '97%', grade: 'A+' },
  { name: 'Kwame Asante', class: 'Primary 4A', score: '94%', grade: 'A'  },
  { name: 'Ama Owusu',    class: 'JHS 1',      score: '92%', grade: 'A-' },
];

type SubjectStat = { subject: string; avg: number; color: string };

const SUBJECT_COLORS = ['#38BDF8', '#F87171', '#FBBF24', '#34D399', '#A78BFA', '#F472B6', '#94A3B8', '#FB923C'];

const SUBJECTS_BY_CLASS: Record<string, SubjectStat[]> = {
  'Primary 4A': [
    { subject: 'Maths',       avg: 88, color: SUBJECT_COLORS[0] },
    { subject: 'English',     avg: 92, color: SUBJECT_COLORS[1] },
    { subject: 'Science',     avg: 85, color: SUBJECT_COLORS[2] },
    { subject: 'Soc. Studies', avg: 81, color: SUBJECT_COLORS[3] },
    { subject: 'RME',         avg: 90, color: SUBJECT_COLORS[4] },
    { subject: 'Creative Arts', avg: 86, color: SUBJECT_COLORS[5] },
    { subject: 'ICT',         avg: 84, color: SUBJECT_COLORS[6] },
  ],
  'Primary 5A': [
    { subject: 'Maths',        avg: 76, color: SUBJECT_COLORS[0] },
    { subject: 'English',      avg: 82, color: SUBJECT_COLORS[1] },
    { subject: 'Science',      avg: 79, color: SUBJECT_COLORS[2] },
    { subject: 'Soc. Studies', avg: 75, color: SUBJECT_COLORS[3] },
    { subject: 'RME',          avg: 84, color: SUBJECT_COLORS[4] },
    { subject: 'Creative Arts', avg: 78, color: SUBJECT_COLORS[5] },
    { subject: 'ICT',          avg: 80, color: SUBJECT_COLORS[6] },
  ],
  'Primary 6A': [
    { subject: 'Maths',        avg: 72, color: SUBJECT_COLORS[0] },
    { subject: 'English',      avg: 80, color: SUBJECT_COLORS[1] },
    { subject: 'Science',      avg: 74, color: SUBJECT_COLORS[2] },
    { subject: 'Soc. Studies', avg: 78, color: SUBJECT_COLORS[3] },
    { subject: 'RME',          avg: 82, color: SUBJECT_COLORS[4] },
    { subject: 'Creative Arts', avg: 75, color: SUBJECT_COLORS[5] },
    { subject: 'ICT',          avg: 77, color: SUBJECT_COLORS[6] },
  ],
  'JHS 1': [
    { subject: 'Maths',        avg: 83, color: SUBJECT_COLORS[0] },
    { subject: 'English',      avg: 86, color: SUBJECT_COLORS[1] },
    { subject: 'Science',      avg: 80, color: SUBJECT_COLORS[2] },
    { subject: 'Soc. Studies', avg: 84, color: SUBJECT_COLORS[3] },
    { subject: 'RME',          avg: 88, color: SUBJECT_COLORS[4] },
    { subject: 'ICT',          avg: 85, color: SUBJECT_COLORS[5] },
    { subject: 'French',       avg: 79, color: SUBJECT_COLORS[6] },
  ],
  'JHS 2': [
    { subject: 'Maths',        avg: 90, color: SUBJECT_COLORS[0] },
    { subject: 'English',      avg: 94, color: SUBJECT_COLORS[1] },
    { subject: 'Science',      avg: 89, color: SUBJECT_COLORS[2] },
    { subject: 'Soc. Studies', avg: 92, color: SUBJECT_COLORS[3] },
    { subject: 'RME',          avg: 95, color: SUBJECT_COLORS[4] },
    { subject: 'ICT',          avg: 91, color: SUBJECT_COLORS[5] },
    { subject: 'French',       avg: 87, color: SUBJECT_COLORS[6] },
  ],
  'Form 3A': [
    { subject: 'Maths',        avg: 82, color: SUBJECT_COLORS[0] },
    { subject: 'English',      avg: 85, color: SUBJECT_COLORS[1] },
    { subject: 'Int. Science', avg: 80, color: SUBJECT_COLORS[2] },
    { subject: 'Soc. Studies', avg: 78, color: SUBJECT_COLORS[3] },
    { subject: 'Elective Maths', avg: 76, color: SUBJECT_COLORS[4] },
    { subject: 'ICT',          avg: 84, color: SUBJECT_COLORS[5] },
  ],
};

type GenderStat = { rate: number; present: number; absent: number; late: number; total: number };
type ClassGenderTerm = { boys: GenderStat; girls: GenderStat };

const GENDER_ATTENDANCE: Record<string, Record<string, ClassGenderTerm>> = {
  'Primary 4A': {
    'Term 1': { boys: { rate: 94, present: 18, absent: 1, late: 1, total: 20 }, girls: { rate: 96, present: 17, absent: 1, late: 0, total: 18 } },
    'Term 2': { boys: { rate: 92, present: 17, absent: 2, late: 1, total: 20 }, girls: { rate: 97, present: 18, absent: 0, late: 0, total: 18 } },
    'Term 3': { boys: { rate: 95, present: 19, absent: 1, late: 0, total: 20 }, girls: { rate: 95, present: 17, absent: 1, late: 0, total: 18 } },
  },
  'Primary 5A': {
    'Term 1': { boys: { rate: 88, present: 15, absent: 2, late: 1, total: 18 }, girls: { rate: 92, present: 16, absent: 1, late: 0, total: 17 } },
    'Term 2': { boys: { rate: 86, present: 14, absent: 3, late: 1, total: 18 }, girls: { rate: 93, present: 16, absent: 1, late: 0, total: 17 } },
    'Term 3': { boys: { rate: 90, present: 16, absent: 2, late: 0, total: 18 }, girls: { rate: 94, present: 16, absent: 1, late: 0, total: 17 } },
  },
  'Primary 6A': {
    'Term 1': { boys: { rate: 91, present: 15, absent: 1, late: 1, total: 17 }, girls: { rate: 93, present: 15, absent: 1, late: 0, total: 16 } },
    'Term 2': { boys: { rate: 93, present: 16, absent: 1, late: 0, total: 17 }, girls: { rate: 91, present: 14, absent: 1, late: 1, total: 16 } },
    'Term 3': { boys: { rate: 90, present: 15, absent: 2, late: 0, total: 17 }, girls: { rate: 94, present: 15, absent: 1, late: 0, total: 16 } },
  },
  'JHS 1': {
    'Term 1': { boys: { rate: 85, present: 18, absent: 3, late: 1, total: 22 }, girls: { rate: 91, present: 18, absent: 2, late: 0, total: 20 } },
    'Term 2': { boys: { rate: 87, present: 19, absent: 2, late: 1, total: 22 }, girls: { rate: 89, present: 18, absent: 2, late: 0, total: 20 } },
    'Term 3': { boys: { rate: 90, present: 20, absent: 2, late: 0, total: 22 }, girls: { rate: 92, present: 18, absent: 1, late: 1, total: 20 } },
  },
  'JHS 2': {
    'Term 1': { boys: { rate: 96, present: 20, absent: 0, late: 1, total: 21 }, girls: { rate: 95, present: 18, absent: 1, late: 0, total: 19 } },
    'Term 2': { boys: { rate: 94, present: 19, absent: 1, late: 1, total: 21 }, girls: { rate: 97, present: 18, absent: 0, late: 1, total: 19 } },
    'Term 3': { boys: { rate: 97, present: 20, absent: 0, late: 1, total: 21 }, girls: { rate: 96, present: 18, absent: 1, late: 0, total: 19 } },
  },
  'Form 3A': {
    'Term 1': { boys: { rate: 89, present: 17, absent: 2, late: 1, total: 20 }, girls: { rate: 92, present: 16, absent: 1, late: 0, total: 18 } },
    'Term 2': { boys: { rate: 87, present: 16, absent: 2, late: 2, total: 20 }, girls: { rate: 93, present: 17, absent: 1, late: 0, total: 18 } },
    'Term 3': { boys: { rate: 91, present: 18, absent: 1, late: 1, total: 20 }, girls: { rate: 94, present: 17, absent: 1, late: 0, total: 18 } },
  },
};

export default function ReportsScreen() {
  const [reportType, setReportType] = useState<ReportType>('Performance');
  const [term,        setTerm]      = useState('Term 2');
  const [classFilter, setClassFilter] = useState('All Classes');
  const [testType,    setTestType]  = useState('All Tests');
  const [openDropdown, setOpenDropdown] = useState<null | 'report' | 'term' | 'class' | 'test'>(null);
  const unread = 1;

  const isSingleClass = classFilter !== 'All Classes';
  const subjects = isSingleClass ? (SUBJECTS_BY_CLASS[classFilter] ?? []) : [];
  const genderAtt = isSingleClass ? GENDER_ATTENDANCE[classFilter]?.[term] : undefined;

  const perfFiltered = useMemo(
    () => isSingleClass ? classPerformance.filter(c => c.class === classFilter) : classPerformance,
    [classFilter, isSingleClass],
  );
  const attFiltered = useMemo(
    () => isSingleClass ? attendanceData.filter(a => a.class === classFilter) : attendanceData,
    [classFilter, isSingleClass],
  );

  const handleExport = () =>
    Alert.alert(
      'Export Data',
      `Exporting ${reportType} report for ${classFilter} · ${term}${testType !== 'All Tests' ? ' · ' + testType : ''}.`,
    );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)' as any)}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Reports</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)/notifications' as any)}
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('5%') }}>

        {/* Filter dropdowns */}
        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Report:</Text>
          <FormDropdown
            placeholder="Select report"
            value={reportType}
            options={REPORT_TYPES as unknown as string[]}
            open={openDropdown === 'report'}
            onToggle={() => setOpenDropdown(openDropdown === 'report' ? null : 'report')}
            onSelect={v => { setReportType(v as ReportType); setOpenDropdown(null); }}
          />
        </View>

        <View style={styles.filterGrid}>
          <View style={styles.halfField}>
            <Text style={styles.fieldLabel}>Term:</Text>
            <FormDropdown
              placeholder="Term"
              value={term}
              options={TERMS}
              open={openDropdown === 'term'}
              onToggle={() => setOpenDropdown(openDropdown === 'term' ? null : 'term')}
              onSelect={v => { setTerm(v); setOpenDropdown(null); }}
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.fieldLabel}>Class:</Text>
            <FormDropdown
              placeholder="Class"
              value={classFilter}
              options={CLASSES}
              open={openDropdown === 'class'}
              onToggle={() => setOpenDropdown(openDropdown === 'class' ? null : 'class')}
              onSelect={v => { setClassFilter(v); setOpenDropdown(null); }}
            />
          </View>
        </View>

        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Test Type:</Text>
          <FormDropdown
            placeholder="Select test"
            value={testType}
            options={TEST_TYPES}
            open={openDropdown === 'test'}
            onToggle={() => setOpenDropdown(openDropdown === 'test' ? null : 'test')}
            onSelect={v => { setTestType(v); setOpenDropdown(null); }}
          />
        </View>

        {/* ── Performance view ── */}
        {reportType === 'Performance' && (
          <>
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>
                {isSingleClass ? `${classFilter} · Subject Performance` : 'Class Performance'} · {term}
              </Text>
              <Text style={styles.chartSub}>{testType === 'All Tests' ? 'Average across all tests' : testType}</Text>
              <BarChart
                yLabel="Avg score (%)"
                items={
                  isSingleClass
                    ? subjects.map(s => ({ label: s.subject, value: s.avg, color: s.color }))
                    : perfFiltered.map(c => ({ label: c.class, value: c.avg, color: c.color }))
                }
                yMax={100}
              />
            </View>

            {isSingleClass ? (
              <>
                <Text style={styles.sectionTitle}>Subject Breakdown · {classFilter}</Text>
                {subjects.map((s, i) => (
                  <View key={i} style={[styles.perfCard, { borderLeftColor: s.color }]}>
                    <View style={styles.perfRow}>
                      <View style={styles.perfInfo}>
                        <Text style={styles.perfClass}>{s.subject}</Text>
                        <Text style={styles.perfStudents}>Subject average</Text>
                      </View>
                      <View style={styles.perfRight}>
                        <View style={styles.barWrap}>
                          <View style={styles.barTrack}>
                            <View style={[styles.barFill, { width: `${s.avg}%`, backgroundColor: s.color }]} />
                          </View>
                          <Text style={[styles.avgText, { color: s.color }]}>{s.avg}%</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </>
            ) : (
              <>
                <Text style={styles.sectionTitle}>Class Breakdown</Text>
                {perfFiltered.map((c, i) => (
              <View key={i} style={[styles.perfCard, { borderLeftColor: c.color }]}>
                <View style={styles.perfRow}>
                  <View style={styles.perfInfo}>
                    <Text style={styles.perfClass}>{c.class}</Text>
                    <Text style={styles.perfStudents}>{c.students} students</Text>
                  </View>
                  <View style={styles.perfRight}>
                    <View style={styles.barWrap}>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${c.avg}%`, backgroundColor: c.color }]} />
                      </View>
                      <Text style={[styles.avgText, { color: c.color }]}>{c.avg}%</Text>
                    </View>
                    <View style={styles.gradeRow}>
                      <View style={[styles.gradeBadge, { backgroundColor: `${c.color}18` }]}>
                        <Text style={[styles.gradeText, { color: c.color }]}>{c.grade}</Text>
                      </View>
                      <Text style={[styles.trendText, {
                        color: c.trend.startsWith('+') ? '#059669' : c.trend === '0%' ? '#9CA3AF' : '#EF4444',
                      }]}>{c.trend}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
              </>
            )}
          </>
        )}

        {/* ── Attendance view ── */}
        {reportType === 'Attendance' && (
          <>
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>
                {isSingleClass && genderAtt ? `${classFilter} · Attendance by Gender` : 'Attendance Rate'} · {term}
              </Text>
              <Text style={styles.chartSub}>
                {isSingleClass && genderAtt ? 'Boys vs Girls attendance' : 'Percentage of students present'}
              </Text>
              <BarChart
                yLabel="Attendance (%)"
                items={
                  isSingleClass && genderAtt
                    ? [
                        { label: 'Boys',  value: genderAtt.boys.rate,  color: '#3B82F6' },
                        { label: 'Girls', value: genderAtt.girls.rate, color: '#EC4899' },
                      ]
                    : attFiltered.map(a => ({
                        label: a.class,
                        value: a.rate,
                        color: a.rate >= 90 ? '#059669' : '#F59E0B',
                      }))
                }
                yMax={100}
              />
            </View>

            {isSingleClass && genderAtt ? (
              <>
                <Text style={styles.sectionTitle}>Gender Breakdown · {classFilter}</Text>
                {[
                  { key: 'Boys',  symbol: '♂', stat: genderAtt.boys,  color: '#3B82F6', bg: '#DBEAFE' },
                  { key: 'Girls', symbol: '♀', stat: genderAtt.girls, color: '#EC4899', bg: '#FCE7F3' },
                ].map((g, i) => (
                  <View key={i} style={[styles.attCard, { borderLeftWidth: 4, borderLeftColor: g.color }]}>
                    <View style={styles.attHeader}>
                      <View style={styles.genderHeaderLeft}>
                        <View style={[styles.genderIcon, { backgroundColor: g.bg }]}>
                          <Text style={[styles.genderIconText, { color: g.color }]}>{g.symbol}</Text>
                        </View>
                        <View>
                          <Text style={styles.attClass}>{g.key}</Text>
                          <Text style={styles.genderTotal}>{g.stat.total} students</Text>
                        </View>
                      </View>
                      <Text style={[styles.attRate, { color: g.color }]}>{g.stat.rate}%</Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${g.stat.rate}%`, backgroundColor: g.color }]} />
                    </View>
                    <View style={styles.attStats}>
                      <View style={styles.attStat}>
                        <View style={[styles.attDot, { backgroundColor: '#059669' }]} />
                        <Text style={styles.attStatText}>Present: {g.stat.present}</Text>
                      </View>
                      <View style={styles.attStat}>
                        <View style={[styles.attDot, { backgroundColor: '#EF4444' }]} />
                        <Text style={styles.attStatText}>Absent: {g.stat.absent}</Text>
                      </View>
                      <View style={styles.attStat}>
                        <View style={[styles.attDot, { backgroundColor: '#F59E0B' }]} />
                        <Text style={styles.attStatText}>Late: {g.stat.late}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </>
            ) : (
              <>
                <Text style={styles.sectionTitle}>Attendance by Class</Text>
                {attFiltered.map((a, i) => (
                  <View key={i} style={styles.attCard}>
                    <View style={styles.attHeader}>
                      <Text style={styles.attClass}>{a.class}</Text>
                      <Text style={[styles.attRate, { color: a.rate >= 90 ? '#059669' : '#F59E0B' }]}>{a.rate}%</Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, {
                        width: `${a.rate}%`,
                        backgroundColor: a.rate >= 90 ? '#059669' : '#F59E0B',
                      }]} />
                    </View>
                    <View style={styles.attStats}>
                      <View style={styles.attStat}>
                        <View style={[styles.attDot, { backgroundColor: '#059669' }]} />
                        <Text style={styles.attStatText}>Present: {a.present}</Text>
                      </View>
                      <View style={styles.attStat}>
                        <View style={[styles.attDot, { backgroundColor: '#EF4444' }]} />
                        <Text style={styles.attStatText}>Absent: {a.absent}</Text>
                      </View>
                      <View style={styles.attStat}>
                        <View style={[styles.attDot, { backgroundColor: '#F59E0B' }]} />
                        <Text style={styles.attStatText}>Late: {a.late}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </>
            )}
          </>
        )}

        {/* ── Overview view ── */}
        {reportType === 'Overview' && (
          <>
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>
                {isSingleClass ? `${classFilter} · Subject Overview` : 'School Overview'} · {term}
              </Text>
              <Text style={styles.chartSub}>
                {isSingleClass ? 'Average score per subject' : 'Average performance per class'}
              </Text>
              <BarChart
                yLabel="Score (%)"
                items={
                  isSingleClass
                    ? subjects.map(s => ({ label: s.subject, value: s.avg, color: s.color }))
                    : classPerformance.map(c => ({ label: c.class, value: c.avg, color: '#38BDF8' }))
                }
                yMax={100}
              />
            </View>

            <Text style={styles.sectionTitle}>Summary</Text>
            <View style={styles.overviewGrid}>
              {overview.map((o, i) => (
                <View key={i} style={[styles.overviewBigCard, { backgroundColor: o.bg }]}>
                  <View style={[styles.overviewIconWrap, { backgroundColor: o.color }]}>
                    <o.icon size={wp('6%')} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.overviewBigValue, { color: o.color }]}>{o.value}</Text>
                  <Text style={[styles.overviewBigLabel, { color: o.color }]}>{o.label}</Text>
                </View>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: hp('2%') }]}>Top Performing Students</Text>
            {topStudents.map((s, i) => (
              <View key={i} style={styles.topCard}>
                <View style={styles.topRow}>
                  <View style={[
                    styles.rankBubble,
                    i === 0 && { backgroundColor: '#F59E0B' },
                    i === 1 && { backgroundColor: '#9CA3AF' },
                    i === 2 && { backgroundColor: '#CD7C54' },
                  ]}>
                    <Text style={[styles.rankText, i < 3 && { color: '#FFFFFF' }]}>{i + 1}</Text>
                  </View>
                  <View style={styles.topInfo}>
                    <Text style={styles.topName}>{s.name}</Text>
                    <Text style={styles.topClass}>{s.class}</Text>
                  </View>
                  <View style={styles.topScoreWrap}>
                    <Text style={styles.topScore}>{s.score}</Text>
                    <View style={styles.gradePill}>
                      <Text style={styles.gradePillText}>{s.grade}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Export */}
        <View style={{ paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') }}>
          <TouchableOpacity style={styles.exportBtn} activeOpacity={0.85} onPress={handleExport}>
            <LinearGradient colors={['#F59E0B', '#D97706'] as const} style={styles.exportBtnInner}>
              <Download size={wp('4.5%')} color="#FFFFFF" />
              <Text style={styles.exportBtnText}>EXPORT DATA</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Bar chart (View-based) ── */
function BarChart({ items, yMax, yLabel }: {
  items: { label: string; value: number; color: string }[];
  yMax: number;
  yLabel: string;
}) {
  const chartHeight = hp('22%');
  const yTicks = [yMax, Math.round(yMax * 0.75), Math.round(yMax * 0.5), Math.round(yMax * 0.25), 0];

  return (
    <View style={styles.chartWrap}>
      <View style={styles.chartArea}>
        {/* Y axis labels */}
        <View style={[styles.yAxis, { height: chartHeight }]}>
          {yTicks.map(t => (
            <Text key={t} style={styles.yTickLabel}>{t}</Text>
          ))}
        </View>

        {/* Plot */}
        <View style={[styles.plot, { height: chartHeight }]}>
          {/* Grid lines */}
          {yTicks.map((_, i) => (
            <View key={i} style={[styles.gridLine, { top: `${(i / (yTicks.length - 1)) * 100}%` as `${number}%` }]} />
          ))}

          {/* Bars */}
          <View style={styles.barsRow}>
            {items.map((it, i) => {
              const h = Math.max((it.value / yMax) * 100, 2);
              return (
                <View key={i} style={styles.barCol}>
                  <View style={styles.barColInner}>
                    <View
                      style={[
                        styles.chartBar,
                        { height: `${h}%`, backgroundColor: it.color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* X labels */}
      <View style={styles.xLabelsRow}>
        <View style={{ width: wp('8%') }} />
        {items.map((it, i) => (
          <View key={i} style={styles.xLabelCol}>
            <Text style={styles.xLabel} numberOfLines={1}>{it.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.yAxisLabel}>{yLabel}</Text>
    </View>
  );
}

/* ── Form dropdown ── */
function FormDropdown({ placeholder, value, options, open, onToggle, onSelect }: {
  placeholder: string;
  value: string;
  options: string[];
  open: boolean;
  onToggle: () => void;
  onSelect: (v: string) => void;
}) {
  return (
    <View>
      <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.8} onPress={onToggle}>
        <Text style={[styles.dropdownText, !value && styles.dropdownPlaceholder]}>
          {value || placeholder}
        </Text>
        {open
          ? <ChevronUp   size={wp('4.5%')} color="#6B7280" />
          : <ChevronDown size={wp('4.5%')} color="#6B7280" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          <ScrollView style={{ maxHeight: hp('30%') }} nestedScrollEnabled>
            {options.map(opt => {
              const selected = opt === value;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.dropdownItem, selected && styles.dropdownItemActive]}
                  onPress={() => onSelect(opt)}
                >
                  <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextActive]}>
                    {opt}
                  </Text>
                  {selected && <Check size={wp('4%')} color="#38BDF8" />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },

  /* Fields */
  fieldWrap: { paddingHorizontal: wp('4%'), paddingTop: hp('2%') },
  fieldLabel: { fontSize: wp('3.5%'), color: '#374151', fontWeight: '700', marginBottom: hp('0.7%') },
  filterGrid: {
    flexDirection: 'row',
    paddingHorizontal: wp('4%'), paddingTop: hp('2%'),
    gap: wp('3%') as any,
  },
  halfField: { flex: 1 },

  /* Dropdown */
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', borderRadius: wp('8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.3%'),
  },
  dropdownText: { fontSize: wp('3.8%'), color: '#1F2937', fontWeight: '600' },
  dropdownPlaceholder: { color: '#9CA3AF', fontWeight: '400' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    marginTop: hp('0.5%'), paddingVertical: hp('0.5%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: wp('5%'), paddingVertical: hp('1.2%'),
  },
  dropdownItemActive: { backgroundColor: '#E0F2FE' },
  dropdownItemText: { fontSize: wp('3.7%'), color: '#1F2937' },
  dropdownItemTextActive: { color: '#0369A1', fontWeight: '700' },

  /* Chart card */
  chartCard: {
    marginHorizontal: wp('4%'), marginTop: hp('3%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: wp('4%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  chartTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  chartSub: { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.3%'), marginBottom: hp('1.5%') },

  chartWrap: { },
  chartArea: { flexDirection: 'row' },
  yAxis: { width: wp('8%'), justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: wp('1%') },
  yTickLabel: { fontSize: wp('2.5%'), color: '#9CA3AF' },
  plot: { flex: 1, position: 'relative' },
  gridLine: {
    position: 'absolute', left: 0, right: 0, height: 1,
    backgroundColor: '#F3F4F6',
  },
  barsRow: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: wp('1.5%'), paddingHorizontal: wp('1%') },
  barCol: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', height: '100%' },
  barColInner: { width: '70%', height: '100%', justifyContent: 'flex-end' },
  chartBar: { width: '100%', borderTopLeftRadius: 4, borderTopRightRadius: 4 },

  xLabelsRow: { flexDirection: 'row', marginTop: hp('0.8%') },
  xLabelCol: { flex: 1, alignItems: 'center', paddingHorizontal: wp('0.5%') },
  xLabel: { fontSize: wp('2.6%'), color: '#6B7280', textAlign: 'center' },
  yAxisLabel: { fontSize: wp('2.6%'), color: '#9CA3AF', textAlign: 'center', marginTop: hp('1%') },

  /* Section */
  sectionTitle: {
    fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937',
    paddingHorizontal: wp('4%'), paddingTop: hp('3%'), marginBottom: hp('1.2%'),
  },

  /* Performance card */
  perfCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
    padding: hp('1.5%'),
    marginHorizontal: wp('4%'), marginBottom: hp('1%'),
    borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  perfRow: { flexDirection: 'row', alignItems: 'center' },
  perfInfo: { flex: 1 },
  perfClass: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  perfStudents: { fontSize: wp('3%'), color: '#6B7280', marginTop: hp('0.2%') },
  perfRight: { flex: 1.5 },
  barWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.5%') },
  barTrack: { flex: 1, height: hp('0.8%'), backgroundColor: '#E5E7EB', borderRadius: wp('2%'), overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: wp('2%') },
  avgText: { fontSize: wp('3.5%'), fontWeight: '700', width: wp('9%') },
  gradeRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  gradeBadge: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%') },
  gradeText: { fontSize: wp('3%'), fontWeight: '700' },
  trendText: { fontSize: wp('3%'), fontWeight: '600' },

  /* Attendance card */
  attCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
    padding: hp('1.5%'),
    marginHorizontal: wp('4%'), marginBottom: hp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  attHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('0.8%') },
  attClass: { fontSize: wp('4%'), fontWeight: '700', color: '#1F2937' },
  attRate: { fontSize: wp('4%'), fontWeight: '800' },
  attStats: { flexDirection: 'row', gap: wp('4%'), marginTop: hp('0.8%') },
  attStat: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  attDot: { width: wp('2%'), height: wp('2%'), borderRadius: wp('1%') },
  attStatText: { fontSize: wp('3%'), color: '#6B7280' },

  /* Gender breakdown */
  genderHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  genderIcon: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  genderIconText: { fontSize: wp('5%'), fontWeight: '800' },
  genderTotal: { fontSize: wp('3%'), color: '#6B7280', marginTop: hp('0.2%') },

  /* Overview grid */
  overviewGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%') as any,
    paddingHorizontal: wp('4%'),
  },
  overviewBigCard: { width: '47%', borderRadius: wp('4%'), padding: hp('2%'), alignItems: 'center', gap: hp('0.5%') },
  overviewIconWrap: { width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'), justifyContent: 'center', alignItems: 'center', marginBottom: hp('0.5%') },
  overviewBigValue: { fontSize: wp('6%'), fontWeight: 'bold' },
  overviewBigLabel: { fontSize: wp('3%'), fontWeight: '600', textAlign: 'center' },

  /* Top students */
  topCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
    padding: hp('1.5%'),
    marginHorizontal: wp('4%'), marginBottom: hp('1%'),
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  rankBubble: { width: wp('8%'), height: wp('8%'), borderRadius: wp('4%'), backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center' },
  rankText: { fontSize: wp('3.8%'), fontWeight: '800', color: '#0369A1' },
  topInfo: { flex: 1 },
  topName: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  topClass: { fontSize: wp('3%'), color: '#6B7280' },
  topScoreWrap: { alignItems: 'flex-end', gap: hp('0.3%') },
  topScore: { fontSize: wp('4%'), fontWeight: '800', color: '#0369A1' },
  gradePill: { backgroundColor: '#E0F2FE', paddingHorizontal: wp('2%'), paddingVertical: hp('0.1%'), borderRadius: wp('2%') },
  gradePillText: { fontSize: wp('2.8%'), fontWeight: '700', color: '#0369A1' },

  /* Export */
  exportBtn: { borderRadius: wp('3.5%'), overflow: 'hidden' },
  exportBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.8%'),
  },
  exportBtnText: { fontSize: wp('4%'), fontWeight: '800', color: '#FFFFFF', letterSpacing: 1 },
});
