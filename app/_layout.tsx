import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth';
import { LanguageProvider } from '@/lib/LanguageContext';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

export default function RootLayout() {
  useEffect(() => {
    GoogleSignin.configure({
      scopes: ['https://www.googleapis.com/auth/drive.file'],
      webClientId: '259715818533-3qua8gb9u9ckavaq2qpb1v26o0fu9l32.apps.googleusercontent.com', // <-- НЕ ЗАБУДЬТЕ ВСТАВИТЬ СВОИ ID
      iosClientId: '259715818533-ari37iodqfnksmjfc4ogi9dmr5t1l27d.apps.googleusercontent.com',   // <-- НЕ ЗАБУДЬТЕ ВСТАВИТЬ СВОИ ID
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