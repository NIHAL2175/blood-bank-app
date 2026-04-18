import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AppProvider } from '@/contexts/AppContext';

// Initialize global variables for user management
declare global {
  var userData: any;
  var registeredUsers: Array<{
    email: string;
    password: string;
    userData: any;
  }>;
}

export default function RootLayout() {
  useFrameworkReady();

  // Initialize global variables
  if (typeof global !== 'undefined') {
    if (!global.registeredUsers) {
      global.registeredUsers = [];
    }
  }

  return (
    <ThemeProvider>
      <AppProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </AppProvider>
    </ThemeProvider>
  );
}