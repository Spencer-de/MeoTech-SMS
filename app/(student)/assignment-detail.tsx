import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  ArrowLeft, BookOpen, Clock, CheckCircle2,
  Circle, AlignLeft, List,
} from 'lucide-react-native';
import { Card } from '../../components/ui/Card';

type QuestionType = 'mcq' | 'written';

interface Question {
  id: number;
  type: QuestionType;
  question: string;
  points: number;
  options?: string[];
}

interface AssignmentData {
  id: number;
  title: string;
  subject: string;
  teacher: string;
  due: string;
  color: string;
  gradientColors: readonly [string, string];
  totalPoints: number;
  instructions: string;
  questions: Question[];
}

const ASSIGNMENTS: Record<string, AssignmentData> = {
  '1': {
    id: 1,
    title: 'Calculus Problem Set 4',
    subject: 'Mathematics',
    teacher: 'Mr. Smith',
    due: 'Apr 22, 2025',
    color: '#8B5CF6',
    gradientColors: ['#8B5CF6', '#7C3AED'],
    totalPoints: 50,
    instructions: 'Show all working clearly. Partial marks are awarded. You may use a calculator for numerical answers.',
    questions: [
      {
        id: 1, type: 'mcq', points: 5,
        question: 'What is the derivative of f(x) = 3x² + 2x - 5?',
        options: ['6x + 2', '3x + 2', '6x - 5', '6x² + 2'],
      },
      {
        id: 2, type: 'mcq', points: 5,
        question: 'Which rule applies to differentiate h(x) = sin(x²)?',
        options: ['Product Rule', 'Quotient Rule', 'Chain Rule', 'Power Rule'],
      },
      {
        id: 3, type: 'written', points: 15,
        question: 'Find the integral of f(x) = 4x³ - 6x + 8 with respect to x. Show all steps clearly.',
      },
      {
        id: 4, type: 'mcq', points: 5,
        question: 'The integral of 1/x dx is:',
        options: ['1/x² + C', 'ln|x| + C', 'x·ln(x) + C', '-1/x² + C'],
      },
      {
        id: 5, type: 'written', points: 20,
        question: 'A ball is thrown upward with velocity v(t) = 20 - 10t m/s. Find (a) the maximum height reached and (b) the time when the ball returns to its starting position.',
      },
    ],
  },
  '2': {
    id: 2,
    title: 'Wave Motion Lab Report',
    subject: 'Physics',
    teacher: 'Ms. Lee',
    due: 'Apr 20, 2025',
    color: '#3B82F6',
    gradientColors: ['#3B82F6', '#2563EB'],
    totalPoints: 40,
    instructions: 'Write in full sentences. Include observations, data analysis, and conclusions.',
    questions: [
      {
        id: 1, type: 'mcq', points: 5,
        question: 'Which type of wave requires a medium to travel through?',
        options: ['Electromagnetic wave', 'Light wave', 'Mechanical wave', 'Radio wave'],
      },
      {
        id: 2, type: 'written', points: 10,
        question: 'Describe the relationship between frequency, wavelength, and wave speed. Use the formula v = fλ in your explanation.',
      },
      {
        id: 3, type: 'mcq', points: 5,
        question: 'In a transverse wave, particles move:',
        options: [
          'Parallel to wave direction',
          'Perpendicular to wave direction',
          'In circular paths',
          'Diagonally to wave direction',
        ],
      },
      {
        id: 4, type: 'written', points: 20,
        question: 'Based on the experiment, explain the standing wave pattern you observed. What happened when you changed the frequency? Include your data table observations.',
      },
    ],
  },
  '3': {
    id: 3,
    title: 'Essay: Modern Literature',
    subject: 'English',
    teacher: 'Mrs. Adams',
    due: 'Apr 25, 2025',
    color: '#10B981',
    gradientColors: ['#10B981', '#059669'],
    totalPoints: 60,
    instructions: 'Write in formal English. Each essay response should be at least 150 words. Support your arguments with textual evidence.',
    questions: [
      {
        id: 1, type: 'mcq', points: 5,
        question: 'Which literary device is used in "The road not taken" by Robert Frost as a central element?',
        options: ['Simile', 'Metaphor', 'Symbolism', 'Personification'],
      },
      {
        id: 2, type: 'written', points: 25,
        question: 'Compare and contrast the themes of identity and belonging in two modern literary works you have studied this semester. Use specific quotes to support your argument.',
      },
      {
        id: 3, type: 'written', points: 30,
        question: 'Analyse how the author\'s use of narrative perspective shapes the reader\'s understanding of the central conflict in one of the novels from your reading list. Consider first-person vs third-person narration.',
      },
    ],
  },
  '4': {
    id: 4,
    title: 'Organic Chemistry Worksheet',
    subject: 'Chemistry',
    teacher: 'Dr. Patel',
    due: 'Apr 18, 2025',
    color: '#EF4444',
    gradientColors: ['#EF4444', '#DC2626'],
    totalPoints: 30,
    instructions: 'Name the compounds using IUPAC nomenclature. Show structural formulas where required.',
    questions: [
      {
        id: 1, type: 'mcq', points: 5,
        question: 'What is the IUPAC name of CH₃-CH₂-CH₂-OH?',
        options: ['Methanol', 'Ethanol', '1-Propanol', '2-Propanol'],
      },
      {
        id: 2, type: 'mcq', points: 5,
        question: 'Which functional group characterises a ketone?',
        options: ['-OH', '-CHO', '-CO- (middle chain)', '-COOH'],
      },
      {
        id: 3, type: 'written', points: 5,
        question: 'Draw and name the structural isomers of C₄H₁₀.',
      },
      {
        id: 4, type: 'mcq', points: 5,
        question: 'Benzene (C₆H₆) is an example of:',
        options: ['Alkane', 'Alkene', 'Aromatic compound', 'Alkyne'],
      },
      {
        id: 5, type: 'written', points: 5,
        question: 'Explain the difference between a substitution reaction and an addition reaction in organic chemistry. Give one example of each.',
      },
      {
        id: 6, type: 'written', points: 5,
        question: 'Name the following compound and identify its functional group: CH₃-CO-CH₂-CH₃',
      },
    ],
  },
  '5': {
    id: 5,
    title: 'Cell Division Diagram',
    subject: 'Biology',
    teacher: 'Ms. Green',
    due: 'Apr 23, 2025',
    color: '#F59E0B',
    gradientColors: ['#F59E0B', '#D97706'],
    totalPoints: 25,
    instructions: 'Answer all questions. For written answers, use scientific terminology.',
    questions: [
      {
        id: 1, type: 'mcq', points: 5,
        question: 'During which phase of mitosis do chromosomes align at the cell\'s equator?',
        options: ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'],
      },
      {
        id: 2, type: 'mcq', points: 5,
        question: 'Meiosis produces how many daughter cells?',
        options: ['2', '4', '8', '1'],
      },
      {
        id: 3, type: 'written', points: 10,
        question: 'Explain the key differences between mitosis and meiosis. Include the purpose of each process and the number of divisions involved.',
      },
      {
        id: 4, type: 'written', points: 5,
        question: 'What is the significance of crossing over during meiosis prophase I? How does it contribute to genetic diversity?',
      },
    ],
  },
  '6': {
    id: 6,
    title: 'World War II Timeline',
    subject: 'History',
    teacher: 'Mr. Brown',
    due: 'Apr 26, 2025',
    color: '#6366F1',
    gradientColors: ['#6366F1', '#4F46E5'],
    totalPoints: 35,
    instructions: 'Use dates accurately. For essay questions, write in chronological order where appropriate.',
    questions: [
      {
        id: 1, type: 'mcq', points: 5,
        question: 'In which year did World War II officially begin in Europe?',
        options: ['1937', '1938', '1939', '1940'],
      },
      {
        id: 2, type: 'mcq', points: 5,
        question: 'Which event brought the United States into World War II?',
        options: [
          'Invasion of Poland',
          'Fall of France',
          'Attack on Pearl Harbor',
          'D-Day landings',
        ],
      },
      {
        id: 3, type: 'written', points: 10,
        question: 'Describe the significance of the Battle of Stalingrad. How did it change the course of the war on the Eastern Front?',
      },
      {
        id: 4, type: 'mcq', points: 5,
        question: 'The D-Day landings took place on:',
        options: ['June 6, 1944', 'May 8, 1945', 'August 6, 1945', 'September 1, 1939'],
      },
      {
        id: 5, type: 'written', points: 10,
        question: 'Discuss the role of propaganda in World War II. Choose ONE country and explain how its government used propaganda to influence the civilian population.',
      },
    ],
  },
};

