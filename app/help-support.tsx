import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, HelpCircle, ChevronDown, ChevronUp,
  MessageCircle, ChevronRight, BookOpen, Phone, Mail,
} from 'lucide-react-native';

/* ── Role theming ── */
type Role = 'teacher' | 'admin' | 'parent' | 'student';

const ROLE_THEME: Record<Role, { primary: string; light: string; grad: [string, string] }> = {
  teacher: { primary: '#059669', light: '#D1FAE5', grad: ['#059669', '#047857'] },
  admin:   { primary: '#7C3AED', light: '#EDE9FE', grad: ['#7C3AED', '#6D28D9'] },
  parent:  { primary: '#DC2626', light: '#FEE2E2', grad: ['#DC2626', '#B91C1C'] },
  student: { primary: '#8B5CF6', light: '#EDE9FE', grad: ['#8B5CF6', '#7C3AED'] },
};

const BACK_ROUTES: Record<Role, string> = {
  teacher: '/(teacher)/profile',
  admin:   '/(admin)/profile',
  parent:  '/(parent)/profile',
  student: '/(student)/profile',
};

/* ── FAQ content per role ── */
const FAQS: Record<Role, { q: string; a: string }[]> = {
  teacher: [
    { q: 'How do I submit a lesson note?', a: 'Go to Quick Actions on the dashboard and tap "Lesson Note". Fill in all required fields and tap "Save Lesson Note" to submit.' },
    { q: 'How do I share a resource with a class?', a: 'Open the Resources screen, tap on any resource, then tap "Share to Class". Select the class(es) you want to share with and confirm.' },
    { q: 'How do I mark attendance?', a: 'Tap "Attendance" from the Quick Actions or the bottom tab. Select your class, mark each student present or absent, then save.' },
    { q: 'How do I grade student work?', a: 'Go to the Gradebook from Quick Actions or the bottom tab. Select a class, choose the assignment type, and enter scores for each student.' },
    { q: 'How do I reply to a parent message?', a: 'Tap the bell icon on the dashboard to open Notifications. Tap any message to open the full thread, type your reply at the bottom, and tap Send.' },
    { q: 'How do I view my class schedule?', a: 'Tap "Schedule" from Quick Actions on the dashboard or tap any schedule card on the dashboard to open the detailed class view.' },
  ],
  admin: [
    { q: 'How do I add a new student?', a: 'Go to the Students section, tap the "+" button, and fill in the student\'s details including name, class, and parent information.' },
    { q: 'How do I generate school reports?', a: 'Navigate to the Reports section from the dashboard. Select the report type (academic, attendance, fee), set the date range, and tap Generate.' },
    { q: 'How do I manage staff accounts?', a: 'Go to the Staff section, select a staff member, and use the options to edit their profile, assign classes, or deactivate their account.' },
    { q: 'How do I send school-wide announcements?', a: 'Go to Announcements from the dashboard, set the audience to "All Students" or "All Staff", write your message, and tap Send.' },
    { q: 'How do I view fee payment records?', a: 'Open the Finance section and select "Fee Payments". You can filter by class, term, or student name to view specific records.' },
    { q: 'How do I configure academic terms?', a: 'Go to School Settings and select "Academic Calendar". Add or edit term dates, holidays, and examination schedules from there.' },
  ],
  parent: [
    { q: 'How do I check my child\'s grades?', a: 'Tap "Progress" from the bottom navigation. Select your child\'s name and you will see their grades, assignment scores, and overall performance by subject.' },
    { q: 'How do I check attendance records?', a: 'Go to the Attendance section on your dashboard. It shows your child\'s daily attendance history, absences, and percentage for the current term.' },
    { q: 'How do I message a teacher?', a: 'Go to Messages from the bottom navigation, tap the "+" button, select the teacher you want to contact, and type your message.' },
    { q: 'How do I pay school fees?', a: 'Tap "Fees" on the dashboard. You will see outstanding fees for the current term. Tap "Pay Now" to proceed with mobile money or bank payment.' },
    { q: 'How do I update my contact information?', a: 'Go to Profile from the bottom navigation and tap "Edit Profile". Update your phone number, email, and address, then save.' },
    { q: 'How do I view my child\'s timetable?', a: 'Tap "Schedule" or "Timetable" on your child\'s profile. The weekly timetable shows all subjects, teachers, and room assignments.' },
  ],
  student: [
    { q: 'How do I check my grades?', a: 'Tap "Grades" from the bottom navigation or dashboard. You can view grades by subject, assignment type, and term.' },
    { q: 'How do I view my assignments?', a: 'Go to "Assignments" from the bottom navigation. You will see all pending and completed assignments with due dates and instructions.' },
    { q: 'How do I check my attendance?', a: 'Tap "Attendance" on your dashboard. It shows your daily attendance record, total absences, and attendance percentage for the term.' },
    { q: 'How do I access my class notes?', a: 'Go to "Notes" from the bottom navigation. All lesson notes shared by your teachers will appear here organised by subject.' },
    { q: 'How do I message my teacher?', a: 'Go to "Messages" from the bottom tab, tap the "+" button, select your teacher, and type your message.' },
    { q: 'How do I view my class schedule?', a: 'Tap "Schedule" on the dashboard or in the bottom navigation to see your weekly timetable with subjects, rooms, and times.' },
  ],
};

