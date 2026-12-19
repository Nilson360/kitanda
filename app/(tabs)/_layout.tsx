import { Tabs, usePathname, useRouter } from 'expo-router';
import React from 'react';
import { TabBar, type TabKey } from '@/components';

function resolveActiveTab(pathname: string): TabKey {
  if (pathname.includes('/search')) return 'search';
  if (pathname.includes('/regions')) return 'regions';
  if (pathname.includes('/notebook')) return 'notebook';
  if (pathname.includes('/settings')) return 'settings';
  return 'index';
}

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = resolveActiveTab(pathname);

  const handleSelect = (tab: TabKey) => {
    if (tab === 'index') router.navigate('/(tabs)');
    else if (tab === 'search') router.navigate('/(tabs)/search');
    else if (tab === 'regions') router.navigate('/(tabs)/regions');
    else if (tab === 'notebook') router.navigate('/(tabs)/notebook');
    else router.navigate('/(tabs)/settings');
  };

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <TabBar activeTab={activeTab} onSelect={handleSelect} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="search" />
      <Tabs.Screen name="regions" />
      <Tabs.Screen name="notebook" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
