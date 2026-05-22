import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Users, Phone, Mail, TrendingUp, CheckCircle2 } from 'lucide-react-native';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';

const studentsByClass: Record<string, { id: number; name: string; roll: string; attendance: string; avg: string; grade: string }[]> = {
  'Primary 4A – Mathematics': [
    { id: 1, name: 'Kwame Asante',   roll: '001', attendance: '96%', avg: '94', grade: 'A'  },
    { id: 2, name: 'Abena Mensah',   roll: '002', attendance: '90%', avg: '82', grade: 'B'  },
    { id: 3, name: 'Kofi Boateng',   roll: '003', attendance: '94%', avg: '88', grade: 'B+' },
    { id: 4, name: 'Akosua Darko',   roll: '004', attendance: '88%', avg: '76', grade: 'C+' },
    { id: 5, name: 'Yaw Adjei',      roll: '005', attendance: '98%', avg: '97', grade: 'A+' },
    { id: 6, name: 'Ama Owusu',      roll: '006', attendance: '92%', avg: '85', grade: 'B'  },
    { id: 7, name: 'Kwesi Agyemang', roll: '007', attendance: '95%', avg: '92', grade: 'A-' },
    { id: 8, name: 'Efua Tetteh',    roll: '008', attendance: '87%', avg: '78', grade: 'C+' },
  ],
  'Primary 5A – Mathematics': [
    { id: 1, name: 'Nana Boateng',   roll: '001', attendance: '95%', avg: '89', grade: 'B+' },
    { id: 2, name: 'Adjoa Asante',   roll: '002', attendance: '91%', avg: '83', grade: 'B'  },
    { id: 3, name: 'Fiifi Mensah',   roll: '003', attendance: '97%', avg: '95', grade: 'A'  },
    { id: 4, name: 'Serwa Darko',    roll: '004', attendance: '89%', avg: '77', grade: 'C+' },
    { id: 5, name: 'Kojo Acheampong',roll: '005', attendance: '93%', avg: '86', grade: 'B'  },
    { id: 6, name: 'Adwoa Osei',     roll: '006', attendance: '96%', avg: '91', grade: 'A-' },
  ],
  'Primary 6A – Mathematics': [
    { id: 1, name: 'Kwabena Frimpong',roll: '001', attendance: '94%', avg: '87', grade: 'B+' },
    { id: 2, name: 'Akua Amponsah',   roll: '002', attendance: '90%', avg: '80', grade: 'B'  },
    { id: 3, name: 'Yaw Oppong',      roll: '003', attendance: '92%', avg: '84', grade: 'B'  },
    { id: 4, name: 'Afia Owusu',      roll: '004', attendance: '88%', avg: '75', grade: 'C+' },
    { id: 5, name: 'Kofi Asare',      roll: '005', attendance: '97%', avg: '93', grade: 'A-' },
  ],
  'JHS 1 – Mathematics': [
    { id: 1, name: 'Maame Serwaa',   roll: '001', attendance: '93%', avg: '90', grade: 'A-' },
    { id: 2, name: 'Kweku Antwi',    roll: '002', attendance: '91%', avg: '85', grade: 'B'  },
    { id: 3, name: 'Abena Amoah',    roll: '003', attendance: '95%', avg: '92', grade: 'A-' },
    { id: 4, name: 'Kofi Ntiamoah',  roll: '004', attendance: '87%', avg: '78', grade: 'C+' },
    { id: 5, name: 'Akosua Bonsu',   roll: '005', attendance: '98%', avg: '96', grade: 'A'  },
    { id: 6, name: 'Yaw Domfeh',     roll: '006', attendance: '89%', avg: '82', grade: 'B'  },
    { id: 7, name: 'Ama Gyamfi',     roll: '007', attendance: '94%', avg: '88', grade: 'B+' },
  ],
  'JHS 2 – Mathematics': [
    { id: 1, name: 'Kwame Dankwah',  roll: '001', attendance: '96%', avg: '93', grade: 'A-' },
    { id: 2, name: 'Adwoa Mensah',   roll: '002', attendance: '92%', avg: '87', grade: 'B+' },
    { id: 3, name: 'Fiifi Asante',   roll: '003', attendance: '94%', avg: '90', grade: 'A-' },
    { id: 4, name: 'Esi Boateng',    roll: '004', attendance: '90%', avg: '84', grade: 'B'  },
    { id: 5, name: 'Nana Osei',      roll: '005', attendance: '98%', avg: '97', grade: 'A+' },
    { id: 6, name: 'Abena Asamoah',  roll: '006', attendance: '88%', avg: '79', grade: 'C+' },
  ],
};

