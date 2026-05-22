import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Search } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';

const FILTERS = ['All', 'Teaching', 'Non-Teaching'];

const staff = [
  { id: 1,  name: 'Ms. Sarah Johnson', type: 'Teaching',     dept: 'Mathematics', subjects: 'Math, Calculus',       joined: 'Aug 2018', status: 'Active'   },
  { id: 2,  name: 'Mr. James Smith',   type: 'Teaching',     dept: 'Mathematics', subjects: 'Algebra, Statistics',  joined: 'Jan 2019', status: 'Active'   },
  { id: 3,  name: 'Ms. Amy Lee',       type: 'Teaching',     dept: 'Science',     subjects: 'Physics, Chemistry',   joined: 'Mar 2020', status: 'Active'   },
  { id: 4,  name: 'Dr. Ravi Patel',    type: 'Teaching',     dept: 'Science',     subjects: 'Chemistry, Biology',   joined: 'Jun 2017', status: 'Active'   },
  { id: 5,  name: 'Mrs. Helen Adams',  type: 'Teaching',     dept: 'English',     subjects: 'English, Literature',  joined: 'Sep 2016', status: 'Active'   },
  { id: 6,  name: 'Mr. Tom Brown',     type: 'Teaching',     dept: 'Humanities',  subjects: 'History, Geography',   joined: 'Feb 2021', status: 'Active'   },
  { id: 7,  name: 'Ms. Lucy Green',    type: 'Teaching',     dept: 'Science',     subjects: 'Biology',              joined: 'Jul 2020', status: 'Active'   },
  { id: 8,  name: 'Mr. Kevin Hall',    type: 'Non-Teaching', dept: 'Admin',       subjects: '–',                    joined: 'Jan 2015', status: 'Active'   },
  { id: 9,  name: 'Ms. Nora Clark',    type: 'Non-Teaching', dept: 'Library',     subjects: '–',                    joined: 'Apr 2018', status: 'Active'   },
  { id: 10, name: 'Mr. Pete Wilson',   type: 'Non-Teaching', dept: 'Facilities',  subjects: '–',                    joined: 'Nov 2016', status: 'Inactive' },
];

const avatarColors = ['#059669', '#3B82F6', '#8B5CF6', '#EF4444', '#10B981', '#F59E0B', '#6366F1', '#DC2626', '#7C3AED', '#D97706'];

export default function StaffScreen() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = staff.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.dept.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter === 'All' || s.type === activeFilter;
    return matchSearch && matchFilter;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.pageTitle}>Staff</Text>
        <Text style={styles.pageSubtitle}>{staff.length} total staff members</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={wp('4.5%')} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search staff..."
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
          <Card key={s.id} style={styles.staffCard}>
            <View style={styles.staffRow}>
              <Avatar name={s.name} size={wp('13%')} backgroundColor={avatarColors[idx % avatarColors.length]} />
              <View style={styles.staffInfo}>
                <View style={styles.topRow}>
                  <Text style={styles.staffName}>{s.name}</Text>
                  <View style={[styles.statusBadge, s.status === 'Active' ? styles.activeBadge : styles.inactiveBadge]}>
                    <Text style={[styles.statusText, s.status === 'Active' ? styles.activeText : styles.inactiveText]}>{s.status}</Text>
                  </View>
                </View>
                <Text style={styles.deptText}>{s.dept}</Text>
                {s.type === 'Teaching' && (
                  <Text style={styles.subjectsText}>{s.subjects}</Text>
                )}
                <View style={styles.bottomRow}>
                  <View style={[styles.typeBadge, s.type === 'Teaching' ? styles.teachingBadge : styles.nonTeachingBadge]}>
                    <Text style={[styles.typeText, s.type === 'Teaching' ? styles.teachingText : styles.nonTeachingText]}>{s.type}</Text>
                  </View>
                  <Text style={styles.joinedText}>Joined {s.joined}</Text>
                </View>
              </View>
            </View>
          </Card>
        ))}
        <View style={{ height: hp('3%') }} />
      </ScrollView>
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
  staffCard: { marginBottom: hp('1.5%'), padding: hp('1.5%') },
  staffRow: { flexDirection: 'row', alignItems: 'flex-start' },
  staffInfo: { flex: 1, marginLeft: wp('3%') },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp('0.3%') },
  staffName: { fontSize: wp('4%'), fontWeight: '600', color: '#1F2937', flex: 1, marginRight: wp('2%') },
  deptText: { fontSize: wp('3.2%'), color: '#6B7280', marginBottom: hp('0.3%') },
  subjectsText: { fontSize: wp('3%'), color: '#9CA3AF', marginBottom: hp('0.5%') },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  typeBadge: { paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  teachingBadge: { backgroundColor: '#DBEAFE' },
  nonTeachingBadge: { backgroundColor: '#F3F4F6' },
  typeText: { fontSize: wp('2.8%'), fontWeight: '600' },
  teachingText: { color: '#2563EB' },
  nonTeachingText: { color: '#6B7280' },
  joinedText: { fontSize: wp('3%'), color: '#9CA3AF' },
  statusBadge: { paddingHorizontal: wp('2%'), paddingVertical: hp('0.3%'), borderRadius: wp('2%') },
  activeBadge: { backgroundColor: '#D1FAE5' },
  inactiveBadge: { backgroundColor: '#FEE2E2' },
  statusText: { fontSize: wp('2.8%'), fontWeight: '600' },
  activeText: { color: '#059669' },
  inactiveText: { color: '#DC2626' },
});
