import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { School, Globe, ArrowRight } from 'lucide-react-native';

export default function DomainSelectionScreen() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);

  const popularSchools = [
    { name: 'Greenwood High School', domain: 'greenwood.edu' },
    { name: 'Riverside Academy',     domain: 'riverside.edu' },
    { name: 'Oakmont International', domain: 'oakmont.edu' },
    { name: 'Sunrise Elementary',    domain: 'sunrise.edu' },
  ];

  const handleDomainSubmit = async () => {
    if (!domain.trim()) {
      Alert.alert('Error', 'Please enter your school domain');
      return;
    }

    setLoading(true);

    // Simulate domain validation
    setTimeout(() => {
      setLoading(false);
      // For demo purposes, accept any domain
      router.push('/auth/role-selection');
    }, 1500);
  };

  const handleSchoolSelect = (schoolDomain: string) => {
    setDomain(schoolDomain);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#2563EB', '#1D4ED8']} style={styles.header}>
        <View style={styles.headerContent}>
          <School size={wp('12%')} color='#FFFFFF' />
          <Text style={styles.headerTitle}>Find Your School</Text>
          <Text style={styles.headerSubtitle}>
            Enter your school's domain to get started
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
        {/* Domain Input */}
        <Card style={styles.inputCard}>
          <Text style={styles.inputLabel}>School Domain</Text>
          <Input
            placeholder="e.g., yourschool.edu"
            value={domain}
            onChangeText={setDomain}
            leftIcon={<Globe size={wp('5%')} color='#6B7280' />}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <Button
            title="Continue"
            onPress={handleDomainSubmit}
            loading={loading}
            gradient
            style={styles.continueButton}
          />
        </Card>

        {/* Popular Schools */}
        <View style={styles.popularSection}>
          <Text style={styles.popularTitle}>Popular Schools</Text>
          <Text style={styles.popularSubtitle}>
            Select from these frequently used schools
          </Text>

          {popularSchools.map((school, index) => (
            <TouchableOpacity
              key={index}
              style={styles.schoolItem}
              onPress={() => handleSchoolSelect(school.domain)}
            >
              <Card style={styles.schoolCard}>
                <View style={styles.schoolContent}>
                  <View style={styles.schoolInfo}>
                    <Text style={styles.schoolName}>{school.name}</Text>
                    <Text style={styles.schoolDomain}>{school.domain}</Text>
                  </View>
                  <ArrowRight size={wp('5%')} color='#6B7280' />
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {/* Help Section */}
        <Card style={styles.helpCard}>
          <Text style={styles.helpTitle}>Need Help?</Text>
          <Text style={styles.helpText}>
            Contact your school's IT department or administration office to get your school's domain information.
          </Text>
          <TouchableOpacity style={styles.helpButton}>
            <Text style={styles.helpButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: hp('3%'),
    paddingVertical: hp('4%'),
    borderBottomLeftRadius: wp('6%'),
    borderBottomRightRadius: wp('6%'),
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: wp('7%'),
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: hp('2%'),
    marginBottom: hp('1%'),
  },
  headerSubtitle: {
    fontSize: wp('4%'),
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: hp('3%'),
    paddingBottom: hp('6%'),
  },
  inputCard: {
    marginTop: -hp('3%'),
    marginBottom: hp('4%'),
  },
  inputLabel: {
    fontSize: wp('5%'),
    fontWeight: '600',
    lineHeight: wp('7%'),
    color: '#1F2937',
    marginBottom: hp('2%'),
  },
  continueButton: {
    marginTop: hp('2%'),
  },
  popularSection: {
    marginBottom: hp('4%'),
  },
  popularTitle: {
    fontSize: wp('5%'),
    fontWeight: '600',
    lineHeight: wp('7%'),
    color: '#1F2937',
    marginBottom: hp('0.5%'),
  },
  popularSubtitle: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#6B7280',
    marginBottom: hp('3%'),
  },
  schoolItem: {
    marginBottom: hp('2%'),
  },
  schoolCard: {
    padding: hp('2%'),
  },
  schoolContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  schoolInfo: {
    flex: 1,
  },
  schoolName: {
    fontSize: wp('4%'),
    lineHeight: wp('6%'),
    color: '#1F2937',
    fontWeight: '600',
    marginBottom: hp('0.5%'),
  },
  schoolDomain: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#6B7280',
  },
  helpCard: {
    backgroundColor: '#3B82F610',
    borderColor: '#3B82F630',
  },
  helpTitle: {
    fontSize: wp('4%'),
    lineHeight: wp('6%'),
    color: '#1F2937',
    fontWeight: '600',
    marginBottom: hp('1%'),
  },
  helpText: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#6B7280',
    marginBottom: hp('2%'),
  },
  helpButton: {
    alignSelf: 'flex-start',
  },
  helpButtonText: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#3B82F6',
    fontWeight: '600',
  },
});
