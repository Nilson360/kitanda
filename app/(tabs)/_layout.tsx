import { Tabs } from 'expo-router';
import React from 'react';
import { TabBar, type TabKey } from '@/components';
import { colors } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
      tabBar={({ state, navigateToTab }) => {
        const current = (state.routes[state.index]?.name as TabKey) ?? 'index';
        return (
          <TabBar
            activeTab={current}
            onSelect={(tab) => {
              const target = state.routes.find((r) => r.name === tab);
              if (target) {
                navigateToTab(target.key);
              }
            }}
          />
        );
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="search" />
      <Tabs.Screen name="regions" />
      <Tabs.Screen name="notebook" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
