import { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Mail, Save, Printer, X, Settings } from 'lucide-react-native';
import * as Print from 'expo-print';
import { WebView } from 'react-native-webview';
import { CLASS_STUDENTS } from '../../data/attendanceStore';
import {
  getGrade, setGrade, scoreToGrade,
  ASSIGNMENT_TYPES, CURRENT_TERM,
} from '../../data/gradesStore';

const DEFAULT_MAX: Record<string, number> = {
  'Number Work':    20,
  'Mid-Term':       30,
  'Class Exercise': 20,
  'End of Term':    100,
};

const DEFAULT_WEIGHT: Record<string, number> = {
  'Number Work':    20,
  'Mid-Term':       30,
  'Class Exercise': 20,
  'End of Term':    30,
};

type ScoreMap = Record<number, Record<string, string>>;

const C = { pos: 40, name: 150, roll: 54, score: 96, total: 72, grade: 60 };

const gradeConfig: Record<string, { bg: string; text: string }> = {
  'A+': { bg: '#D1FAE5', text: '#059669' }, 'A':  { bg: '#D1FAE5', text: '#059669' },
  'A-': { bg: '#D1FAE5', text: '#059669' }, 'B+': { bg: '#DBEAFE', text: '#2563EB' },
  'B':  { bg: '#DBEAFE', text: '#2563EB' }, 'B-': { bg: '#DBEAFE', text: '#2563EB' },
  'C+': { bg: '#FEF3C7', text: '#D97706' }, 'C':  { bg: '#FEF3C7', text: '#D97706' },
  'C-': { bg: '#FEF3C7', text: '#D97706' }, 'D':  { bg: '#FEE2E2', text: '#EF4444' },
  'F':  { bg: '#FEE2E2', text: '#DC2626' }, 'N/A':{ bg: '#F3F4F6', text: '#9CA3AF' },
};

