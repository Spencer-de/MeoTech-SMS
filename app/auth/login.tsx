import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { ArrowLeft, Mail, Lock, Eye, EyeOff } from 'lucide-react-native';

export default function LoginScreen() {
  const { role } = useLocalSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const getRoleInfo = () => {
    switch (role) {
      case 'student':
        return { title: 'Student Login',        color: '#8B5CF6' };
      case 'teacher':
        return { title: 'Teacher Login',         color: '#059669' };
      case 'parent':
        return { title: 'Parent Login',          color: '#DC2626' };
      default:
        return { title: 'Login',                 color: '#2563EB' };
    }
  };

  const roleInfo = getRoleInfo();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);

    // Simulate login process
    setTimeout(() => {
      setLoading(false);
      // For demo purposes, accept any credentials
      switch (role) {
        case 'student': router.replace('/(student)'); break;
        case 'teacher': router.replace('/(teacher)'); break;
        case 'parent':  router.replace('/(parent)');  break;
        default:        router.replace('/(student)'); break;
      }
    }, 1500);
  };

  const handleForgotPassword = () => {
    Alert.alert('Forgot Password', 'Password reset functionality would be implemented here.');
  };

  const handleSignUp = () => {
    router.push(`/auth/signup?role=${role}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={[roleInfo.color, '#1D4ED8'] as [string, string]} style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.push('/auth/role-selection')}
          activeOpacity={0.8}
        >
          <ArrowLeft size={wp('5.5%')} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{roleInfo.title}</Text>
        <Text style={styles.headerSubtitle}>
          Welcome back! Please sign in to continue.
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        <Card style={styles.loginCard}>
          <Text style={styles.formTitle}>Sign In</Text>

          <Input
            label="Email Address"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            leftIcon={<Mail size={wp('5%')} color='#6B7280' />}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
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

          <TouchableOpacity style={styles.forgotPassword} onPress={handleForgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            gradient
            style={styles.loginButton}
          />

          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={handleSignUp}>
              <Text style={[styles.signupLink, { color: roleInfo.color }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Demo Credentials */}
        <Card style={styles.demoCard}>
          <Text style={styles.demoTitle}>Demo Credentials</Text>
          <Text style={styles.demoText}>
            For demonstration purposes, you can use any email and password to login.
          </Text>
          <View style={styles.demoCredentials}>
            <Text style={styles.demoLabel}>Email: demo@school.com</Text>
            <Text style={styles.demoLabel}>Password: password123</Text>
          </View>
        </Card>
      </View>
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
  loginCard: {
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: hp('3%'),
  },
  forgotPasswordText: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#2563EB',
    fontWeight: '600',
  },
  loginButton: {
    marginBottom: hp('3%'),
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#6B7280',
  },
  signupLink: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    fontWeight: '600',
  },
  demoCard: {
    backgroundColor: '#3B82F610',
    borderColor: '#3B82F630',
  },
  demoTitle: {
    fontSize: wp('4%'),
    lineHeight: wp('6%'),
    color: '#1F2937',
    fontWeight: '600',
    marginBottom: hp('1%'),
  },
  demoText: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#6B7280',
    marginBottom: hp('2%'),
  },
  demoCredentials: {
    backgroundColor: '#F8FAFC',
    padding: hp('2%'),
    borderRadius: wp('2%'),
  },
  demoLabel: {
    fontSize: wp('3%'),
    lineHeight: wp('4%'),
    color: '#1F2937',
    fontFamily: 'monospace',
    marginBottom: hp('0.5%'),
  },
});
