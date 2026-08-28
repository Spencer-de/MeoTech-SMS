import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, ThumbsUp, ThumbsDown, Award, AlertTriangle,
  Smile, Frown, Clock,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const FILTERS = ['All', 'Positive', 'Negative'] as const;
type Filter = typeof FILTERS[number];

type BehaviourEvent = {
  id: number;
  type: 'positive' | 'negative';
  category: string;
  description: string;
  teacher: string;
  subject: string;
  date: string;
  points: number;
};

const events: BehaviourEvent[] = [
  { id: 1, type: 'positive', category: 'Excellent Work',       description: 'Outstanding performance on the calculus quiz — top of the class.',          teacher: 'Mr. Smith',   subject: 'Mathematics', date: 'Apr 20, 2025', points: 5 },
  { id: 2, type: 'positive', category: 'Helping Others',        description: 'Helped a classmate understand wave motion concepts after class.',           teacher: 'Ms. Lee',     subject: 'Physics',     date: 'Apr 18, 2025', points: 3 },
  { id: 3, type: 'negative', category: 'Late to Class',         description: 'Arrived 10 minutes late to morning lesson without notice.',                 teacher: 'Mrs. Adams',  subject: 'English',     date: 'Apr 17, 2025', points: -2 },
  { id: 4, type: 'positive', category: 'Leadership',            description: 'Led a productive group discussion on World War II causes.',                  teacher: 'Mr. Brown',   subject: 'History',     date: 'Apr 15, 2025', points: 4 },
  { id: 5, type: 'negative', category: 'Missed Homework',       description: 'Did not submit organic chemistry worksheet by deadline.',                   teacher: 'Dr. Patel',   subject: 'Chemistry',   date: 'Apr 14, 2025', points: -3 },
  { id: 6, type: 'positive', category: 'Creative Thinking',     description: 'Presented an excellent essay analysis with original insights.',             teacher: 'Mrs. Adams',  subject: 'English',     date: 'Apr 12, 2025', points: 4 },
  { id: 7, type: 'positive', category: 'Class Participation',   description: 'Consistently active and thoughtful in biology lab discussions.',            teacher: 'Ms. Green',   subject: 'Biology',     date: 'Apr 10, 2025', points: 3 },
  { id: 8, type: 'negative', category: 'Disruptive Behaviour',  description: 'Talking during the physics lecture despite warnings.',                       teacher: 'Ms. Lee',     subject: 'Physics',     date: 'Apr 08, 2025', points: -2 },
];