function buildHTML(
  classId: string,
  subject: string,
  maxScores: Record<string, number>,
  weights: Record<string, number>,
  ranked: Array<{ name: string; roll: string; sc: Record<string, string>; total: number; grade: string }>,
  classAvg: number,
  filled: number,
  totalStudents: number,
): string {
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const gradeColor = (g: string) =>
    g.startsWith('A') ? '#059669' : g.startsWith('B') ? '#2563EB' : g.startsWith('C') ? '#D97706' : '#EF4444';
  const totalColor = (t: number) => t >= 80 ? '#059669' : t >= 60 ? '#D97706' : '#EF4444';
  const medalBg = (i: number) => i === 0 ? '#F59E0B' : i === 1 ? '#9CA3AF' : i === 2 ? '#CD7C54' : '#E5E7EB';
  const medalFg = (i: number) => i < 3 ? '#FFFFFF' : '#374151';

  const thCols = ['#', 'Student Name', 'Roll',
    ...ASSIGNMENT_TYPES.map(t =>
      `${t}<br/><span style="font-weight:400;font-size:10px">/${maxScores[t] ?? DEFAULT_MAX[t]} · worth ${weights[t] ?? DEFAULT_WEIGHT[t]}pts</span>`
    ),
    'Total<br/>/100', 'Grade',
  ].map(h => `<th>${h}</th>`).join('');

  const rows = ranked.map((s, idx) => {
    const cells = ASSIGNMENT_TYPES.map(t => {
      const raw = s.sc[t] || '—';
      const max = maxScores[t] ?? DEFAULT_MAX[t];
      return `<td class="score-cell">${raw !== '—' ? `${raw}/${max}` : '—'}</td>`;
    }).join('');
    return `
      <tr class="${idx % 2 === 1 ? 'alt' : ''}">
        <td><span class="pos" style="background:${medalBg(idx)};color:${medalFg(idx)}">${idx + 1}</span></td>
        <td class="name">${s.name}</td>
        <td class="center">${s.roll}</td>
        ${cells}
        <td class="total" style="color:${s.total > 0 ? totalColor(s.total) : '#9CA3AF'}">${s.total > 0 ? s.total + '%' : '—'}</td>
        <td><span class="grade" style="color:${s.total > 0 ? gradeColor(s.grade) : '#9CA3AF'}">${s.grade}</span></td>
      </tr>`;
  }).join('');

  return `<!DOCTYPE html><html lang="en"><head>
  <meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Gradebook – ${classId} – ${subject}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Helvetica Neue',Arial,sans-serif;background:#fff;color:#1F2937;padding:20px}
    .hdr{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#38BDF8,#0EA5E9);
         color:#fff;padding:18px 22px;border-radius:12px;margin-bottom:18px}
    .hdr-icon{width:44px;height:44px;background:rgba(255,255,255,.2);border-radius:10px;
              display:flex;align-items:center;justify-content:center;font-size:22px}
    .hdr h1{font-size:20px;font-weight:800;margin-bottom:2px}
    .hdr p{font-size:12px;opacity:.9}
    .meta{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
    .mc{background:#F0F9FF;border:1px solid #E0F2FE;border-radius:8px;padding:10px 14px}
    .mc .lb{font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:.4px;margin-bottom:3px}
    .mc .vl{font-size:15px;font-weight:800;color:#0369A1}
    table{width:100%;border-collapse:collapse;font-size:12px;margin-bottom:18px}
    thead tr{background:#38BDF8;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    th{color:#fff;font-weight:700;padding:9px 7px;text-align:center;white-space:nowrap}
    th:nth-child(2){text-align:left}
    tbody tr{border-bottom:1px solid #E5E7EB}
    tr.alt{background:#F9FAFB}
    td{padding:8px 7px;vertical-align:middle}
    .center{text-align:center} .name{font-weight:600}
    .score-cell{text-align:center;font-weight:500}
    .total{text-align:center;font-weight:800;font-size:13px}
    .grade{font-weight:800;font-size:13px}
    .pos{display:inline-flex;align-items:center;justify-content:center;
         width:26px;height:26px;border-radius:50%;font-weight:800;font-size:12px;
         -webkit-print-color-adjust:exact;print-color-adjust:exact}
    .summary{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px}
    .sc{background:#F0F9FF;border:1px solid #E0F2FE;border-radius:8px;padding:12px;text-align:center}
    .sc .sv{font-size:20px;font-weight:800;color:#0369A1}
    .sc .sl{font-size:11px;color:#6B7280;margin-top:2px}
    .legend{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-top:1px solid #E5E7EB;padding-top:14px}
    .ll{font-size:11px;font-weight:700;color:#6B7280;margin-right:3px}
    .lb2{padding:2px 8px;border-radius:5px;font-size:11px;font-weight:700}
    .footer{margin-top:16px;font-size:10px;color:#9CA3AF;text-align:center}
    @media print{body{padding:10px}}
  </style>
</head><body>
  <div class="hdr"><div class="hdr-icon">📋</div>
    <div><h1>Gradebook Report</h1>
      <p>${classId} &nbsp;·&nbsp; ${subject} &nbsp;·&nbsp; Term ${CURRENT_TERM} &nbsp;·&nbsp; ${date}</p>
    </div>
  </div>
  <div class="meta">
    <div class="mc"><div class="lb">Class</div><div class="vl">${classId}</div></div>
    <div class="mc"><div class="lb">Subject</div><div class="vl">${subject}</div></div>
    <div class="mc"><div class="lb">Term</div><div class="vl">Term ${CURRENT_TERM}</div></div>
    <div class="mc"><div class="lb">Date</div><div class="vl" style="font-size:12px">${date}</div></div>
  </div>
  <table><thead><tr>${thCols}</tr></thead><tbody>${rows}</tbody></table>
  <div class="summary">
    <div class="sc"><div class="sv">${classAvg > 0 ? classAvg + '%' : '—'}</div><div class="sl">Class Average</div></div>
    <div class="sc"><div class="sv">${filled}/${totalStudents}</div><div class="sl">Students Graded</div></div>
    <div class="sc"><div class="sv">${ranked[0]?.name.split(' ')[0] ?? '—'}</div><div class="sl">Top Student</div></div>
  </div>
  <div class="legend">
    <span class="ll">Grade Key:</span>
    <span class="lb2" style="background:#D1FAE5;color:#059669">A+ ≥97</span>
    <span class="lb2" style="background:#D1FAE5;color:#059669">A ≥93</span>
    <span class="lb2" style="background:#D1FAE5;color:#059669">A− ≥90</span>
    <span class="lb2" style="background:#DBEAFE;color:#2563EB">B+ ≥87</span>
    <span class="lb2" style="background:#DBEAFE;color:#2563EB">B ≥83</span>
    <span class="lb2" style="background:#DBEAFE;color:#2563EB">B− ≥80</span>
    <span class="lb2" style="background:#FEF3C7;color:#D97706">C+ ≥77</span>
    <span class="lb2" style="background:#FEF3C7;color:#D97706">C ≥73</span>
    <span class="lb2" style="background:#FEF3C7;color:#D97706">C− ≥70</span>
    <span class="lb2" style="background:#FEE2E2;color:#EF4444">D ≥60</span>
    <span class="lb2" style="background:#FEE2E2;color:#DC2626">F &lt;60</span>
  </div>
  <div class="footer">Generated by EduManage School Management System</div>
</body></html>`;
}

