import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth';
import { LanguageProvider } from '@/lib/LanguageContext';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

export default function RootLayout() {
  useEffect(() => {
    GoogleSignin.configure({
      webClientId: '585563484402-2anlnvve6qmerkhpq0qc0espjsj0v878.apps.googleusercontent.com', // <-- НЕ ЗАБУДЬТЕ ВСТАВИТЬ СВОИ ID
      iosClientId: '585563484402-55o83fmjjpe95qdliq0f8qs0cmuqhipp.apps.googleusercontent.com',   // <-- НЕ ЗАБУДЬТЕ ВСТАВИТЬ СВОИ ID
    });
  }, []);

  return (
    <AuthProvider>
      <LanguageProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="+not-found" />
        </Stack>
      </LanguageProvider>
    </AuthProvider>
  );
}