export default function HelpSupportScreen() {
  const { role: roleParam } = useLocalSearchParams<{ role?: string }>();
  const role = (roleParam as Role) ?? 'teacher';
  const theme = ROLE_THEME[role] ?? ROLE_THEME.teacher;
  const faqs  = FAQS[role] ?? FAQS.teacher;

  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  return (
    <SafeAreaView style={styles.container}>

      {/* ── Header ── */}
      <LinearGradient colors={theme.grad} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.push(BACK_ROUTES[role] as any)}>
            <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerIconWrap}>
              <HelpCircle size={wp('5.5%')} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Help & Support</Text>
              <Text style={styles.headerSub}>Frequently asked questions</Text>
            </View>
          </View>
          <View style={{ width: wp('9%') }} />
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* ── Quick help links ── */}
        <View style={styles.quickLinks}>
          {[
            { icon: BookOpen, label: 'User Guide',      color: theme.primary, bg: theme.light },
            { icon: Phone,    label: 'Call Support',    color: '#3B82F6',     bg: '#DBEAFE'   },
            { icon: Mail,     label: 'Email Support',   color: '#F59E0B',     bg: '#FEF3C7'   },
            { icon: MessageCircle, label: 'Live Chat',  color: '#8B5CF6',     bg: '#EDE9FE'   },
          ].map(q => (
            <TouchableOpacity
              key={q.label}
              style={[styles.quickCard, { backgroundColor: q.bg }]}
              onPress={() => Alert.alert(q.label, `Opening ${q.label.toLowerCase()}…`)}
              activeOpacity={0.8}
            >
              <View style={[styles.quickIconWrap, { backgroundColor: q.color }]}>
                <q.icon size={wp('4.5%')} color="#FFFFFF" />
              </View>
              <Text style={[styles.quickLabel, { color: q.color }]}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── FAQ section ── */}
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>
          Frequently Asked Questions
        </Text>

        {faqs.map((faq, i) => {
          const isOpen = expandedFaq === i;
          return (
            <TouchableOpacity
              key={i}
              activeOpacity={0.85}
              onPress={() => setExpandedFaq(isOpen ? null : i)}
              style={[styles.faqItem, isOpen && { borderColor: theme.primary, backgroundColor: '#FAFFFE' }]}
            >
              <View style={styles.faqHeader}>
                <View style={[styles.faqNumber, isOpen && { backgroundColor: theme.primary }]}>
                  <Text style={[styles.faqNumberText, isOpen && { color: '#FFFFFF' }]}>{i + 1}</Text>
                </View>
                <Text style={[styles.faqQ, isOpen && { color: theme.primary }]}>{faq.q}</Text>
                {isOpen
                  ? <ChevronUp   size={wp('4.5%')} color={theme.primary} />
                  : <ChevronDown size={wp('4.5%')} color="#9CA3AF" />}
              </View>
              {isOpen && (
                <View style={[styles.faqAnswer, { borderLeftColor: theme.primary }]}>
                  <Text style={styles.faqA}>{faq.a}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* ── Contact support ── */}
        <View style={[styles.contactBox, { borderColor: theme.light }]}>
          <View style={styles.contactTop}>
            <View style={[styles.contactIcon, { backgroundColor: theme.light }]}>
              <MessageCircle size={wp('5.5%')} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.contactTitle}>Still need help?</Text>
              <Text style={styles.contactSub}>Reach our support team directly</Text>
            </View>
          </View>

          <View style={styles.contactDetails}>
            {[
              { icon: Mail,  label: 'it@meotech.com' },
              { icon: Phone, label: '+233 55 203 5674' },
            ].map(c => (
              <View key={c.label} style={styles.contactRow}>
                <c.icon size={wp('4%')} color={theme.primary} />
                <Text style={[styles.contactValue, { color: theme.primary }]}>{c.label}</Text>
              </View>
            ))}
            <Text style={styles.contactHours}>Mon – Fri  ·  7:00 AM – 4:00 PM</Text>
          </View>

          <TouchableOpacity
            style={styles.contactBtn}
            onPress={() => Alert.alert('Contact Support', 'Email: it@meotech.com\nPhone: +233 55 203 5674\nHours: Mon–Fri, 7AM – 4PM')}
          >
            <LinearGradient colors={theme.grad} style={styles.contactBtnInner}>
              <Text style={styles.contactBtnText}>Contact MeoTech Support</Text>
              <ChevronRight size={wp('4.5%')} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={{ height: hp('4%') }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header:     { paddingHorizontal: wp('4%'), paddingTop: hp('1.5%'), paddingBottom: hp('2.5%') },
  headerRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerCenter:   { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  headerIconWrap: {
    width: wp('10%'), height: wp('10%'), borderRadius: wp('2.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), fontWeight: 'bold', color: '#FFFFFF' },
  headerSub:   { fontSize: wp('3%'), color: 'rgba(255,255,255,0.8)', marginTop: hp('0.2%') },

  content: { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },

  quickLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('3%'), marginBottom: hp('3%') },
  quickCard: {
    width: '47%', borderRadius: wp('4%'), paddingVertical: hp('2%'),
    alignItems: 'center', gap: hp('0.8%'),
  },
  quickIconWrap: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('3%'),
    justifyContent: 'center', alignItems: 'center',
  },
  quickLabel: { fontSize: wp('3.2%'), fontWeight: '700' },

  sectionTitle: {
    fontSize: wp('3.3%'), fontWeight: '800',
    textTransform: 'uppercase', letterSpacing: 1,
    marginBottom: hp('1.2%'),
  },

  faqItem: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3.5%'),
    borderWidth: 1.5, borderColor: '#F3F4F6',
    paddingHorizontal: wp('4%'), paddingVertical: hp('1.5%'),
    marginBottom: hp('1%'),
  },
  faqHeader:     { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  faqNumber: {
    width: wp('6.5%'), height: wp('6.5%'), borderRadius: wp('3.25%'),
    backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  faqNumberText: { fontSize: wp('3%'), fontWeight: '800', color: '#6B7280' },
  faqQ:          { flex: 1, fontSize: wp('3.8%'), fontWeight: '600', color: '#374151' },
  faqAnswer: {
    marginTop: hp('1%'), paddingLeft: wp('9.5%'),
    borderLeftWidth: 3, marginLeft: wp('3%'),
  },
  faqA: { fontSize: wp('3.5%'), color: '#6B7280', lineHeight: wp('5.5%') },

  contactBox: {
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    borderWidth: 1.5, padding: wp('4%'), marginTop: hp('2%'),
  },
  contactTop:    { flexDirection: 'row', alignItems: 'center', gap: wp('3%'), marginBottom: hp('1.5%') },
  contactIcon:   { width: wp('12%'), height: wp('12%'), borderRadius: wp('3%'), justifyContent: 'center', alignItems: 'center' },
  contactTitle:  { fontSize: wp('4%'), fontWeight: '700', color: '#111827' },
  contactSub:    { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.2%') },
  contactDetails:{ gap: hp('0.6%'), marginBottom: hp('1.5%') },
  contactRow:    { flexDirection: 'row', alignItems: 'center', gap: wp('2.5%') },
  contactValue:  { fontSize: wp('3.5%'), fontWeight: '600' },
  contactHours:  { fontSize: wp('3%'), color: '#9CA3AF', marginTop: hp('0.3%') },
  contactBtn:    { borderRadius: wp('3%'), overflow: 'hidden' },
  contactBtnInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.6%'),
  },
  contactBtnText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#FFFFFF' },
});
