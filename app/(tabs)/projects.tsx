// app/(tabs)/projects.tsx

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  FileText,
  Calendar,
  Link as LinkIcon,
  FileBox,
  Trash2,
  MapPin,
  BarChart2,
  CheckCircle,
  Info,
} from 'lucide-react-native';
import i18n from '@/lib/i18n';

//
// 1. Определяем тип объекта файла, как он хранится в БД после изменений
//
type FileObject = {
  url: string;
  originalName: string;
};

//
// 2. Обновляем тип Project: поля файлов теперь могут быть массивами объектов FileObject.
//    При этом добавляем обработку legacy-случая, когда в базе были просто строки-URL.
//
type Project = {
  id: string;
  title?: string;
  description?: string;
  date?: string;
  created_at?: string;

  // Раньше эти поля были string | string[], теперь — FileObject[] либо legacy string[]
  files?: any;
  report?: any;
  chem_toxicology_results?: any;
  maps?: any;
  work_completion_act?: any;
  brief_info?: any;
};

//
// 3. Функция, которая «нормализует» содержимое колонки из БД в массив FileObject.
//    Обрабатывает три случая:
//      • Если input === undefined/null → возвращает []
//      • Если input — массив объектов {url, originalName} (новая схема) → возвращает его «as is»
//      • Если input — массив строк (legacy) → преобразует каждый URL в объект { url, originalName: decodeFilenameFromUrl(url) }
//
function parseFiles(input: any): FileObject[] {
  if (!input) return [];

  // Если это строка – пытаемся распарсить JSON (в случае, если в DB сохранился JSON-string)
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      if (Array.isArray(parsed)) {
        // Рекурсивно обрабатываем, чтобы скопировать массив из строк или объектов
        return parseFiles(parsed);
      }
      return [];
    } catch {
      // Если не JSON, возможно, это единичный URL (редкий случай) → делаем одноэлементный массив
      const url = input;
      const filename = decodeURIComponent(url.split('/').pop() || url);
      return [{ url, originalName: filename }];
    }
  }

  // Если это массив
  if (Array.isArray(input)) {
    const result: FileObject[] = [];

    input.forEach((item) => {
      if (!item) return;

      // Если элемент — строка (legacy URL-only)
      if (typeof item === 'string') {
        const url = item;
        const filename = decodeURIComponent(url.split('/').pop() || url);
        result.push({ url, originalName: filename });
      }
      // Если элемент — объект и содержит {url, originalName}
      else if (
        typeof item === 'object' &&
        item.url &&
        typeof item.url === 'string' &&
        item.originalName &&
        typeof item.originalName === 'string'
      ) {
        result.push({
          url: item.url,
          originalName: item.originalName,
        });
      }
      // В других случаях — игнорируем
    });

    return result;
  }

  // Иначе — не поддерживаемый формат → возвращаем пустой массив
  return [];
}

//
// 4. Конфигурация секций, каждая секция привязана к ключу в объекте Project.
//    adminOnly = true → показываем эту секцию только админам.
//    iconColor, background — стилизация «под тип файла».
//
const FILE_TYPES: Array<{
  key: keyof Project;
  label: string;
  icon: React.FC<any>;
  iconColor: string;
  background: string;
  adminOnly: boolean;
}> = [
  {
    key: 'files',
    label: i18n.t('project_files'),
    icon: FileBox,
    iconColor: '#10b981',
    background: '#f0fdf4',
    adminOnly: false,
  },
  {
    key: 'chem_toxicology_results',
    label: i18n.t('chem_toxicology_results'),
    icon: BarChart2,
    iconColor: '#6366f1',
    background: '#f5f3ff',
    adminOnly: false,
  },
  {
    key: 'maps',
    label: i18n.t('maps'),
    icon: MapPin,
    iconColor: '#3b82f6',
    background: '#eff6ff',
    adminOnly: false,
  },
  {
    key: 'report',
    label: i18n.t('report_files'),
    icon: FileText,
    iconColor: '#f59e0b',
    background: '#fff7ed',
    adminOnly: true,
  },
  {
    key: 'work_completion_act',
    label: i18n.t('work_completion_act'),
    icon: CheckCircle,
    iconColor: '#8b5cf6',
    background: '#f3e8ff',
    adminOnly: true,
  },
  {
    key: 'brief_info',
    label: i18n.t('brief_info'),
    icon: Info,
    iconColor: '#ec4899',
    background: '#fdf2f8',
    adminOnly: true,
  },
];

