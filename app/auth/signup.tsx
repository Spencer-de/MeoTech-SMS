import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, User, Mail, Lock, Phone, Eye, EyeOff } from 'lucide-react-native';

export default function SignUpScreen() {
  const { role } = useLocalSearchParams();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const getRoleInfo = () => {
    switch (role) {
      case 'student':
        return { title: 'Student Registration',       color: '#8B5CF6' };
      case 'teacher':
        return { title: 'Teacher Registration',        color: '#059669' };
      case 'parent':
        return { title: 'Parent Registration',         color: '#DC2626' };
      default:
        return { title: 'Registration',                color: '#2563EB' };
    }
  };

  const roleInfo = getRoleInfo();

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { firstName, lastName, email, phone, password, confirmPassword } = formData;

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return false;
    }

    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    setLoading(true);

    // Simulate registration process
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        'Registration Successful',
        'Your account has been created successfully. Please check your email for verification.',
        [
          {
            text: 'OK',
            onPress: () => {
              switch (role) {
                case 'student': router.replace('/(student)'); break;
                case 'teacher': router.replace('/(teacher)'); break;
                case 'parent':  router.replace('/(parent)');  break;
                default:        router.replace('/(student)'); break;
              }
            }
          }
        ]
      );
    }, 1500);
  };

  const handleSignIn = () => {
    router.push(`/auth/login?role=${role}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={[roleInfo.color, '#1D4ED8'] as [string, string]} style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.push(`/auth/login?role=${role}`)}
          activeOpacity={0.8}
        >
          <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{roleInfo.title}</Text>
        <Text style={styles.headerSubtitle}>
          Create your account to get started.
        </Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.signupCard}>
          <Text style={styles.formTitle}>Create Account</Text>

          <View style={styles.nameRow}>
            <Input
              label="First Name"
              placeholder="First name"
              value={formData.firstName}
              onChangeText={(value) => updateFormData('firstName', value)}
              leftIcon={<User size={wp('5%')} color='#6B7280' />}
              containerStyle={styles.halfInput}
            />
            <Input
              label="Last Name"
              placeholder="Last name"
              value={formData.lastName}
              onChangeText={(value) => updateFormData('lastName', value)}
              leftIcon={<User size={wp('5%')} color='#6B7280' />}
              containerStyle={styles.halfInput}
            />
          </View>

          <Input
            label="Email Address"
            placeholder="Enter your email"
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            leftIcon={<Mail size={wp('5%')} color='#6B7280' />}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label="Phone Number"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChangeText={(value) => updateFormData('phone', value)}
            leftIcon={<Phone size={wp('5%')} color='#6B7280' />}
            keyboardType="phone-pad"
          />

          <Input
            label="Password"
            placeholder="Create a password"
            value={formData.password}
            onChangeText={(value) => updateFormData('password', value)}
            leftIcon={<Lock size={wp('5%')} color='#6B7280' />}
            rightIcon={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <EyeOff size={wp('5%')} color='#6B7280' />
                ) : (
                  <Eye size={wp('5%')} color='#6B7280' />
                )}
              </TouchableOpacity>
            }
            secureTextEntry={!showPassword}
          />

          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChangeText={(value) => updateFormData('confirmPassword', value)}
            leftIcon={<Lock size={wp('5%')} color='#6B7280' />}
            rightIcon={
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? (
                  <EyeOff size={wp('5%')} color='#6B7280' />
                ) : (
                  <Eye size={wp('5%')} color='#6B7280' />
                )}
              </TouchableOpacity>
            }
            secureTextEntry={!showConfirmPassword}
          />

          <Button
            title="Create Account"
            onPress={handleSignUp}
            loading={loading}
            gradient
            style={styles.signupButton}
          />

          <View style={styles.signinContainer}>
            <Text style={styles.signinText}>Already have an account? </Text>
            <TouchableOpacity onPress={handleSignIn}>
              <Text style={[styles.signinLink, { color: roleInfo.color }]}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Terms and Privacy */}
        <Card style={styles.termsCard}>
          <Text style={styles.termsText}>
            By creating an account, you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>.
          </Text>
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
  backBtn: {
    position: 'absolute',
    top: hp('2%'),
    left: wp('5%'),
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: wp('5%'),
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: wp('7%'),
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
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
    padding: hp('3%'),
  },
  signupCard: {
    marginTop: -hp('3%'),
    marginBottom: hp('3%'),
  },
  formTitle: {
    fontSize: wp('6%'),
    fontWeight: 'bold',
    lineHeight: wp('8%'),
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: hp('4%'),
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  signupButton: {
    marginTop: hp('2%'),
    marginBottom: hp('3%'),
  },
  signinContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signinText: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#6B7280',
  },
  signinLink: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    fontWeight: '600',
  },
  termsCard: {
    backgroundColor: '#9CA3AF10',
    borderColor: '#9CA3AF30',
    marginBottom: hp('6%'),
  },
  termsText: {
    fontSize: wp('3%'),
    lineHeight: wp('4%'),
    color: '#6B7280',
    textAlign: 'center',
  },
  termsLink: {
    color: '#2563EB',
    fontWeight: '600',
  },
});
