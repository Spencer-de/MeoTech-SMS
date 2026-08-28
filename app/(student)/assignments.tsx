import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Home, BookOpen, Clock, ChevronRight, AlertCircle, CheckCircle2, Circle } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const FILTERS = ['All', 'Pending', 'Submitted', 'Overdue'];

const assignments = [
  {
    id: 1,
    title: 'Calculus Problem Set 4',
    subject: 'Mathematics',
    teacher: 'Mr. Smith',
    due: 'Apr 22, 2025',
    status: 'Pending',
    color: '#8B5CF6',
    points: 50,
    questions: 5,
    description: 'Solve integration and differentiation problems from Chapter 4.',
  },
  {
    id: 2,
    title: 'Wave Motion Lab Report',
    subject: 'Physics',
    teacher: 'Ms. Lee',
    due: 'Apr 20, 2025',
    status: 'Submitted',
    color: '#3B82F6',
    points: 40,
    questions: 4,
    description: 'Write a full lab report on the wave motion experiment conducted in class.',
  },
  {
    id: 3,
    title: 'Essay: Modern Literature',
    subject: 'English',
    teacher: 'Mrs. Adams',
    due: 'Apr 25, 2025',
    status: 'Pending',
    color: '#10B981',
    points: 60,
    questions: 3,
    description: 'Write a 500-word essay comparing two modern literary works.',
  },
  {
    id: 4,
    title: 'Organic Chemistry Worksheet',
    subject: 'Chemistry',
    teacher: 'Dr. Patel',
    due: 'Apr 18, 2025',
    status: 'Overdue',
    color: '#EF4444',
    points: 30,
    questions: 6,
    description: 'Complete all exercises on organic compound nomenclature.',
  },
  {
    id: 5,
    title: 'Cell Division Diagram',
    subject: 'Biology',
    teacher: 'Ms. Green',
    due: 'Apr 23, 2025',
    status: 'Submitted',
    color: '#F59E0B',
    points: 25,
    questions: 4,
    description: 'Label and describe the stages of mitosis and meiosis.',
  },
  {
    id: 6,
    title: 'World War II Timeline',
    subject: 'History',
    teacher: 'Mr. Brown',
    due: 'Apr 26, 2025',
    status: 'Pending',
    color: '#6366F1',
    points: 35,
    questions: 5,
    description: 'Create a detailed timeline of major events in World War II.',
  },
];

const statusConfig: Record<string, { bg: string; text: string; icon: typeof CheckCircle2 }> = {
  Pending:   { bg: '#FEF3C7', text: '#D97706',  icon: Circle },
  Submitted: { bg: '#D1FAE5', text: '#059669',  icon: CheckCircle2 },
  Overdue:   { bg: '#FEE2E2', text: '#DC2626',  icon: AlertCircle },
};

const counts = {
  All:       assignments.length,
  Pending:   assignments.filter(a => a.status === 'Pending').length,
  Submitted: assignments.filter(a => a.status === 'Submitted').length,
  Overdue:   assignments.filter(a => a.status === 'Overdue').length,
};

