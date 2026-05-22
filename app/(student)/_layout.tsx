import { Tabs } from 'expo-router';
import { House, BookOpen, Calendar, TrendingUp, User } from 'lucide-react-native';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function StudentLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#8B5CF6',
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
          title: 'Home',
          tabBarIcon: ({ color, size }) => <House size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="assignments"
        options={{
          title: 'Assignments',
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'Schedule',
          tabBarIcon: ({ color, size }) => <Calendar size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="grades"
        options={{
          title: 'Grades',
          tabBarIcon: ({ color, size }) => <TrendingUp size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
      <Tabs.Screen name="assignment-detail" options={{ href: null }} />
      <Tabs.Screen name="notifications"         options={{ href: null }} />
      <Tabs.Screen name="notification-detail"  options={{ href: null }} />
      <Tabs.Screen name="notes"            options={{ href: null }} />
      <Tabs.Screen name="messages"         options={{ href: null }} />
      <Tabs.Screen name="message-chat"     options={{ href: null }} />
    </Tabs>
  );
}
