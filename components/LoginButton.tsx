import { useState } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  Modal,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '@/lib/auth';
import i18n from '@/lib/i18n';

export default function LoginButton() {
  const { isAuthenticated, signIn, signOut, signInWithGoogle } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    try {
      await signIn(email.trim(), password);
      setModalVisible(false);
      setEmail('');
      setPassword('');
    } catch (err) {
      setError('Неверный email или пароль');
    }
  };

  const handleLogout = async () => {
    await signOut();
  };

  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true);
      await signInWithGoogle();
      setModalVisible(false);
    } catch (error) {
      // Alert уже показывается в самом useAuth
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <Pressable
        style={[styles.button, isAuthenticated && styles.buttonLoggedIn]}
        onPress={() => (isAuthenticated ? handleLogout() : setModalVisible(true))}
      >
        <Text style={styles.buttonText}>
          {isAuthenticated ? 'Выйти' : i18n.t('login')}
        </Text>
      </Pressable>

      <Modal
        animationType="fade"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Вход администратора</Text>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            <TextInput style={styles.input} placeholder="Пароль" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />

            <View style={styles.separatorContainer}>
              <View style={styles.separatorLine} />
              <Text style={styles.separatorText}>ИЛИ</Text>
              <View style={styles.separatorLine} />
            </View>

            <Pressable
              style={[styles.button, styles.googleButton, isGoogleLoading && styles.buttonDisabled]}
              onPress={handleGoogleSignIn}
              disabled={isGoogleLoading}
            >
              {isGoogleLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Войти через Google</Text>
              )}
            </Pressable>

            <View style={styles.modalButtons}>
              <Pressable style={[styles.button, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                <Text style={styles.buttonText}>Отмена</Text>
              </Pressable>
              <Pressable style={[styles.button, styles.loginButton]} onPress={handleLogin}>
                <Text style={styles.buttonText}>Войти</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
    button: { backgroundColor: '#10b981', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, },
    buttonLoggedIn: { backgroundColor: '#ef4444' },
    buttonText: { color: 'white', fontSize: 14, fontWeight: '600', textAlign: 'center' },
    modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 16 },
    modalContent: { backgroundColor: 'white', padding: 24, borderRadius: 12, maxWidth: 400, alignSelf: 'center', width: '100%' },
    modalTitle: { fontSize: 24, fontWeight: '600', marginBottom: 16, textAlign: 'center', color: '#111827' },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 24 },
    cancelButton: { backgroundColor: '#6b7280' },
    loginButton: { backgroundColor: '#10b981' },
    errorText: { color: '#ef4444', marginBottom: 12, textAlign: 'center', fontSize: 14 },
    googleButton: { backgroundColor: '#4285F4', paddingVertical: 12, minHeight: 44 },
    separatorContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
    separatorLine: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
    separatorText: { marginHorizontal: 10, color: '#6b7280', fontSize: 12 },
    buttonDisabled: { backgroundColor: '#9E9E9E' }
});