export default function AssignmentsScreen() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = activeFilter === 'All'
    ? assignments
    : assignments.filter(a => a.status === activeFilter);

  return (
    <SafeAreaView style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
          <Home size={wp('5%')} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Assignments</Text>
        <Text style={styles.headerSub}>Track, complete & submit your work</Text>

        {/* Summary Row */}
        <View style={styles.summaryRow}>
          {(['Pending', 'Submitted', 'Overdue'] as const).map(s => (
            <View key={s} style={styles.summaryCard}>
              <Text style={styles.summaryNum}>{counts[s]}</Text>
              <Text style={styles.summaryLabel}>{s}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.chipActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>
              {f}
            </Text>
            <View style={[styles.chipBadge, activeFilter === f && styles.chipBadgeActive]}>
              <Text style={[styles.chipBadgeText, activeFilter === f && styles.chipBadgeTextActive]}>
                {counts[f as keyof typeof counts]}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Assignment List */}
      <ScrollView showsVerticalScrollIndicator={false} style={styles.list} contentContainerStyle={styles.listContent}>
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <BookOpen size={wp('16%')} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No assignments here</Text>
            <Text style={styles.emptyText}>Nothing in this category yet.</Text>
          </View>
        ) : (
          filtered.map(a => {
            const cfg = statusConfig[a.status];
            const StatusIcon = cfg.icon;
            return (
              <TouchableOpacity
                key={a.id}
                activeOpacity={0.85}
                onPress={() => router.push({
                  pathname: '/(student)/assignment-detail',
                  params: { id: String(a.id) },
                })}
              >
                <Card style={[styles.card, { borderLeftColor: a.color, borderLeftWidth: wp('1.2%') }]}>
                  {/* Top Row */}
                  <View style={styles.cardTop}>
                    <View style={[styles.subjectBadge, { backgroundColor: `${a.color}18` }]}>
                      <Text style={[styles.subjectText, { color: a.color }]}>{a.subject}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                      <StatusIcon size={wp('3%')} color={cfg.text} />
                      <Text style={[styles.statusText, { color: cfg.text }]}>{a.status}</Text>
                    </View>
                  </View>

                  {/* Title */}
                  <Text style={styles.cardTitle}>{a.title}</Text>
                  <Text style={styles.cardDesc} numberOfLines={2}>{a.description}</Text>

                  {/* Meta Row */}
                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Clock size={wp('3.5%')} color="#9CA3AF" />
                      <Text style={styles.metaText}>Due {a.due}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <BookOpen size={wp('3.5%')} color="#9CA3AF" />
                      <Text style={styles.metaText}>{a.questions} questions · {a.points} pts</Text>
                    </View>
                  </View>

                  {/* Footer */}
                  <View style={styles.cardFooter}>
                    <Text style={styles.teacherText}>{a.teacher}</Text>
                    <View style={[styles.actionBtn, { backgroundColor: a.status === 'Submitted' ? '#F3F4F6' : a.color }]}>
                      <Text style={[styles.actionText, { color: a.status === 'Submitted' ? '#6B7280' : '#FFFFFF' }]}>
                        {a.status === 'Pending' ? 'Start' : a.status === 'Overdue' ? 'Submit Now' : 'Review'}
                      </Text>
                      <ChevronRight size={wp('3.5%')} color={a.status === 'Submitted' ? '#6B7280' : '#FFFFFF'} />
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  backBtn: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('1.5%'),
  },

  header: {
    paddingHorizontal: wp('5%'),
    paddingTop: hp('2%'),
    paddingBottom: hp('3%'),
  },
  headerTitle: { fontSize: wp('6.5%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('0.4%') },
  headerSub: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.8)', marginBottom: hp('2%') },

  summaryRow: { flexDirection: 'row', gap: wp('3%') },
  summaryCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: wp('3%'),
    paddingVertical: hp('1.2%'),
    alignItems: 'center',
  },
  summaryNum: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  summaryLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  filterRow: { flexGrow: 0, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  filterContent: { paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'), gap: wp('2%') },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'),
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: wp('1.5%'),
  },
  chipActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
  chipText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF' },
  chipBadge: {
    backgroundColor: '#E5E7EB',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('1.5%'),
    paddingVertical: hp('0.1%'),
    minWidth: wp('5%'),
    alignItems: 'center',
  },
  chipBadgeActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  chipBadgeText: { fontSize: wp('3%'), color: '#6B7280', fontWeight: '700' },
  chipBadgeTextActive: { color: '#FFFFFF' },

  list: { flex: 1 },
  listContent: { paddingHorizontal: wp('4%'), paddingTop: hp('2%'), paddingBottom: hp('4%'), gap: hp('1.5%') },

  card: { padding: hp('2%'), borderRadius: wp('4%') },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('1%') },
  subjectBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'), borderRadius: wp('2%') },
  subjectText: { fontSize: wp('3%'), fontWeight: '700' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('1%'),
    paddingHorizontal: wp('2%'),
    paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'),
  },
  statusText: { fontSize: wp('3%'), fontWeight: '600' },

  cardTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#111827', marginBottom: hp('0.5%') },
  cardDesc: { fontSize: wp('3.5%'), color: '#6B7280', lineHeight: wp('5%'), marginBottom: hp('1.2%') },

  metaRow: { flexDirection: 'row', gap: wp('4%'), marginBottom: hp('1.5%') },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  metaText: { fontSize: wp('3.2%'), color: '#9CA3AF' },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  teacherText: { fontSize: wp('3.5%'), color: '#374151', fontWeight: '500' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('3.5%'),
    paddingVertical: hp('0.8%'),
    borderRadius: wp('5%'),
    gap: wp('1%'),
  },
  actionText: { fontSize: wp('3.5%'), fontWeight: '700' },

  emptyState: { alignItems: 'center', paddingTop: hp('12%'), gap: hp('1.5%') },
  emptyTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#6B7280' },
  emptyText: { fontSize: wp('3.5%'), color: '#9CA3AF' },
});
