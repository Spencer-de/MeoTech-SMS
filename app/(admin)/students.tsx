import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Search, Plus } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';

const FILTERS = ['All', 'Form 1', 'Form 2', 'Form 3'];

const students = [
  { id: 1, name: 'Alice Johnson',  grade: 'Form 1A', attendance: '96%', status: 'Active'   },
  { id: 2, name: 'Bob Martinez',   grade: 'Form 1B', attendance: '88%', status: 'Active'   },
  { id: 3, name: 'Carol White',    grade: 'Form 2A', attendance: '91%', status: 'Active'   },
  { id: 4, name: 'David Lee',      grade: 'Form 2B', attendance: '74%', status: 'Inactive' },
  { id: 5, name: 'Emma Davis',     grade: 'Form 3A', attendance: '98%', status: 'Active'   },
  { id: 6, name: 'Frank Wilson',   grade: 'Form 1A', attendance: '85%', status: 'Active'   },
  { id: 7, name: 'Grace Chen',     grade: 'Form 3A', attendance: '93%', status: 'Active'   },
  { id: 8, name: 'Henry Brown',    grade: 'Form 2A', attendance: '80%', status: 'Active'   },
  { id: 9, name: 'Iris Kim',       grade: 'Form 1B', attendance: '95%', status: 'Active'   },
  { id: 10, name: 'Jack Taylor',   grade: 'Form 3A', attendance: '60%', status: 'Inactive' },
];

const avatarColors = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#6366F1', '#DC2626', '#059669', '#8B5CF6', '#D97706'];

export default function StudentsScreen() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter === 'All' || s.grade.startsWith(activeFilter);
    return matchSearch && matchFilter;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.pageTitle}>Students</Text>
        <Text style={styles.pageSubtitle}>{students.length} total students</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={wp('4.5%')} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search students..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.chipActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.list}>
        {filtered.map((s, idx) => (
          <Card key={s.id} style={styles.studentCard}>
            <View style={styles.studentRow}>
              <Avatar name={s.name} size={wp('12%')} backgroundColor={avatarColors[idx % avatarColors.length]} />
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{s.name}</Text>
                <Text style={styles.studentGrade}>{s.grade}</Text>
                <Text style={styles.attendance}>Attendance: {s.attendance}</Text>
              </View>
              <View style={[styles.statusBadge, s.status === 'Active' ? styles.activeBadge : styles.inactiveBadge]}>
                <Text style={[styles.statusText, s.status === 'Active' ? styles.activeText : styles.inactiveText]}>{s.status}</Text>
              </View>
            </View>
          </Card>
        ))}
        <View style={{ height: hp('10%') }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => Alert.alert('Add Student', 'Add new student form would open here.')}
      >
        <Plus size={wp('6%')} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerBar: { paddingHorizontal: wp('5%'), paddingTop: hp('2%'), paddingBottom: hp('1%') },
  pageTitle: { fontSize: wp('6%'), fontWeight: 'bold', color: '#1F2937' },
  pageSubtitle: { fontSize: wp('3.5%'), color: '#6B7280', marginTop: hp('0.3%') },
  searchRow: { paddingHorizontal: wp('4%'), marginBottom: hp('1%') },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: wp('3%'),
    height: hp('6%'),
    gap: wp('2%'),
  },
  searchInput: { flex: 1, fontSize: wp('3.8%'), color: '#1F2937' },
  filterRow: { flexGrow: 0 },
  filterContent: { paddingHorizontal: wp('4%'), paddingBottom: hp('1.5%'), gap: wp('2%') },
  chip: { paddingHorizontal: wp('4%'), paddingVertical: hp('0.8%'), borderRadius: wp('5%'), backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB' },
  chipActive: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  chipText: { fontSize: wp('3.5%'), color: '#6B7280', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF' },
  list: { flex: 1, paddingHorizontal: wp('4%') },
  studentCard: { marginBottom: hp('1%'), padding: hp('1.5%') },
  studentRow: { flexDirection: 'row', alignItems: 'center' },
  studentInfo: { flex: 1, marginLeft: wp('3%') },
  studentName: { fontSize: wp('4%'), fontWeight: '600', color: '#1F2937' },
  studentGrade: { fontSize: wp('3.2%'), color: '#6B7280' },
  attendance: { fontSize: wp('3%'), color: '#9CA3AF' },
  statusBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'), borderRadius: wp('2%') },
  activeBadge: { backgroundColor: '#D1FAE5' },
  inactiveBadge: { backgroundColor: '#FEE2E2' },
  statusText: { fontSize: wp('3%'), fontWeight: '600' },
  activeText: { color: '#059669' },
  inactiveText: { color: '#DC2626' },
  fab: {
    position: 'absolute',
    bottom: hp('3%'),
    right: wp('5%'),
    width: wp('14%'),
    height: wp('14%'),
    borderRadius: wp('7%'),
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: hp('0.5%') },
    shadowOpacity: 0.4,
    shadowRadius: wp('2%'),
    elevation: 8,
  },
});
