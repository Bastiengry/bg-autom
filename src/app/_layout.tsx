import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProgramsProvider } from '../state/programs';
import { ProgressProvider } from '../state/progressContext';
import { C } from '../theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ProgramsProvider>
        <ProgressProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: C.bg },
            }}
          />
        </ProgressProvider>
      </ProgramsProvider>
    </SafeAreaProvider>
  );
}