export default function AssignmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const assignment = ASSIGNMENTS[id ?? '1'] ?? ASSIGNMENTS['1'];

  const [answers, setAnswers] = useState<Record<number, string | number>>({});

  const answered = Object.keys(answers).length;
  const total = assignment.questions.length;
  const progress = total > 0 ? answered / total : 0;
  const earnablePoints = assignment.questions
    .filter(q => answers[q.id] !== undefined && String(answers[q.id]).trim() !== '')
    .reduce((sum, q) => sum + q.points, 0);

  const handleMCQ = (qId: number, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [qId]: optionIndex }));
  };

  const handleWritten = (qId: number, text: string) => {
    setAnswers(prev => ({ ...prev, [qId]: text }));
  };

  const handleSubmit = () => {
    if (answered < total) {
      Alert.alert(
        'Incomplete Assignment',
        `You have answered ${answered} of ${total} questions. Are you sure you want to submit?`,
        [
          { text: 'Continue Working', style: 'cancel' },
          { text: 'Submit Anyway', style: 'destructive', onPress: confirmSubmit },
        ],
      );
    } else {
      confirmSubmit();
    }
  };

  const confirmSubmit = () => {
    Alert.alert(
      'Assignment Submitted!',
      `Your assignment "${assignment.title}" has been submitted successfully.`,
      [{ text: 'Back to Assignments', onPress: () => router.push('/(student)/assignments') }],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <LinearGradient colors={assignment.gradientColors} style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/(student)/assignments')}>
              <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.subjectTag}>{assignment.subject}</Text>
            </View>
            <View style={styles.pointsPill}>
              <Text style={styles.pointsText}>{assignment.totalPoints} pts</Text>
            </View>
          </View>

          <Text style={styles.headerTitle}>{assignment.title}</Text>

          <View style={styles.headerMeta}>
            <View style={styles.metaChip}>
              <BookOpen size={wp('3.5%')} color="rgba(255,255,255,0.8)" />
              <Text style={styles.metaChipText}>{assignment.teacher}</Text>
            </View>
            <View style={styles.metaChip}>
              <Clock size={wp('3.5%')} color="rgba(255,255,255,0.8)" />
              <Text style={styles.metaChipText}>Due {assignment.due}</Text>
            </View>
            <View style={styles.metaChip}>
              <List size={wp('3.5%')} color="rgba(255,255,255,0.8)" />
              <Text style={styles.metaChipText}>{total} questions</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressSection}>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressLabel}>{answered}/{total} answered</Text>
              <Text style={styles.progressLabel}>{earnablePoints} pts ready</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
          </View>
        </LinearGradient>

        {/* Instructions Banner */}
        <View style={styles.instructionsBanner}>
          <AlignLeft size={wp('4%')} color={assignment.color} />
          <Text style={styles.instructionsText} numberOfLines={2}>{assignment.instructions}</Text>
        </View>

        {/* Questions */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {assignment.questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined && String(answers[q.id]).trim() !== '';
            return (
              <Card key={q.id} style={styles.questionCard}>
                {/* Question Header */}
                <View style={styles.qHeader}>
                  <View style={[styles.qNumber, { backgroundColor: isAnswered ? assignment.color : '#F3F4F6' }]}>
                    {isAnswered
                      ? <CheckCircle2 size={wp('4%')} color="#FFFFFF" />
                      : <Text style={styles.qNumberText}>{idx + 1}</Text>
                    }
                  </View>
                  <View style={styles.qTypePill}>
                    {q.type === 'mcq'
                      ? <Circle size={wp('3%')} color="#6B7280" />
                      : <AlignLeft size={wp('3%')} color="#6B7280" />
                    }
                    <Text style={styles.qTypeText}>{q.type === 'mcq' ? 'Multiple Choice' : 'Written Answer'}</Text>
                  </View>
                  <Text style={styles.qPoints}>{q.points} pts</Text>
                </View>

                {/* Question Text */}
                <Text style={styles.qText}>{q.question}</Text>

                {/* MCQ Options */}
                {q.type === 'mcq' && q.options && (
                  <View style={styles.optionsContainer}>
                    {q.options.map((opt, i) => {
                      const selected = answers[q.id] === i;
                      return (
                        <TouchableOpacity
                          key={i}
                          style={[
                            styles.option,
                            selected && { borderColor: assignment.color, backgroundColor: `${assignment.color}12` },
                          ]}
                          onPress={() => handleMCQ(q.id, i)}
                          activeOpacity={0.75}
                        >
                          <View style={[
                            styles.optionRadio,
                            selected && { borderColor: assignment.color, backgroundColor: assignment.color },
                          ]}>
                            {selected && <View style={styles.optionRadioInner} />}
                          </View>
                          <Text style={[
                            styles.optionText,
                            selected && { color: assignment.color, fontWeight: '600' },
                          ]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {/* Written Answer */}
                {q.type === 'written' && (
                  <TextInput
                    style={[styles.textInput, isAnswered && { borderColor: assignment.color }]}
                    placeholder="Type your answer here…"
                    placeholderTextColor="#C4C4C4"
                    multiline
                    textAlignVertical="top"
                    value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                    onChangeText={text => handleWritten(q.id, text)}
                  />
                )}
              </Card>
            );
          })}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: assignment.color }]}
            onPress={handleSubmit}
            activeOpacity={0.85}
          >
            <CheckCircle2 size={wp('5%')} color="#FFFFFF" />
            <Text style={styles.submitText}>
              Submit Assignment {answered < total ? `(${answered}/${total})` : ''}
            </Text>
          </TouchableOpacity>

          <View style={{ height: hp('4%') }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  /* Header */
  header: { paddingHorizontal: wp('5%'), paddingTop: hp('1%'), paddingBottom: hp('2.5%') },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: hp('1.5%') },
  backBtn: {
    width: wp('9%'), height: wp('9%'),
    borderRadius: wp('4.5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  subjectTag: {
    fontSize: wp('3.5%'), fontWeight: '700', color: '#FFFFFF',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('3%'),
  },
  pointsPill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: wp('3%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('3%'),
  },
  pointsText: { fontSize: wp('3.5%'), fontWeight: '700', color: '#FFFFFF' },
  headerTitle: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#FFFFFF', marginBottom: hp('1.5%') },
  headerMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: wp('2%'), marginBottom: hp('2%') },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: wp('1%'),
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: wp('2.5%'), paddingVertical: hp('0.4%'),
    borderRadius: wp('3%'),
  },
  metaChipText: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.9)' },

  progressSection: { gap: hp('0.8%') },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { fontSize: wp('3%'), color: 'rgba(255,255,255,0.85)' },
  progressTrack: {
    height: hp('0.8%'), backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: wp('2%'), overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: wp('2%') },

  /* Instructions */
  instructionsBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: wp('2.5%'),
    backgroundColor: '#FFFFFF', paddingHorizontal: wp('5%'), paddingVertical: hp('1.5%'),
    borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  instructionsText: { flex: 1, fontSize: wp('3.3%'), color: '#374151', lineHeight: wp('5%') },

  /* Questions */
  scrollArea: { flex: 1 },
  scrollContent: { paddingHorizontal: wp('4%'), paddingTop: hp('2%'), gap: hp('1.5%') },

  questionCard: { padding: hp('2%'), borderRadius: wp('4%') },

  qHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: hp('1.2%'), gap: wp('2%') },
  qNumber: {
    width: wp('7.5%'), height: wp('7.5%'),
    borderRadius: wp('3.75%'),
    justifyContent: 'center', alignItems: 'center',
  },
  qNumberText: { fontSize: wp('3.8%'), fontWeight: '700', color: '#374151' },
  qTypePill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: wp('1%'),
    backgroundColor: '#F9FAFB', paddingHorizontal: wp('2%'), paddingVertical: hp('0.3%'),
    borderRadius: wp('2%'), alignSelf: 'flex-start',
  },
  qTypeText: { fontSize: wp('3%'), color: '#6B7280' },
  qPoints: { fontSize: wp('3.5%'), fontWeight: '700', color: '#374151' },

  qText: { fontSize: wp('4%'), color: '#111827', lineHeight: wp('6%'), marginBottom: hp('1.5%') },

  /* MCQ */
  optionsContainer: { gap: hp('1%') },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: wp('3%'),
    borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: wp('3%'), padding: hp('1.5%'),
    backgroundColor: '#FAFAFA',
  },
  optionRadio: {
    width: wp('5%'), height: wp('5%'),
    borderRadius: wp('2.5%'),
    borderWidth: 2, borderColor: '#D1D5DB',
    justifyContent: 'center', alignItems: 'center',
  },
  optionRadioInner: {
    width: wp('2.5%'), height: wp('2.5%'),
    borderRadius: wp('1.25%'), backgroundColor: '#FFFFFF',
  },
  optionText: { flex: 1, fontSize: wp('3.8%'), color: '#374151' },

  /* Written */
  textInput: {
    borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: wp('3%'), padding: hp('1.5%'),
    fontSize: wp('3.8%'), color: '#111827',
    minHeight: hp('14%'), lineHeight: wp('5.5%'),
    backgroundColor: '#FAFAFA',
  },

  /* Submit */
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: wp('2.5%'),
    marginTop: hp('1.5%'),
    paddingVertical: hp('2%'),
    borderRadius: wp('4%'),
  },
  submitText: { fontSize: wp('4.5%'), fontWeight: '700', color: '#FFFFFF' },
});
