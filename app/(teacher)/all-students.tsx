import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  Home, Mail, ChevronDown, ChevronUp, GraduationCap, Search,
} from 'lucide-react-native';
import { CLASS_LIST, getProfilesByClass } from '../../data/studentProfiles';

const PHOTO_POOL = [
  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1462630/pexels-photo-1462630.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg?auto=compress&cs=tinysrgb&w=300',
  'https://images.pexels.com/photos/1391498/pexels-photo-1391498.jpeg?auto=compress&cs=tinysrgb&w=300',
];

function photoFor(id: number): string | null {
  // Every 4th student renders as the graduation-cap fallback to mirror the mockup
  if (id % 4 === 0) return null;
  return PHOTO_POOL[id % PHOTO_POOL.length];
}

type DropdownProps = {
  label: string;
  value: string | null;
  options: string[];
  onChange: (v: string | null) => void;
};

function FilterDropdown({ label, value, options, onChange }: DropdownProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.dropdownWrap}>
      <TouchableOpacity
        style={styles.dropdownBtn}
        activeOpacity={0.8}
        onPress={() => setOpen(o => !o)}
      >
        <Text style={[styles.dropdownText, value && styles.dropdownTextActive]}>
          {value ?? label}
        </Text>
        {open
          ? <ChevronUp   size={wp('4%')} color="#9CA3AF" />
          : <ChevronDown size={wp('4%')} color="#9CA3AF" />}
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdownMenu}>
          {value && (
            <TouchableOpacity style={styles.dropdownItem} onPress={() => { onChange(null); setOpen(false); }}>
              <Text style={[styles.dropdownItemText, { color: '#EF4444' }]}>Clear</Text>
            </TouchableOpacity>
          )}
          {options.map(opt => (
            <TouchableOpacity
              key={opt}
              style={styles.dropdownItem}
              onPress={() => { onChange(opt); setOpen(false); }}
            >
              <Text style={styles.dropdownItemText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

export default function AllStudentsScreen() {
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [year, setYear] = useState<string | null>(null);
  const [form, setForm] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState<string | null>(null);
  const [gender, setGender] = useState<string | null>(null);
  const [misGroup, setMisGroup] = useState<string | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  const [house, setHouse] = useState<string | null>(null);
  const unread = 1;

  // Combine students from every class
  const allStudents = useMemo(
    () => CLASS_LIST.flatMap(c => getProfilesByClass(c)),
    [],
  );

  // Build option lists from data
  const yearOptions  = useMemo(() => uniq(allStudents.map(s => yearOf(s.classId))), [allStudents]);
  const formOptions  = useMemo(() => uniq(allStudents.map(s => formOf(s.classId))), [allStudents]);
  const classOptions = useMemo(() => uniq(allStudents.map(s => s.classId)), [allStudents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allStudents.filter(s => {
      if (q && !s.name.toLowerCase().includes(q)) return false;
      if (year && yearOf(s.classId) !== year) return false;
      if (form && formOf(s.classId) !== form) return false;
      if (classFilter && s.classId !== classFilter) return false;
      if (gender && s.gender !== gender) return false;
      return true;
    });
  }, [allStudents, search, year, form, classFilter, gender]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)')}
          >
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Learners</Text>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)/notifications')}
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp('4%') }}>

        {/* Search row */}
        <View style={styles.searchRow}>
          <View style={styles.searchPill}>
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Learner Name"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <TouchableOpacity
            style={styles.toggleBtn}
            activeOpacity={0.7}
            onPress={() => setFiltersOpen(o => !o)}
          >
            {filtersOpen
              ? <ChevronUp   size={wp('5%')} color="#6B7280" />
              : <ChevronDown size={wp('5%')} color="#6B7280" />}
          </TouchableOpacity>
        </View>

        {/* Expandable filters */}
        {filtersOpen && (
          <View style={styles.filterGrid}>
            <FilterDropdown label="Year"       value={year}        options={yearOptions}                  onChange={setYear} />
            <FilterDropdown label="Form"       value={form}        options={formOptions}                  onChange={setForm} />
            <FilterDropdown label="Class"      value={classFilter} options={classOptions}                 onChange={setClassFilter} />
            <FilterDropdown label="Gender"     value={gender}      options={['Male', 'Female']}           onChange={setGender} />
            <FilterDropdown label="MIS Groups" value={misGroup}    options={['SEN', 'EAL', 'Pupil Premium']} onChange={setMisGroup} />
            <FilterDropdown label="Groups"     value={group}       options={['Football', 'Debate', 'Music']} onChange={setGroup} />
            <FilterDropdown label="House"      value={house}       options={['Red', 'Blue', 'Green', 'Yellow']} onChange={setHouse} />
          </View>
        )}

        {/* Student grid */}
        <View style={styles.gridCard}>
          {filtered.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Search size={wp('10%')} color="#D1D5DB" />
              <Text style={styles.emptyText}>No learners match your search.</Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {filtered.map(s => {
                const photo = photoFor(s.id);
                return (
                  <TouchableOpacity
                    key={`${s.classId}-${s.id}`}
                    style={styles.tile}
                    activeOpacity={0.8}
                    onPress={() => router.push({
                      pathname: '/(teacher)/student-profile' as any,
                      params: { classId: s.classId, studentId: String(s.id) },
                    })}
                  >
                    {photo ? (
                      <Image source={{ uri: photo }} style={styles.tilePhoto} />
                    ) : (
                      <View style={styles.tileFallback}>
                        <GraduationCap size={wp('8%')} color="#FFFFFF" />
                      </View>
                    )}
                    <Text style={styles.tileName} numberOfLines={2}>
                      {s.name.toUpperCase()}
                    </Text>
                    <Text style={styles.tileMeta}>({formatYearClass(s.classId)})</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── helpers ── */

function uniq(arr: string[]): string[] {
  return Array.from(new Set(arr));
}

function yearOf(classId: string): string {
  // classId like "Form 1A" → "Form 1"
  const match = classId.match(/^(.+?)\s*[A-Z]?$/i);
  return match ? match[1].trim() : classId;
}

function formOf(classId: string): string {
  // classId like "Form 1A" → "1A"
  const match = classId.match(/(\d+\w*)$/);
  return match ? match[1] : classId;
}

function formatYearClass(classId: string): string {
  // Show as "Year X classId" — closer to the mockup
  const year = classId.match(/\d+/)?.[0];
  const code = formOf(classId);
  return year ? `Year ${year} ${code}` : classId;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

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

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('3%'),
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2.5%'),
  },
  searchPill: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: wp('8%'),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1.3%'),
  },
  searchInput: { fontSize: wp('4%'), color: '#1F2937', padding: 0 },
  toggleBtn: {
    width: wp('11%'),
    height: wp('11%'),
    borderRadius: wp('5.5%'),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },

  filterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    gap: wp('3%') as any,
  },
  dropdownWrap: { width: '48%' },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: wp('8%'),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1.3%'),
  },
  dropdownText: { fontSize: wp('3.8%'), color: '#9CA3AF' },
  dropdownTextActive: { color: '#1F2937', fontWeight: '600' },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('3%'),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: hp('0.5%'),
    paddingVertical: hp('0.5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  dropdownItem: { paddingHorizontal: wp('4%'), paddingVertical: hp('1%') },
  dropdownItemText: { fontSize: wp('3.6%'), color: '#1F2937' },

  gridCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('4%'),
    marginTop: hp('3%'),
    borderRadius: wp('3%'),
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('2.5%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tile: {
    width: '33.333%',
    alignItems: 'center',
    paddingHorizontal: wp('1%'),
    marginBottom: hp('2.5%'),
  },
  tilePhoto: {
    width: wp('18%'),
    height: wp('18%'),
    borderRadius: wp('9%'),
    backgroundColor: '#E5E7EB',
  },
  tileFallback: {
    width: wp('18%'),
    height: wp('18%'),
    borderRadius: wp('9%'),
    backgroundColor: '#7DD3FC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileName: {
    fontSize: wp('3.2%'),
    color: '#9CA3AF',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: hp('1%'),
    letterSpacing: 0.3,
  },
  tileMeta: {
    fontSize: wp('3%'),
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: hp('0.3%'),
  },

  emptyWrap: { alignItems: 'center', paddingVertical: hp('6%'), gap: hp('1%') },
  emptyText: { fontSize: wp('3.8%'), color: '#9CA3AF' },
});
