import { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from './supabase';
import * as bcrypt from 'bcryptjs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

type AuthContextType = {
  isAuthenticated: boolean;
  isAdmin: boolean;
  userEmail: string | null;
  googleAccessToken: string | null;
  googleUser: any | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [googleUser, setGoogleUser] = useState<any | null>(null);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem('admin_email');
        if (savedEmail) {
          const userInfo: any = await GoogleSignin.signInSilently();
          if (userInfo && userInfo.user) {
            const user = userInfo.user;
            const tokens = await GoogleSignin.getTokens();
            setGoogleUser(user);
            setGoogleAccessToken(tokens.accessToken);
            setUserEmail(user.email);
            setIsAuthenticated(true);
            setIsAdmin(true);
          }
        }
      } catch (err) {
        // Ошибки signInSilently часто не являются критичными
      }
    };
    restoreSession();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data: admin, error } = await supabase
      .from('admin_panel')
      .select('password')
      .eq('email', email)
      .single();
    if (error || !admin?.password) {
      throw new Error('Неверные данные');
    }
    const isValid = await bcrypt.compare(password, admin.password);
    if (!isValid) {
      throw new Error('Неверные данные');
    }
    setUserEmail(email);
    setIsAuthenticated(true);
    setIsAdmin(true);
    await AsyncStorage.setItem('admin_email', email);
  };

  const signInWithGoogle = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const signInResponse: any = await GoogleSignin.signIn();
      const { idToken } = signInResponse;

      if (!idToken) {
        throw new Error('Не удалось получить idToken от Google.');
      }

      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });

      if (error) {
        throw error;
      }

      const tokens = await GoogleSignin.getTokens();
      const user = signInResponse.user;

      if (!user || !user.email) {
        throw new Error('Не удалось получить информацию о пользователе от Google.');
      }

      setGoogleUser(user);
      setGoogleAccessToken(tokens.accessToken);
      setUserEmail(user.email);
      setIsAuthenticated(true);
      setIsAdmin(true);
      await AsyncStorage.setItem('admin_email', user.email);
    } catch (error) {
      console.error('Общая ошибка входа через Google:', error);
      Alert.alert('Ошибка входа', 'Не удалось войти через Google. Попробуйте снова.');
    }
  };

  const signOutGoogle = async () => {
    try {
      await GoogleSignin.signOut();
      setGoogleUser(null);
      setGoogleAccessToken(null);
    } catch (error) {
      console.error('Ошибка выхода из Google:', error);
    }
  };

  const signOut = async () => {
    await signOutGoogle();
    setUserEmail(null);
    setIsAuthenticated(false);
    setIsAdmin(false);
    try {
      await AsyncStorage.removeItem('admin_email');
    } catch (err) {
      console.error('Ошибка при выходе:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAdmin,
        userEmail,
        googleAccessToken,
        googleUser,
        signIn,
        signOut,
        signInWithGoogle,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};