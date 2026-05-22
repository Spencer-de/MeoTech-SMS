import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, StickyNote, Clock, BookOpen } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

const FILTERS = ['All', 'Mathematics', 'Physics', 'English', 'Chemistry'];

const notes = [
  { id: 1, title: 'Differentiation Rules', subject: 'Mathematics', color: '#8B5CF6', bg: '#EDE9FE', date: 'Apr 18', preview: 'Power rule: d/dx[xⁿ] = nxⁿ⁻¹. Chain rule: d/dx[f(g(x))] = f\'(g(x))·g\'(x). Product rule...' },
  { id: 2, title: 'Wave Properties Summary', subject: 'Physics', color: '#3B82F6', bg: '#DBEAFE', date: 'Apr 17', preview: 'Amplitude, wavelength, frequency, period. v = fλ. Transverse vs longitudinal waves...' },
  { id: 3, title: 'Literary Devices Cheat Sheet', subject: 'English', color: '#10B981', bg: '#D1FAE5', date: 'Apr 15', preview: 'Metaphor, simile, alliteration, personification, hyperbole, onomatopoeia...' },
  { id: 4, title: 'Organic Nomenclature Rules', subject: 'Chemistry', color: '#EF4444', bg: '#FEE2E2', date: 'Apr 14', preview: 'Alkanes: -ane suffix. Alkenes: -ene. Alkynes: -yne. IUPAC naming: find longest chain...' },
  { id: 5, title: 'Integration Techniques', subject: 'Mathematics', color: '#8B5CF6', bg: '#EDE9FE', date: 'Apr 12', preview: 'Substitution method: let u = g(x). Integration by parts: ∫u dv = uv − ∫v du...' },
  { id: 6, title: 'Essay Structure Guide', subject: 'English', color: '#10B981', bg: '#D1FAE5', date: 'Apr 10', preview: 'Introduction: hook + context + thesis. Body paragraphs: topic sentence + evidence + analysis...' },
];

export default function NotesScreen() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = activeFilter === 'All'
    ? notes
    : notes.filter(n => n.subject === activeFilter);

  return (
    <SafeAreaView style={styles.container}>

      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>My Notes</Text>
            <Text style={styles.headerSub}>{notes.length} saved notes</Text>
          </View>
          <View style={{ width: wp('9%') }} />
        </View>
      </LinearGradient>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {FILTERS.map(f => {
            const count = f === 'All' ? notes.length : notes.filter(n => n.subject === f).length;
            return (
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
                    {count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <StickyNote size={wp('16%')} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No notes here</Text>
            <Text style={styles.emptyText}>Nothing in this category yet.</Text>
          </View>
        ) : (
          filtered.map(n => (
            <TouchableOpacity key={n.id} activeOpacity={0.85}>
              <Card style={[styles.card, { borderLeftColor: n.color, borderLeftWidth: wp('1.2%') }]}>
                <View style={styles.cardTop}>
                  <View style={[styles.subjectBadge, { backgroundColor: n.bg }]}>
                    <BookOpen size={wp('3%')} color={n.color} />
                    <Text style={[styles.subjectText, { color: n.color }]}>{n.subject}</Text>
                  </View>
                  <View style={styles.datePill}>
                    <Clock size={wp('3%')} color="#9CA3AF" />
                    <Text style={styles.dateText}>{n.date}</Text>
                  </View>
                </View>
                <Text style={styles.noteTitle}>{n.title}</Text>
                <Text style={styles.notePreview} numberOfLines={2}>{n.preview}</Text>
              </Card>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: hp('3%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: wp('9%'),
    height: wp('9%'),
    borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: wp('5.5%'),
    fontWeight: 'bold',
    color: '#FFFFFF'
  },
  headerSub: {
    fontSize: wp('3.2%'),
    color: 'rgba(255,255,255,0.8)',
    marginTop: hp('0.2%')
  },

  filterRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
    paddingVertical: hp('1.5%'),
  },
  filterContent: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: wp('3%'), gap: wp('2%'),
  },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: hp('0.9%'), paddingHorizontal: wp('3.5%'),
    borderRadius: wp('5%'), backgroundColor: '#F9FAFB',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  chipActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
  chipText: { fontSize: wp('3.8%'), color: '#6B7280', fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  chipBadge: {
    backgroundColor: '#E5E7EB', borderRadius: wp('3%'),
    paddingHorizontal: wp('1.5%'), minWidth: wp('5%'), alignItems: 'center',
    marginLeft: wp('1.5%'),
  },
  chipBadgeActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  chipBadgeText: { fontSize: wp('3.2%'), color: '#6B7280', fontWeight: '700' },
  chipBadgeTextActive: { color: '#FFFFFF' },

  list: {
    paddingHorizontal: wp('3%'),
    paddingTop: hp('2%'),
    gap: hp('1.5%')
  },

  card: {
    padding: hp('2%')
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('1%') },
  subjectBadge: { flexDirection: 'row', alignItems: 'center', gap: wp('1%'), paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'), borderRadius: wp('2%') },
  subjectText: { fontSize: wp('3%'), fontWeight: '700' },
  datePill: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  dateText: { fontSize: wp('3%'), color: '#9CA3AF' },
  noteTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#111827', marginBottom: hp('0.5%') },
  notePreview: { fontSize: wp('3.4%'), color: '#6B7280', lineHeight: wp('5%') },

  empty: { alignItems: 'center', paddingTop: hp('14%'), gap: hp('1.5%') },
  emptyTitle: { fontSize: wp('4.5%'), fontWeight: '700', color: '#6B7280' },
  emptyText: { fontSize: wp('3.5%'), color: '#9CA3AF' },
});
