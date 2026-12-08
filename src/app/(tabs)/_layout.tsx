import React from 'react';
import { Platform, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Dumbbell, Home, Play, User, Users } from 'lucide-react-native';
import { useThemeColors } from '@/theme/useThemeColors';

export default function TabsLayout() {
  const { colors } = useThemeColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.signal,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.hairline,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 86 : 68,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
          justifyContent: 'center',
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          fontFamily: 'JetBrainsMono_700Bold',
          fontSize: 9,
          lineHeight: 12,
          letterSpacing: 0.4,
          textTransform: 'uppercase',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color }) => <Home size={18} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Treinos',
          tabBarIcon: ({ color }) => <Dumbbell size={18} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="start"
        options={{
          title: 'Começar',
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 30,
                height: 22,
                borderRadius: 2,
                backgroundColor: focused ? colors.signal : colors.signalSoft,
                borderWidth: 1,
                borderColor: colors.signal,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Play
                size={12}
                color={focused ? '#111211' : colors.signal}
                fill={focused ? '#111211' : colors.signal}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: 'Grupos',
          tabBarIcon: ({ color }) => <Users size={18} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <User size={18} color={color} strokeWidth={2.1} />,
        }}
      />
    </Tabs>
  );
}
