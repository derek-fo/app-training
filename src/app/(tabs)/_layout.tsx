import React from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Dumbbell, Home, TrendingUp, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '@/theme/tokens';

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        width: 38,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? COLORS.amber : 'transparent',
        borderWidth: focused ? 1 : 0,
        borderColor: focused ? COLORS.amberLight : 'transparent',
      }}
    >
      {children}
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const bottomInset = Math.max(insets.bottom, 8);
  const baseTabBarHeight = 66 + bottomInset;
  const extraFontHeight =
    fontScale > 1 ? Math.ceil((fontScale - 1) * 20) : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.amber,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          ...(Platform.OS === 'web'
            ? {
                height: 'auto' as unknown as number,
                minHeight: baseTabBarHeight,
              }
            : {
                height: baseTabBarHeight + extraFontHeight,
              }),
          paddingTop: 6,
          paddingBottom: bottomInset,
        },
        tabBarItemStyle: {
          minHeight: 48,
          minWidth: 0,
          overflow: 'hidden',
          paddingVertical: 2,
          justifyContent: 'center',
        },
        tabBarIconStyle: {
          height: 28,
          flexGrow: 0,
          flexShrink: 0,
          marginBottom: 4,
        },
        tabBarLabelStyle: {
          fontFamily: FONTS.display,
          fontSize: 10,
          lineHeight: 14,
          letterSpacing: 0.8,
          textTransform: 'uppercase',
          paddingBottom: 1,
          maxWidth: '100%',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused}>
              <Home
                size={18}
                color={focused ? COLORS.textOnAmber : color}
                strokeWidth={focused ? 2.4 : 2}
              />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Treinos',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused}>
              <Dumbbell
                size={18}
                color={focused ? COLORS.textOnAmber : color}
                strokeWidth={focused ? 2.4 : 2}
              />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Evolução',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused}>
              <TrendingUp
                size={18}
                color={focused ? COLORS.textOnAmber : color}
                strokeWidth={focused ? 2.4 : 2}
              />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused}>
              <User
                size={18}
                color={focused ? COLORS.textOnAmber : color}
                strokeWidth={focused ? 2.4 : 2}
              />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  );
}