const gradeConfig: Record<string, { bg: string; text: string }> = {
  'A+': { bg: '#D1FAE5', text: '#059669' },
  'A':  { bg: '#D1FAE5', text: '#059669' },
  'A-': { bg: '#D1FAE5', text: '#059669' },
  'B+': { bg: '#DBEAFE', text: '#2563EB' },
  'B':  { bg: '#DBEAFE', text: '#2563EB' },
  'C+': { bg: '#FEF3C7', text: '#D97706' },
  'C':  { bg: '#FEF3C7', text: '#D97706' },
};

export default function StudentsScreen() {
  const { className } = useLocalSearchParams<{ className: string }>();
  const classStudents = studentsByClass[className ?? ''] ?? [];

  const presentCount = Math.round(classStudents.length * 0.9);
  const avgScore = classStudents.length
    ? Math.round(classStudents.reduce((s, st) => s + parseInt(st.avg), 0) / classStudents.length)
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#059669', '#047857']} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(teacher)/classes' as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Users size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.headerTitle}>Students</Text>
          </View>
          <View style={{ width: wp('9%') }} />
        </View>

        <Text style={styles.className}>{className}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{classStudents.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{presentCount}</Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{avgScore}%</Text>
            <Text style={styles.statLabel}>Class Avg</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        <Text style={styles.sectionTitle}>All Students ({classStudents.length})</Text>
        {classStudents.map((s, idx) => {
          const gc = gradeConfig[s.grade] ?? { bg: '#F3F4F6', text: '#374151' };
          return (
            <Card key={s.id} style={styles.studentCard}>
              <View style={styles.studentRow}>
                <View style={styles.rankBubble}>
                  <Text style={styles.rankText}>{idx + 1}</Text>
                </View>
                <Avatar name={s.name} size={wp('11%')} backgroundColor="#059669" />
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName}>{s.name}</Text>
                  <Text style={styles.studentRoll}>Roll #{s.roll}</Text>
                </View>
                <View style={styles.statsWrap}>
                  <View style={styles.statItem}>
                    <CheckCircle2 size={wp('3%')} color="#059669" />
                    <Text style={styles.statItemText}>{s.attendance}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <TrendingUp size={wp('3%')} color="#3B82F6" />
                    <Text style={styles.statItemText}>{s.avg}%</Text>
                  </View>
                </View>
                <View style={[styles.gradeBadge, { backgroundColor: gc.bg }]}>
                  <Text style={[styles.gradeText, { color: gc.text }]}>{s.grade}</Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => Alert.alert('Contact Parent', `Calling parent of ${s.name}…`)}
                >
                  <Phone size={wp('3.5%')} color="#059669" />
                  <Text style={styles.actionBtnText}>Call Parent</Text>
                </TouchableOpacity>
                <View style={styles.actionDivider} />
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => Alert.alert('Message Parent', `Sending message to parent of ${s.name}…`)}
                >
                  <Mail size={wp('3.5%')} color="#3B82F6" />
                  <Text style={[styles.actionBtnText, { color: '#3B82F6' }]}>Message</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        })}
        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDF4' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('0.8%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: wp('2%') },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },

  className: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.9)', marginBottom: hp('2%') },

  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: wp('3%'),
    paddingVertical: hp('1.5%'),
  },
  statCard: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: 'rgba(255,255,255,0.3)' },
  statNum: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  statLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)', marginTop: hp('0.2%') },

  list: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  sectionTitle: { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937', marginBottom: hp('1.2%') },

  studentCard: { marginBottom: hp('1.2%'), padding: hp('1.5%'), borderRadius: wp('4%') },
  studentRow: { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  rankBubble: {
    width: wp('7%'), height: wp('7%'), borderRadius: wp('3.5%'),
    backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center',
  },
  rankText: { fontSize: wp('3%'), fontWeight: '800', color: '#059669' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: wp('3.8%'), fontWeight: '600', color: '#1F2937' },
  studentRoll: { fontSize: wp('3%'), color: '#6B7280', marginTop: hp('0.2%') },
  statsWrap: { gap: hp('0.4%'), alignItems: 'flex-end' },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1%') },
  statItemText: { fontSize: wp('3%'), color: '#374151', fontWeight: '500' },
  gradeBadge: {
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('2%'), minWidth: wp('10%'), alignItems: 'center',
  },
  gradeText: { fontSize: wp('3.2%'), fontWeight: '800' },

  actionRow: {
    flexDirection: 'row', marginTop: hp('1%'),
    borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: hp('0.8%'),
  },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: wp('1.5%'), paddingVertical: hp('0.5%'),
  },
  actionDivider: { width: 1, backgroundColor: '#F3F4F6' },
  actionBtnText: { fontSize: wp('3.2%'), fontWeight: '600', color: '#059669' },
});
