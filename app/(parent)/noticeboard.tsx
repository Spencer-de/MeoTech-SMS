import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Print from 'expo-print';
import { Home, Mail, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { NOTICES, NEWSLETTERS, type Newsletter } from '../../data/noticeboardStore';

const PURPLE = '#8B5CF6';
const PURPLE_DARK = '#7C3AED';
const PAGE_BG = '#EEF2F7';

export default function ParentNoticeboardScreen() {
  const [index, setIndex] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  const unread = 1;
  const count = NOTICES.length;
  const notice = NOTICES[index];
  const prevNotice = NOTICES[(index - 1 + count) % count];
  const nextNotice = NOTICES[(index + 1) % count];

  const goHome = () => (router.canGoBack() ? router.back() : router.push('/(parent)' as any));
  const goPrev = () => setIndex(i => (i - 1 + count) % count);
  const goNext = () => setIndex(i => (i + 1) % count);

  const openNewsletter = async (nl: Newsletter) => {
    try {
      setBusyId(nl.id);
      await Print.printAsync({ html: buildHTML(nl) });
    } catch {
      Alert.alert('Could Not Open', 'The newsletter could not be opened. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Purple header with angled base ── */}
      <LinearGradient colors={[PURPLE, PURPLE_DARK] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconCircle} activeOpacity={0.8} onPress={goHome}>
            <Home size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mailWrap}
            activeOpacity={0.8}
            onPress={() => router.push('/(parent)/messages' as any)}
          >
            <Mail size={wp('7%')} color="#FFFFFF" />
            {unread > 0 && (
              <View style={styles.mailBadge}>
                <Text style={styles.mailBadgeText}>{unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.headerWedge} pointerEvents="none" />
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp('5%') }}
      >
        <Text style={styles.pageTitle}>Noticeboard</Text>

        {/* ── Notice carousel ── */}
        <View style={styles.carousel}>
          <View style={styles.peek}>
            <Text style={styles.peekTitle} numberOfLines={2}>{prevNotice.title}</Text>
            <Text style={styles.peekBody} numberOfLines={5}>{prevNotice.body}</Text>
          </View>

          <View style={styles.noticeCenter}>
            <Text style={styles.noticeTitle}>{notice.title}</Text>
            <Text style={styles.noticeBody}>{notice.body}</Text>
          </View>

          <View style={styles.peek}>
            <Text style={styles.peekTitle} numberOfLines={2}>{nextNotice.title}</Text>
            <Text style={styles.peekBody} numberOfLines={5}>{nextNotice.body}</Text>
          </View>

          <TouchableOpacity style={styles.arrowLeft} onPress={goPrev} hitSlop={14} activeOpacity={0.6}>
            <ChevronLeft size={wp('8%')} color="#1F2937" strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.arrowRight} onPress={goNext} hitSlop={14} activeOpacity={0.6}>
            <ChevronRight size={wp('8%')} color="#1F2937" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        <View style={styles.dashedDivider} />

        {/* ── Newsletters ── */}
        {NEWSLETTERS.map(nl => (
          <TouchableOpacity
            key={nl.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => openNewsletter(nl)}
            disabled={busyId === nl.id}
          >
            <PdfIcon dimmed={busyId === nl.id} />
            <Text style={[styles.cardName, busyId === nl.id && styles.cardNameBusy]}>
              {nl.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function PdfIcon({ dimmed }: { dimmed?: boolean }) {
  return (
    <View style={[styles.pdfIcon, dimmed && styles.pdfIconDimmed]}>
      <View style={styles.pdfFold} />
      <Text style={styles.pdfText}>PDF</Text>
    </View>
  );
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const buildHTML = (nl: Newsletter) => `
  <html>
    <head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
    <body style="font-family: -apple-system, Roboto, Helvetica, sans-serif; padding: 32px; color: #1F2937;">
      <div style="border-bottom: 3px solid #7C3AED; padding-bottom: 12px; margin-bottom: 24px;">
        <h1 style="margin: 0; font-size: 22px;">${escapeHtml(nl.name)}</h1>
        <p style="margin: 6px 0 0; color: #6B7280; font-size: 13px;">Published ${escapeHtml(nl.date)}</p>
      </div>
      <p style="font-size: 15px; line-height: 1.6;">${escapeHtml(nl.summary)}</p>
    </body>
  </html>
`;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAGE_BG },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('2.5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerWedge: {
    position: 'absolute',
    left: -wp('10%'),
    right: -wp('10%'),
    bottom: -hp('1.4%'),
    height: hp('3%'),
    backgroundColor: PAGE_BG,
    transform: [{ rotate: '-1.6deg' }],
  },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: '#3A4A63',
    justifyContent: 'center', alignItems: 'center',
  },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: -hp('0.3%'), right: -wp('0.5%'),
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '700' },

  pageTitle: {
    fontSize: wp('5.6%'), color: '#374151', fontWeight: '400',
    textAlign: 'center', marginTop: hp('3%'),
  },

  /* Carousel */
  carousel: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: hp('3%'), paddingHorizontal: wp('1%'),
    minHeight: hp('20%'),
  },
  peek: {
    width: wp('26%'),
    opacity: 0.35,
    overflow: 'hidden',
  },
  peekTitle: { fontSize: wp('4.8%'), color: '#374151', fontWeight: '400' },
  peekBody: { fontSize: wp('4%'), color: '#4B5563', lineHeight: wp('5.8%'), marginTop: hp('0.8%') },
  noticeCenter: {
    flex: 1,
    paddingHorizontal: wp('2%'),
  },
  noticeTitle: {
    fontSize: wp('5.6%'), color: '#1F2937', fontWeight: '400', textAlign: 'center',
  },
  noticeBody: {
    fontSize: wp('4.2%'), color: '#374151', textAlign: 'center',
    lineHeight: wp('6.2%'), marginTop: hp('1%'),
  },
  arrowLeft: {
    position: 'absolute', left: wp('3%'),
    top: 0, bottom: 0, justifyContent: 'center',
  },
  arrowRight: {
    position: 'absolute', right: wp('3%'),
    top: 0, bottom: 0, justifyContent: 'center',
  },

  dashedDivider: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    marginHorizontal: wp('4%'),
    marginTop: hp('3%'),
  },

  /* Newsletters */
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: wp('6%'),
    marginTop: hp('2%'),
    borderRadius: wp('1.5%'),
    paddingVertical: hp('2.5%'),
    paddingHorizontal: wp('4%'),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardName: {
    fontSize: wp('4.6%'), color: '#374151',
    textAlign: 'center', marginTop: hp('1.5%'),
  },
  cardNameBusy: { color: '#9CA3AF' },

  pdfIcon: {
    width: wp('11%'), height: wp('13%'),
    backgroundColor: '#D93025',
    borderRadius: wp('1%'),
    justifyContent: 'flex-end', alignItems: 'center',
    paddingBottom: hp('0.6%'),
    overflow: 'hidden',
  },
  pdfIconDimmed: { opacity: 0.4 },
  pdfFold: {
    position: 'absolute', top: 0, right: 0,
    width: 0, height: 0,
    borderTopWidth: wp('3.5%'),
    borderLeftWidth: wp('3.5%'),
    borderTopColor: '#FFFFFF',
    borderLeftColor: 'transparent',
  },
  pdfText: { fontSize: wp('2.6%'), color: '#FFFFFF', fontWeight: '800', letterSpacing: 0.5 },
});
