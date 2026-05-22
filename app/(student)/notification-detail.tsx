import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, Bell, BookOpen, Calendar,
  AlertCircle, CheckCircle2, Info, Megaphone, User, Clock,
} from 'lucide-react-native';

type NotifType = 'assignment' | 'grade' | 'schedule' | 'announcement' | 'alert' | 'info';

const typeConfig: Record<NotifType, { label: string; color: string; bg: string; icon: typeof Bell }> = {
  assignment:   { label: 'Assignment',   color: '#8B5CF6', bg: '#EDE9FE', icon: BookOpen      },
  grade:        { label: 'Grade',        color: '#10B981', bg: '#D1FAE5', icon: CheckCircle2  },
  schedule:     { label: 'Schedule',     color: '#3B82F6', bg: '#DBEAFE', icon: Calendar      },
  announcement: { label: 'Announcement', color: '#F59E0B', bg: '#FEF3C7', icon: Megaphone     },
  alert:        { label: 'Alert',        color: '#EF4444', bg: '#FEE2E2', icon: AlertCircle   },
  info:         { label: 'Info',         color: '#6366F1', bg: '#E0E7FF', icon: Info          },
};

const roleColor: Record<string, string> = {
  teacher: '#8B5CF6',
  admin:   '#EF4444',
};

export default function NotificationDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    title: string;
    body: string;
    sender: string;
    senderRole: string;
    subject: string;
    time: string;
    date: string;
    type: string;
  }>();

  const type = (params.type ?? 'info') as NotifType;
  const cfg = typeConfig[type] ?? typeConfig.info;
  const IconComp = cfg.icon;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#8B5CF6', '#6D28D9'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)/notifications')}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notification</Text>
          <View style={{ width: wp('9%') }} />
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Type banner */}
        <View style={[styles.typeBanner, { backgroundColor: cfg.bg }]}>
          <View style={[styles.typeIconWrap, { backgroundColor: cfg.color }]}>
            <IconComp size={wp('6%')} color="#FFFFFF" />
          </View>
          <Text style={[styles.typeLabel, { color: cfg.color }]}>{cfg.label}</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{params.title}</Text>

        {/* Meta row */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={wp('3.8%')} color="#9CA3AF" />
            <Text style={styles.metaText}>{params.date}  {params.time}</Text>
          </View>
          <View style={[styles.senderTag, { backgroundColor: `${roleColor[params.senderRole] ?? '#8B5CF6'}18` }]}>
            <User size={wp('3.2%')} color={roleColor[params.senderRole] ?? '#8B5CF6'} />
            <Text style={[styles.senderText, { color: roleColor[params.senderRole] ?? '#8B5CF6' }]}>
              {params.sender}{params.subject ? ` · ${params.subject}` : ''}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Full message body */}
        <Text style={styles.body}>{params.body}</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F3FF' },

  header: { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },

  content: { paddingHorizontal: wp('4%'), paddingTop: hp('3%'), paddingBottom: hp('6%') },

  typeBanner: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    borderRadius: wp('3%'), paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    marginBottom: hp('2.5%'),
  },
  typeIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    justifyContent: 'center', alignItems: 'center',
  },
  typeLabel: { fontSize: wp('4%'), fontWeight: '700' },

  title: {
    fontSize: wp('5.2%'), fontWeight: '800', color: '#111827',
    marginBottom: hp('2%'), lineHeight: wp('7%'),
  },

  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp('2%') },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  metaText: { fontSize: wp('3.2%'), color: '#9CA3AF' },

  senderTag: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'), borderRadius: wp('2%'),
  },
  senderText: { fontSize: wp('3.2%'), fontWeight: '700' },

  divider: { height: 1, backgroundColor: '#E5E7EB', marginBottom: hp('2.5%') },

  body: {
    fontSize: wp('4%'), color: '#374151', lineHeight: wp('6.5%'),
  },
});
