import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';

import {
  FloatingNavigationBar,
  MAIN_NAV_ITEMS,
} from '@/core/widgets/floating-navigation-bar';

type TabBarOverlayProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

/** Expo Router tabs with the custom floating navigation bar. */
export default function TabsLayout() {
  const tabBar = ({
    state,
    navigateToTab,
  }: TabBarOverlayProps): React.ReactElement => {
    const selectedIndex = Math.min(state.index, MAIN_NAV_ITEMS.length - 1);
    return (
      <View
        pointerEvents="box-none"
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
      >
        <FloatingNavigationBar
          items={MAIN_NAV_ITEMS}
          selectedIndex={selectedIndex}
          onDestinationSelected={(index) => {
            const route = state.routes[index];
            if (!route) return;
            navigateToTab(route.key);
          }}
        />
      </View>
    );
  };

  return (
    <Tabs
      tabBar={tabBar}
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="vehicles" />
      <Tabs.Screen name="chat" />
      <Tabs.Screen name="reminders" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
