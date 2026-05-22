import { useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Button } from '../components/ui/Button';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { BookOpen, Users, Calendar, TrendingUp } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const onboardingData = [
  {
    id: 1,
    title: 'Welcome to EduManage',
    subtitle: 'Your comprehensive school management solution',
    description: 'Streamline your educational journey with our all-in-one platform designed for students, teachers, and parents.',
    icon: BookOpen,
    gradient: ['#667eea', '#764ba2'] as const,
  },
  {
    id: 2,
    title: 'Stay Connected',
    subtitle: 'Real-time communication and updates',
    description: 'Get instant notifications about assignments, exams, grades, and important school announcements.',
    icon: Users,
    gradient: ['#f093fb', '#f5576c'] as const,
  },
  {
    id: 3,
    title: 'Organized Schedule',
    subtitle: 'Never miss a class or deadline',
    description: 'Keep track of your timetable, assignments, and exam schedules all in one convenient place.',
    icon: Calendar,
    gradient: ['#4facfe', '#00f2fe'] as const,
  },
  {
    id: 4,
    title: 'Track Progress',
    subtitle: 'Monitor academic performance',
    description: 'View detailed reports on attendance, grades, and overall academic progress with insightful analytics.',
    icon: TrendingUp,
    gradient: ['#43e97b', '#38f9d7'] as const,
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<any>(null);

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
    } else {
      router.replace('/domain-selection');
    }
  };

  const handleSkip = () => {
    router.replace('/domain-selection');
  };

  const currentItem = onboardingData[currentIndex];
  const IconComponent = currentItem.icon;

  return (
    <View style={styles.container}>
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <LinearGradient colors={currentItem.gradient} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea}>
          {/* Skip Button */}
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>

          {/* Content */}
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <IconComponent size={wp('20%')} color='#FFFFFF' />
            </View>

            <Text style={styles.title}>{currentItem.title}</Text>
            <Text style={styles.subtitle}>{currentItem.subtitle}</Text>
            <Text style={styles.description}>{currentItem.description}</Text>
          </View>

          {/* Bottom Section */}
          <View style={styles.bottomSection}>
            {/* Page Indicators */}
            <View style={styles.pagination}>
              {onboardingData.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === currentIndex && styles.activeDot,
                  ]}
                />
              ))}
            </View>

            {/* Next Button */}
            <Button
              title={currentIndex === onboardingData.length - 1 ? 'Get Started' : 'Next'}
              onPress={handleNext}
              style={styles.nextButton}
              variant="outline"
            />
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: hp('3%'),
  },
  skipButton: {
    alignSelf: 'flex-end',
    paddingVertical: hp('2%'),
    paddingHorizontal: hp('3%'),
    marginTop: hp('2%'),
  },
  skipText: {
    color: '#FFFFFF',
    fontSize: wp('4%'),
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: hp('3%'),
  },
  iconContainer: {
    width: wp('30%'),
    height: wp('30%'),
    borderRadius: wp('15%'),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('4%'),
  },
  title: {
    fontSize: wp('8%'),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: hp('2%'),
  },
  subtitle: {
    fontSize: wp('4.5%'),
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: hp('3%'),
    opacity: 0.9,
  },
  description: {
    fontSize: wp('4%'),
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: hp('3%'),
    opacity: 0.8,
    paddingHorizontal: hp('2%'),
  },
  bottomSection: {
    paddingBottom: hp('4%'),
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('4%'),
  },
  paginationDot: {
    width: hp('1%'),
    height: hp('1%'),
    borderRadius: wp('0.5%'),
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    marginHorizontal: wp('1%'),
  },
  activeDot: {
    backgroundColor: '#FFFFFF',
    width: wp('6%'),
  },
  nextButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: '#FFFFFF',
  },
});
