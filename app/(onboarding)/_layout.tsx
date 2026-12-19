import { Stack } from 'expo-router';
import React from 'react';
import { colors } from '@/theme/tokens';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="preferences" />
      <Stack.Screen name="notifications" />
    </Stack>
  );
}