export default function ProjectsScreen() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  //
  // 5. Получаем все проекты из Supabase
  //
  async function fetchProjects() {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (err) {
      console.error('Ошибка загрузки проектов:', err);
      setError(i18n.t('error_loading_projects'));
    } finally {
      setLoading(false);
    }
  }

  //
  // 6. Открыть файл по URL
  //
  const openFile = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.error('Ошибка открытия файла:', err);
    }
  };

  //
  // 7. Удалить файл: убираем запись из массива в базе и обновляем local state
  //
  const handleDeleteFile = async (
    projectId: string,
    fileObj: FileObject,
    field: keyof Project
  ) => {
    // Запрашиваем подтверждение у пользователя
    let ok = false;
    if (Platform.OS === 'web') {
      ok = window.confirm(i18n.t('confirm_delete_file'));
    } else {
      ok = await new Promise((res) =>
        Alert.alert(
          i18n.t('confirm_deletion'),
          i18n.t('confirm_delete_file'),
          [
            {
              text: i18n.t('cancel'),
              style: 'cancel',
              onPress: () => res(false),
            },
            {
              text: i18n.t('delete'),
              style: 'destructive',
              onPress: () => res(true),
            },
          ],
          { cancelable: true }
        )
      );
    }
    if (!ok) return;

    try {
      // Находим проект в local state
      const project = projects.find((p) => p.id === projectId);
      if (!project) return;

      // Парсим текущий массив файлов из поля field
      const currentArray: FileObject[] = parseFiles(project[field]);
      // Фильтруем: убираем файл, у которого url совпадает
      const updatedArray = currentArray.filter((f) => f.url !== fileObj.url);

      // Обновляем запись в Supabase (в базе хранится JSON-массив объектов)
      const { error } = await supabase
        .from('projects')
        .update({ [field]: updatedArray })
        .eq('id', projectId);

      if (error) throw error;

      // Обновляем local state
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, [field]: updatedArray } : p
        )
      );
    } catch (err) {
      console.error('Ошибка при удалении файла:', err);
      Alert.alert(i18n.t('error'), i18n.t('error_deleting_file'));
    }
  };

  //
  // 8. Рендер загрузки или ошибки
  //
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  //
  // 9. Основной JSX: список проектов и секции с файлами
  //
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('lab_projects')}</Text>
        <Text style={styles.subtitle}>
          {i18n.t('project_count', { count: projects.length })}
        </Text>
      </View>

      {projects.map((project) => (
        <View key={project.id} style={styles.card}>
          <Text style={styles.projectName}>
            {project.title || i18n.t('no_title')}
          </Text>

          <View style={styles.dateContainer}>
            <Calendar size={20} color="#6b7280" />
            <Text style={styles.dateText}>
              {project.date
                ? new Date(project.date).toLocaleDateString()
                : i18n.t('no_date')}
            </Text>
          </View>

          {!!project.description && (
            <Text style={styles.description}>{project.description}</Text>
          )}

          {/*
            10. Перебираем константу FILE_TYPES
            Для каждой секции:
              • Проверяем adminOnly и isAdmin
              • Парсим массив файлов из project[key]
              • Если массив непустой, рендерим секцию
          */}
          {FILE_TYPES.map(
            ({ key, label, icon: Icon, iconColor, background, adminOnly }) => {
              if (adminOnly && !isAdmin) return null;

              // Получаем нормализованный массив FileObject
              const filesArray: FileObject[] = parseFiles(project[key]);

              if (filesArray.length === 0) return null;

              return (
                <View key={key} style={styles.filesSection}>
                  <Text style={styles.sectionTitle}>{label}</Text>
                  {filesArray.map((fileObj, idx) => (
                    <View key={idx} style={styles.fileRow}>
                      <Pressable
                        style={[
                          styles.fileButton,
                          { backgroundColor: background },
                        ]}
                        onPress={() => openFile(fileObj.url)}
                      >
                        <Icon size={20} color={iconColor} />
                        <Text
                          style={[
                            styles.fileButtonText,
                            { color: iconColor },
                          ]}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {fileObj.originalName}
                        </Text>
                        <LinkIcon size={16} color={iconColor} />
                      </Pressable>

                      {isAdmin && (
                        <Pressable
                          style={styles.deleteButton}
                          onPress={() =>
                            handleDeleteFile(project.id, fileObj, key)
                          }
                        >
                          <Trash2 size={16} color="#ef4444" />
                        </Pressable>
                      )}
                    </View>
                  ))}
                </View>
              );
            }
          )}

          {project.created_at && (
            <Text style={styles.createdAt}>
              {i18n.t('created')}:{' '}
              {new Date(project.created_at).toLocaleDateString()}
            </Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

//
// 11. Стили
//
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 18,
    color: '#4b5563',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  projectName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  dateText: {
    color: '#6b7280',
    fontSize: 16,
  },
  description: {
    marginTop: 12,
    fontSize: 16,
    color: '#4b5563',
    lineHeight: 22,
  },
  filesSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  fileButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  fileButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  deleteButton: {
    marginLeft: 12,
    padding: 8,
    borderRadius: 4,
  },
  createdAt: {
    marginTop: 12,
    fontSize: 14,
    color: '#9ca3af',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 16,
    textAlign: 'center',
  },
});
