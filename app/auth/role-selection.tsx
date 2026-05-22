import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { GraduationCap, Users, User, Shield } from 'lucide-react-native';

type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export default function RoleSelectionScreen() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const roles = [
    {
      id: 'student' as UserRole,
      title: 'Student',
      description: 'Access assignments, grades, schedule, and more',
      icon: GraduationCap,
      color: '#8B5CF6',
      bgColor: '#8B5CF620',
      features: ['View assignments', 'Check grades', 'Class schedule', 'Attendance records'],
    },
    {
      id: 'teacher' as UserRole,
      title: 'Teacher',
      description: 'Manage classes, create assignments, and track student progress',
      icon: Users,
      color: '#059669',
      bgColor: '#05966920',
      features: ['Create assignments', 'Grade submissions', 'Attendance marking', 'Lesson planning'],
    },
    {
      id: 'parent' as UserRole,
      title: 'Parent',
      description: 'Monitor your child\'s academic progress and school activities',
      icon: User,
      color: '#DC2626',
      bgColor: '#DC262620',
      features: ['Child\'s progress', 'Fee payments', 'Teacher communication', 'School updates'],
    },
    {
      id: 'admin' as UserRole,
      title: 'Administrator',
      description: 'Manage school operations and oversee academic activities',
      icon: Shield,
      color: '#7C2D12',
      bgColor: '#7C2D1220',
      features: ['School management', 'Staff oversight', 'Academic reports', 'System administration'],
    },
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (selectedRole) {
      router.push(`/auth/login?role=${selectedRole}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#2563EB', '#1D4ED8']} style={styles.header}>
        <Text style={styles.headerTitle}>Choose Your Role</Text>
        <Text style={styles.headerSubtitle}>
          Select how you'll be using the platform
        </Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
        {roles.map((role) => {
          const IconComponent = role.icon;
          const isSelected = selectedRole === role.id;

          return (
            <TouchableOpacity
              key={role.id}
              onPress={() => handleRoleSelect(role.id)}
              style={styles.roleItem}
            >
              <Card style={[
                styles.roleCard,
                isSelected && { borderColor: role.color, borderWidth: 2 }
              ]}>
                <View style={styles.roleHeader}>
                  <View style={[styles.roleIcon, { backgroundColor: role.bgColor }]}>
                    <IconComponent size={wp('8%')} color={role.color} />
                  </View>
                  <View style={styles.roleInfo}>
                    <Text style={styles.roleTitle}>{role.title}</Text>
                    <Text style={styles.roleDescription}>{role.description}</Text>
                  </View>
                  {isSelected && (
                    <View style={[styles.selectedIndicator, { backgroundColor: role.color }]}>
                      <Text style={styles.checkmark}>✓</Text>
                    </View>
                  )}
                </View>

                <View style={styles.featuresContainer}>
                  {role.features.map((feature, index) => (
                    <View key={index} style={styles.featureItem}>
                      <View style={[styles.featureDot, { backgroundColor: role.color }]} />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        <Button
          title="Continue"
          onPress={handleContinue}
          disabled={!selectedRole}
          gradient
          style={styles.continueButton}
        />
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
  },
  contentContainer: {
    padding: hp('3%'),
    paddingBottom: hp('6%'),
  },
  roleItem: {
    marginBottom: hp('3%'),
  },
  roleCard: {
    padding: hp('3%'),
  },
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('2%'),
  },
  roleIcon: {
    width: wp('16%'),
    height: wp('16%'),
    borderRadius: wp('8%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: hp('2%'),
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: wp('5%'),
    fontWeight: '600',
    lineHeight: wp('7%'),
    color: '#1F2937',
    marginBottom: hp('0.5%'),
  },
  roleDescription: {
    fontSize: wp('3.5%'),
    lineHeight: wp('5%'),
    color: '#6B7280',
  },
  selectedIndicator: {
    width: wp('6%'),
    height: wp('6%'),
    borderRadius: wp('3%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: wp('3.5%'),
    fontWeight: 'bold',
  },
  featuresContainer: {
    paddingLeft: hp('3%'),
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('1%'),
  },
  featureDot: {
    width: wp('1%'),
    height: wp('1%'),
    borderRadius: wp('0.5%'),
    marginRight: hp('1%'),
  },
  featureText: {
    fontSize: wp('3%'),
    lineHeight: wp('4%'),
    color: '#6B7280',
  },
  continueButton: {
    marginTop: hp('3%'),
  },
});