export default function BehaviourScreen() {
  const [activeFilter, setActiveFilter] = useState<Filter>('All');

  const positive = events.filter(e => e.type === 'positive');
  const negative = events.filter(e => e.type === 'negative');
  const totalPoints = events.reduce((sum, e) => sum + e.points, 0);

  const filtered = activeFilter === 'All'
    ? events
    : events.filter(e => e.type === activeFilter.toLowerCase());

  const counts = {
    All:      events.length,
    Positive: positive.length,
    Negative: negative.length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)')}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>My Behaviour</Text>
            <Text style={styles.headerSub}>Term progress & conduct record</Text>
          </View>
        </View>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Award size={wp('5%')} color="#FCD34D" />
            <Text style={styles.summaryNum}>{totalPoints > 0 ? `+${totalPoints}` : totalPoints}</Text>
            <Text style={styles.summaryLabel}>Total Points</Text>
          </View>
          <View style={styles.summaryCard}>
            <ThumbsUp size={wp('5%')} color="#86EFAC" />
            <Text style={styles.summaryNum}>{positive.length}</Text>
            <Text style={styles.summaryLabel}>Positive</Text>
          </View>
          <View style={styles.summaryCard}>
            <ThumbsDown size={wp('5%')} color="#FCA5A5" />
            <Text style={styles.summaryNum}>{negative.length}</Text>
            <Text style={styles.summaryLabel}>Negative</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.chipActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>{f}</Text>
            <View style={[styles.chipBadge, activeFilter === f && styles.chipBadgeActive]}>
              <Text style={[styles.chipBadgeText, activeFilter === f && styles.chipBadgeTextActive]}>
                {counts[f]}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Smile size={wp('14%')} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No entries yet</Text>
            <Text style={styles.emptyText}>Nothing to show in this category.</Text>
          </View>
        ) : (
          filtered.map(e => {
            const positive = e.type === 'positive';
            const color = positive ? '#10B981' : '#EF4444';
            const bg = positive ? '#D1FAE5' : '#FEE2E2';
            const Icon = positive ? Smile : Frown;
            return (
              <Card key={e.id} style={[styles.eventCard, { borderLeftColor: color }]}>
                <View style={styles.eventTop}>
                  <View style={[styles.eventIcon, { backgroundColor: bg }]}>
                    <Icon size={wp('5%')} color={color} />
                  </View>
                  <View style={styles.eventBody}>
                    <View style={styles.eventTitleRow}>
                      <Text style={styles.eventCategory}>{e.category}</Text>
                      <Text style={[styles.eventPoints, { color }]}>
                        {e.points > 0 ? `+${e.points}` : e.points}
                      </Text>
                    </View>
                    <Text style={styles.eventDesc}>{e.description}</Text>
                    <View style={styles.eventMeta}>
                      <View style={[styles.subjectTag, { backgroundColor: `${color}18` }]}>
                        <Text style={[styles.subjectTagText, { color }]}>{e.subject}</Text>
                      </View>
                      <Text style={styles.eventTeacher}>{e.teacher}</Text>
                      <View style={styles.eventDateWrap}>
                        <Clock size={wp('3%')} color="#9CA3AF" />
                        <Text style={styles.eventDate}>{e.date}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            );
          })
        )}

        {/* Tip banner */}
        {filtered.length > 0 && (
          <View style={styles.tipBanner}>
            <AlertTriangle size={wp('4%')} color="#8B5CF6" />
            <Text style={styles.tipText}>
              Behaviour points are reviewed each term. Keep up the good work to earn rewards!
            </Text>
          </View>
        )}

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

  summaryRow: { flexDirection: 'row', gap: wp('3%') },
  summaryCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: wp('3%'),
    paddingVertical: hp('1.5%'),
    alignItems: 'center',
    gap: hp('0.4%'),
  },
  summaryNum: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  summaryLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)' },

  filterRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    gap: wp('2%'),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp('0.9%'),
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
    minWidth: wp('5%'),
    alignItems: 'center',
  },
  chipBadgeActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  chipBadgeText: { fontSize: wp('3%'), color: '#6B7280', fontWeight: '700' },
  chipBadgeTextActive: { color: '#FFFFFF' },

  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2%'), gap: hp('1.2%') },

  eventCard: { padding: hp('1.5%'), borderLeftWidth: wp('1.2%'), borderRadius: wp('4%') },
  eventTop: { flexDirection: 'row', gap: wp('3%') },
  eventIcon: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('3%'),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  eventBody: { flex: 1 },
  eventTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('0.4%') },
  eventCategory: { flex: 1, fontSize: wp('4%'), fontWeight: '700', color: '#111827', marginRight: wp('2%') },
  eventPoints: { fontSize: wp('4%'), fontWeight: 'bold' },
  eventDesc: { fontSize: wp('3.3%'), color: '#6B7280', lineHeight: wp('5%'), marginBottom: hp('0.8%') },
  eventMeta: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), flexWrap: 'wrap' },
  subjectTag: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.2%'), borderRadius: wp('2%') },
  subjectTagText: { fontSize: wp('2.8%'), fontWeight: '700' },
  eventTeacher: { fontSize: wp('3%'), color: '#6B7280', fontWeight: '500' },
  eventDateWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), marginLeft: 'auto' },
  eventDate: { fontSize: wp('3%'), color: '#9CA3AF' },

  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2.5%'),
    backgroundColor: '#EDE9FE',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    borderRadius: wp('3%'),
    marginTop: hp('1%'),
  },
  tipText: { flex: 1, fontSize: wp('3.2%'), color: '#5B21B6', lineHeight: wp('4.5%') },

  empty: { alignItems: 'center', paddingTop: hp('10%'), gap: hp('1.2%') },
  emptyTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#6B7280' },
  emptyText: { fontSize: wp('3.4%'), color: '#9CA3AF' },
});