export default function SubjectGradesScreen() {
  const { classId, subject } = useLocalSearchParams<{ classId: string; subject: string }>();
  const unread = 1;

  const [maxScores,       setMaxScores]       = useState<Record<string, number>>({ ...DEFAULT_MAX });
  const [weights,         setWeights]         = useState<Record<string, number>>({ ...DEFAULT_WEIGHT });
  const [scores,          setScores]          = useState<ScoreMap>({});
  const [dirty,           setDirty]           = useState(false);
  const [previewVisible,  setPreviewVisible]  = useState(false);
  const [previewHTML,     setPreviewHTML]     = useState('');
  const [printing,        setPrinting]        = useState(false);

  const students = CLASS_STUDENTS[classId] ?? [];

  useEffect(() => {
    const loaded: ScoreMap = {};
    for (const s of students) {
      loaded[s.id] = {};
      for (const asgn of ASSIGNMENT_TYPES) {
        const entry = getGrade(classId, s.id, subject, asgn, CURRENT_TERM);
        loaded[s.id][asgn] = entry.score;
      }
    }
    setScores(loaded);
    setDirty(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ranked = useMemo(() => {
    return students.map(s => {
      const sc = scores[s.id] ?? {};
      let total = 0;
      for (const asgn of ASSIGNMENT_TYPES) {
        const v = sc[asgn];
        if (v && v !== '') {
          const raw    = parseInt(v);
          const max    = Math.max(maxScores[asgn] ?? DEFAULT_MAX[asgn], 1);
          const weight = weights[asgn] ?? DEFAULT_WEIGHT[asgn];
          const ratio  = Math.min(raw / max, 1);
          total += ratio * weight;
        }
      }
      total = Math.round(Math.min(total, 100));
      return { ...s, sc, total, grade: total > 0 ? scoreToGrade(total) : 'N/A' };
    }).sort((a, b) => b.total - a.total);
  }, [scores, students, maxScores, weights]);

  const filled   = ranked.filter(r => r.total > 0).length;
  const classAvg = filled > 0
    ? Math.round(ranked.filter(r => r.total > 0).reduce((s, r) => s + r.total, 0) / filled)
    : 0;

  const updateScore = (studentId: number, asgn: string, value: string) => {
    const max = maxScores[asgn] ?? DEFAULT_MAX[asgn];
    if (value !== '' && !/^\d{0,3}$/.test(value)) return;
    if (value !== '' && parseInt(value) > max) return;
    setScores(prev => ({
      ...prev,
      [studentId]: { ...(prev[studentId] ?? {}), [asgn]: value },
    }));
    setDirty(true);
  };

  const updateMax = (asgn: string, raw: string) => {
    if (raw !== '' && !/^\d{0,3}$/.test(raw)) return;
    const n = parseInt(raw);
    setMaxScores(prev => ({ ...prev, [asgn]: isNaN(n) || n <= 0 ? 1 : n }));
  };

  const updateWeight = (asgn: string, raw: string) => {
    if (raw !== '' && !/^\d{0,3}$/.test(raw)) return;
    const n = parseInt(raw);
    setWeights(prev => ({ ...prev, [asgn]: isNaN(n) || n < 0 ? 0 : n }));
  };

  const weightSum = ASSIGNMENT_TYPES.reduce((s, a) => s + (weights[a] ?? DEFAULT_WEIGHT[a]), 0);

  const saveAll = () => {
    for (const s of students) {
      const sc = scores[s.id] ?? {};
      for (const asgn of ASSIGNMENT_TYPES) {
        setGrade(classId, s.id, subject, asgn, CURRENT_TERM, sc[asgn] ?? '');
      }
    }
    setDirty(false);
    Alert.alert('Saved', `Grades for ${subject} saved.`);
  };

  const openPreview = () => {
    const html = buildHTML(classId, subject, maxScores, weights, ranked, classAvg, filled, students.length);
    setPreviewHTML(html);
    setPreviewVisible(true);
  };

  const handlePrint = async () => {
    try {
      setPrinting(true);
      await Print.printAsync({ html: previewHTML });
    } catch {
      Alert.alert('Print Failed', 'Could not open the print dialog.');
    } finally {
      setPrinting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      {/* ── Print Preview Modal ── */}
      <Modal visible={previewVisible} animationType="slide" transparent statusBarTranslucent>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalDismiss} activeOpacity={1} onPress={() => setPreviewVisible(false)} />
          <SafeAreaView style={styles.modalSheet} edges={['bottom']}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setPreviewVisible(false)}>
                <X size={wp('5%')} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Print Preview</Text>
                <Text style={styles.modalSub}>{classId} · {subject}</Text>
              </View>
              <TouchableOpacity
                style={[styles.modalPrintBtn, printing && { opacity: 0.6 }]}
                onPress={handlePrint}
                disabled={printing}
              >
                <Printer size={wp('4.5%')} color="#FFFFFF" />
                <Text style={styles.modalPrintText}>{printing ? 'Opening…' : 'Print'}</Text>
              </TouchableOpacity>
            </View>
            <WebView source={{ html: previewHTML }} style={{ flex: 1 }} showsVerticalScrollIndicator />
          </SafeAreaView>
        </View>
      </Modal>

      {/* ── Header ── */}
      <LinearGradient colors={['#7DD3FC', '#38BDF8'] as const} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.iconCircle}
            activeOpacity={0.8}
            onPress={() => router.push('/(teacher)/gradebook' as any)}
          >
            <ArrowLeft size={wp('5%')} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Subject Grades</Text>

          {dirty ? (
            <TouchableOpacity style={styles.saveChip} onPress={saveAll} activeOpacity={0.85}>
              <Save size={wp('3.8%')} color="#FFFFFF" />
              <Text style={styles.saveChipText}>Save</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.mailWrap}
              activeOpacity={0.8}
              onPress={() => router.push('/(teacher)/notifications' as any)}
            >
              <Mail size={wp('6%')} color="#FFFFFF" />
              {unread > 0 && (
                <View style={styles.mailBadge}>
                  <Text style={styles.mailBadgeText}>{unread}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: hp('5%') }}>

        {/* Subject card */}
        <View style={styles.subjectInfoCard}>
          <Text style={styles.subjectInfoName}>{subject}</Text>
          <Text style={styles.subjectInfoSub}>{classId}  ·  Term {CURRENT_TERM}</Text>
        </View>

        {/* Stats card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{students.length}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{filled}/{students.length}</Text>
            <Text style={styles.statLabel}>Graded</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{classAvg > 0 ? `${classAvg}%` : '—'}</Text>
            <Text style={styles.statLabel}>Class Avg</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{ranked[0]?.total > 0 ? `${ranked[0].total}%` : '—'}</Text>
            <Text style={styles.statLabel}>Top Score</Text>
          </View>
        </View>

        {/* ── Assessment Settings ── */}
        <View style={styles.section}>
          <View style={styles.settingsHeader}>
            <Settings size={wp('4%')} color="#0369A1" />
            <Text style={styles.sectionTitle}>Assessment Settings</Text>
            <View style={[styles.weightBadge, { backgroundColor: weightSum === 100 ? '#D1FAE5' : '#FEF3C7' }]}>
              <Text style={[styles.weightBadgeText, { color: weightSum === 100 ? '#059669' : '#D97706' }]}>
                {weightSum === 100 ? `${weightSum} ✓` : `${weightSum} ⚠`}
              </Text>
            </View>
          </View>
          <Text style={styles.sectionHint}>
            "Score out of" = raw mark sheet total · "Worth" = contribution to /100 (all Worth values should sum to 100)
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.maxRow}>
            {ASSIGNMENT_TYPES.map(asgn => (
              <View key={asgn} style={styles.maxCard}>
                <Text style={styles.maxAsgnName} numberOfLines={2}>{asgn}</Text>

                <View style={styles.maxInputWrap}>
                  <Text style={styles.maxOutOf}>Score /</Text>
                  <TextInput
                    style={styles.maxInput}
                    value={String(maxScores[asgn] ?? DEFAULT_MAX[asgn])}
                    onChangeText={v => updateMax(asgn, v)}
                    keyboardType="numeric"
                    maxLength={3}
                    selectTextOnFocus
                  />
                </View>

                <View style={[styles.maxInputWrap, { marginTop: hp('0.8%') }]}>
                  <Text style={styles.maxOutOf}>Worth </Text>
                  <TextInput
                    style={[styles.maxInput, { borderColor: weightSum === 100 ? '#38BDF8' : '#F59E0B' }]}
                    value={String(weights[asgn] ?? DEFAULT_WEIGHT[asgn])}
                    onChangeText={v => updateWeight(asgn, v)}
                    keyboardType="numeric"
                    maxLength={3}
                    selectTextOnFocus
                  />
                  <Text style={styles.maxOutOf}> pts</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ── Grade Entry Table ── */}
        <View style={styles.tableSection}>
          <View style={styles.tableTitleRow}>
            <Text style={styles.sectionTitle}>{students.length} Students</Text>
            <Text style={styles.tableHint}>Scroll right →</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ paddingBottom: hp('1%') }}>
            <View>
              {/* Table header */}
              <View style={[styles.row, styles.tableHeaderRow]}>
                <View style={[styles.cell, { width: C.pos }]}>
                  <Text style={styles.th}>#</Text>
                </View>
                <View style={[styles.cell, { width: C.name }]}>
                  <Text style={styles.th}>Student Name</Text>
                </View>
                <View style={[styles.cell, { width: C.roll }]}>
                  <Text style={styles.th}>Roll</Text>
                </View>
                {ASSIGNMENT_TYPES.map(t => (
                  <View key={t} style={[styles.cell, { width: C.score, alignItems: 'center' }]}>
                    <Text style={[styles.th, { textAlign: 'center' }]}>{t}</Text>
                    <Text style={styles.thMax}>/{maxScores[t] ?? DEFAULT_MAX[t]}</Text>
                  </View>
                ))}
                <View style={[styles.cell, { width: C.total }]}>
                  <Text style={[styles.th, { textAlign: 'center' }]}>Total</Text>
                  <Text style={[styles.thMax, { textAlign: 'center' }]}>/100</Text>
                </View>
                <View style={[styles.cell, { width: C.grade }]}>
                  <Text style={[styles.th, { textAlign: 'center' }]}>Grade</Text>
                </View>
              </View>

              {/* Student rows */}
              {ranked.map((s, idx) => {
                const gc = gradeConfig[s.grade] ?? gradeConfig['N/A'];
                return (
                  <View key={s.id} style={[styles.row, idx % 2 === 1 && styles.rowAlt]}>
                    <View style={[styles.cell, { width: C.pos, justifyContent: 'center', alignItems: 'center' }]}>
                      <View style={[
                        styles.posBubble,
                        idx === 0 && { backgroundColor: '#F59E0B' },
                        idx === 1 && { backgroundColor: '#9CA3AF' },
                        idx === 2 && { backgroundColor: '#CD7C54' },
                      ]}>
                        <Text style={[styles.posText, idx < 3 && { color: '#FFFFFF' }]}>{idx + 1}</Text>
                      </View>
                    </View>

                    <View style={[styles.cell, { width: C.name }]}>
                      <Text style={styles.nameText} numberOfLines={1}>{s.name}</Text>
                    </View>

                    <View style={[styles.cell, { width: C.roll, justifyContent: 'center' }]}>
                      <Text style={styles.rollText}>{s.roll}</Text>
                    </View>

                    {ASSIGNMENT_TYPES.map(t => {
                      const val = s.sc[t] ?? '';
                      const max = maxScores[t] ?? DEFAULT_MAX[t];
                      return (
                        <View key={t} style={[styles.cell, { width: C.score, justifyContent: 'center', alignItems: 'center' }]}>
                          <View style={styles.scoreRow}>
                            <TextInput
                              style={[styles.scoreInput, val !== '' && styles.scoreInputFilled]}
                              value={val}
                              onChangeText={v => updateScore(s.id, t, v)}
                              keyboardType="numeric"
                              maxLength={3}
                              placeholder="—"
                              placeholderTextColor="#D1D5DB"
                              selectTextOnFocus
                            />
                            <Text style={[styles.scoreMax, val !== '' && { color: '#0369A1' }]}>/{max}</Text>
                          </View>
                          {val !== '' && (
                            <Text style={styles.scorePct}>
                              {Math.round((parseInt(val) / max) * 100)}%
                            </Text>
                          )}
                        </View>
                      );
                    })}

                    <View style={[styles.cell, { width: C.total, justifyContent: 'center', alignItems: 'center' }]}>
                      <Text style={[
                        styles.totalText,
                        s.total >= 80 ? { color: '#059669' } : s.total >= 60 ? { color: '#F59E0B' } : s.total > 0 ? { color: '#EF4444' } : {},
                      ]}>
                        {s.total > 0 ? `${s.total}%` : '—'}
                      </Text>
                    </View>

                    <View style={[styles.cell, { width: C.grade, justifyContent: 'center', alignItems: 'center' }]}>
                      <View style={[styles.gradeBadge, { backgroundColor: gc.bg }]}>
                        <Text style={[styles.gradeText, { color: gc.text }]}>{s.grade}</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* ── Action Buttons ── */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionSaveBtn}
            onPress={saveAll}
            activeOpacity={0.85}
            disabled={!dirty}
          >
            <LinearGradient
              colors={dirty ? (['#7DD3FC', '#38BDF8'] as const) : (['#9CA3AF', '#6B7280'] as const)}
              style={styles.actionInner}
            >
              <Save size={wp('4.5%')} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>{dirty ? 'Save All Grades' : 'Saved'}</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionPrintBtn} onPress={openPreview} activeOpacity={0.85}>
            <LinearGradient colors={['#3B82F6', '#2563EB'] as const} style={styles.actionInner}>
              <Printer size={wp('4.5%')} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Print / Export</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  /* Header */
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('3%'),
    borderBottomLeftRadius: wp('5%'),
    borderBottomRightRadius: wp('5%'),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: wp('11%'), height: wp('11%'), borderRadius: wp('5.5%'),
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: wp('5%'), color: '#FFFFFF', fontWeight: '500' },
  mailWrap: { position: 'relative', padding: wp('1%') },
  mailBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: wp('4.5%'), height: wp('4.5%'), borderRadius: wp('2.25%'),
    backgroundColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp('1%'),
  },
  mailBadgeText: { fontSize: wp('2.5%'), color: '#FFFFFF', fontWeight: '700' },
  saveChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: wp('3%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1%'),
  },
  saveChipText: { fontSize: wp('3.5%'), fontWeight: '700', color: '#FFFFFF' },

  /* Subject card */
  subjectInfoCard: {
    marginHorizontal: wp('4%'), marginTop: hp('2%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    padding: wp('4%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  subjectInfoName: { fontSize: wp('5%'), fontWeight: '800', color: '#1F2937' },
  subjectInfoSub: { fontSize: wp('3.4%'), color: '#6B7280', marginTop: hp('0.3%') },

  /* Stats card */
  statsCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: wp('4%'), marginTop: hp('1.5%'),
    backgroundColor: '#FFFFFF', borderRadius: wp('4%'),
    paddingVertical: hp('1.8%'),
    borderWidth: 1, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: hp('4%'), backgroundColor: '#E5E7EB' },
  statNum: { fontSize: wp('4.5%'), fontWeight: '800', color: '#0369A1' },
  statLabel: { fontSize: wp('2.8%'), color: '#6B7280', marginTop: hp('0.3%'), fontWeight: '600' },

  /* Settings */
  section:        { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  settingsHeader: { flexDirection: 'row', alignItems: 'center', gap: wp('2%'), marginBottom: hp('0.4%') },
  sectionTitle:   { fontSize: wp('4.2%'), fontWeight: '700', color: '#1F2937' },
  sectionHint:    { fontSize: wp('3.2%'), color: '#6B7280', marginTop: hp('0.3%'), marginBottom: hp('1.2%') },
  maxRow:         { flexDirection: 'row', gap: wp('3%'), paddingVertical: hp('0.5%') },
  maxCard: {
    backgroundColor: '#FFFFFF', borderRadius: wp('3%'),
    borderWidth: 1, borderColor: '#E0F2FE',
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1.5%'),
    alignItems: 'center', minWidth: wp('28%'),
  },
  weightBadge: {
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.3%'),
    borderRadius: wp('3%'), marginLeft: 'auto',
  },
  weightBadgeText: { fontSize: wp('3.2%'), fontWeight: '800' },

  maxAsgnName: {
    fontSize: wp('3.2%'), fontWeight: '600', color: '#374151',
    textAlign: 'center', marginBottom: hp('0.8%'),
  },
  maxInputWrap: { flexDirection: 'row', alignItems: 'center', gap: wp('1.5%') },
  maxOutOf:     { fontSize: wp('3%'), color: '#9CA3AF' },
  maxInput: {
    width: wp('14%'), height: hp('4.5%'), borderRadius: wp('2%'),
    borderWidth: 1.5, borderColor: '#38BDF8', backgroundColor: '#F0F9FF',
    textAlign: 'center', fontSize: wp('4.5%'), fontWeight: '800', color: '#0369A1',
  },

  /* Table */
  tableSection:  { paddingHorizontal: wp('4%'), paddingTop: hp('2.5%') },
  tableTitleRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: hp('1%') },
  tableHint:     { fontSize: wp('3%'), color: '#9CA3AF' },

  row: {
    flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E5E7EB',
    minHeight: hp('7.5%'), alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  tableHeaderRow: {
    backgroundColor: '#38BDF8', borderBottomWidth: 0,
    borderRadius: wp('2%'), minHeight: hp('8%'),
  },
  rowAlt: { backgroundColor: '#F9FAFB' },
  cell:   { paddingHorizontal: 5, paddingVertical: 4 },
  th:     { fontSize: wp('2.8%'), fontWeight: '700', color: '#FFFFFF', textAlign: 'center' },
  thMax:  { fontSize: wp('2.4%'), color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginTop: 1 },

  posBubble: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center',
  },
  posText:  { fontSize: wp('3%'), fontWeight: '800', color: '#0369A1' },
  nameText: { fontSize: wp('3.3%'), fontWeight: '600', color: '#1F2937' },
  rollText: { fontSize: wp('3%'), color: '#6B7280', textAlign: 'center' },

  scoreRow:  { flexDirection: 'row', alignItems: 'center' },
  scoreInput: {
    width: 50, height: 34, borderRadius: 7,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    textAlign: 'center', fontSize: wp('3.8%'), fontWeight: '700',
    color: '#1F2937', backgroundColor: '#FFFFFF',
  },
  scoreInputFilled: { borderColor: '#38BDF8', backgroundColor: '#F0F9FF', color: '#0369A1' },
  scoreMax: { fontSize: wp('3%'), color: '#9CA3AF', fontWeight: '600', marginLeft: 2 },
  scorePct: { fontSize: wp('2.5%'), color: '#9CA3AF', marginTop: 2 },

  totalText: { fontSize: wp('3.8%'), fontWeight: '800', color: '#1F2937' },
  gradeBadge: {
    paddingHorizontal: 6, paddingVertical: 3,
    borderRadius: 6, minWidth: 40, alignItems: 'center',
  },
  gradeText: { fontSize: wp('3%'), fontWeight: '800' },

  /* Actions */
  actionRow: {
    flexDirection: 'row', gap: wp('3%'),
    paddingHorizontal: wp('4%'), marginTop: hp('2.5%'),
  },
  actionSaveBtn:  { flex: 1, borderRadius: wp('3.5%'), overflow: 'hidden' },
  actionPrintBtn: { flex: 1, borderRadius: wp('3.5%'), overflow: 'hidden' },
  actionInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2%'), paddingVertical: hp('1.8%'),
  },
  actionBtnText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#FFFFFF' },

  /* Print Preview Modal */
  modalOverlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalDismiss:  { height: hp('15%') },
  modalSheet: {
    flex: 1, backgroundColor: '#FFFFFF',
    borderTopLeftRadius: wp('5%'), borderTopRightRadius: wp('5%'), overflow: 'hidden',
  },
  modalHandle: {
    width: wp('10%'), height: 4, borderRadius: 2, backgroundColor: '#D1D5DB',
    alignSelf: 'center', marginVertical: hp('1%'),
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    backgroundColor: '#38BDF8', paddingHorizontal: wp('4%'), paddingVertical: hp('1.8%'),
  },
  modalCloseBtn: {
    width: wp('9%'), height: wp('9%'), borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', alignItems: 'center',
  },
  modalTitle:    { fontSize: wp('4.5%'), fontWeight: 'bold', color: '#FFFFFF' },
  modalSub:      { fontSize: wp('3%'), color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  modalPrintBtn: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1.5%'),
    backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: wp('2%'),
    paddingHorizontal: wp('3.5%'), paddingVertical: hp('1%'),
  },
  modalPrintText: { fontSize: wp('3.8%'), color: '#FFFFFF', fontWeight: '700' },
});
