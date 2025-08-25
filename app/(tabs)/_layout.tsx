import React from 'react';
import { Tabs } from 'expo-router';
import {
  Chrome as Home,
  History,
  Users,
  FolderOpen,
  Settings,
} from 'lucide-react-native';
import { View } from 'react-native';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import LoginButton from '@/components/LoginButton';
import i18n from '@/lib/i18n';
import { useAuth } from '@/lib/auth';

export default function TabLayout() {
  const { isAuthenticated } = useAuth();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#10b981',
        tabBarInactiveTintColor: '#6b7280',
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 16 }}>
            <LanguageSwitcher />
            <LoginButton />
          </View>
        ),
      }}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Главная', 
          tabBarLabel: i18n.t('home.title'), 
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> 
        }} 
      />
      <Tabs.Screen 
        name="history" 
        options={{ 
          title: i18n.t('history.title'), 
          tabBarLabel: i18n.t('home.labHistory'), 
          tabBarIcon: ({ color, size }) => <History color={color} size={size} /> 
        }} 
      />
      <Tabs.Screen 
        name="employees" 
        options={{ 
          title: i18n.t('our_team'), 
          tabBarLabel: i18n.t('home.team'), 
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} /> 
        }} 
      />
      <Tabs.Screen 
        name="projects" 
        options={{ 
          title: i18n.t('lab_projects'), 
          tabBarLabel: i18n.t('home.viewProjects'), 
          tabBarIcon: ({ color, size }) => <FolderOpen color={color} size={size} /> 
        }} 
      />
      
      {/* ИСПРАВЛЕННЫЙ КОД ДЛЯ ВКЛАДКИ АДМИНА */}
      <Tabs.Screen
        name="admin"
        options={{
          title: i18n.t('admin'),
          tabBarLabel: i18n.t('home.adminPanel'),
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
          // Это правильный и стабильный способ скрыть вкладку от неавторизованных пользователей.
          // Экран "admin" всегда будет частью навигации (что предотвращает сбой),
          // но ссылка на него в таб-баре будет появляться только после входа.
          href: isAuthenticated ? '/admin' : null,
        }}
      />
    </Tabs>
  );
}