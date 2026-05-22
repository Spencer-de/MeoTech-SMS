import { Tabs } from 'expo-router';
import { LayoutDashboard, BookOpen, UserCheck, ClipboardList, User } from 'lucide-react-native';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function TeacherLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#059669',
        tabBarInactiveTintColor: '#9CA3AF',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
          height: hp('8%'),
          paddingBottom: hp('1%'),
          paddingTop: hp('1%'),
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="classes"
        options={{
          title: 'My Classes',
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Attendance',
          tabBarIcon: ({ color, size }) => <UserCheck size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="gradebook"
        options={{
          title: 'Gradebook',
          tabBarIcon: ({ color, size }) => <ClipboardList size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
      <Tabs.Screen name="subject-grades"  options={{ href: null }} />
      <Tabs.Screen name="students"        options={{ href: null }} />
      <Tabs.Screen name="student-grades" options={{ href: null }} />
      <Tabs.Screen name="schedule"       options={{ href: null }} />
      <Tabs.Screen name="all-students"   options={{ href: null }} />
      <Tabs.Screen name="student-profile" options={{ href: null }} />
      <Tabs.Screen name="lesson-note" options={{ href: null }} />
      <Tabs.Screen name="announce"    options={{ href: null }} />
      <Tabs.Screen name="reports"     options={{ href: null }} />
      <Tabs.Screen name="resources"             options={{ href: null }} />
      <Tabs.Screen name="notifications"         options={{ href: null }} />
      <Tabs.Screen name="notification-thread"   options={{ href: null }} />
    </Tabs>
  );
}
