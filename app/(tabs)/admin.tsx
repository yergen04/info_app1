import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { Upload, Save } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import type { DocumentPickerAsset } from 'expo-document-picker';
import i18n from '@/lib/i18n';
import { Redirect } from 'expo-router';

// Утилиты и константы остаются без изменений
function sanitizeFileName(name: string): string {
  const lastDotIndex = name.lastIndexOf('.');
  let base = lastDotIndex !== -1 ? name.slice(0, lastDotIndex) : name;
  const ext = lastDotIndex !== -1 ? name.slice(lastDotIndex + 1) : '';
  base = base.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '_').replace(/[^A-Za-z0-9_-]/g, '').toLowerCase();
  if (ext) {
    const cleanExt = ext.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
    return `${base}.${cleanExt}`;
  } else {
    return base;
  }
}

const FILE_TYPES = ['project_file', 'report_file', 'chem_toxicology_results', 'maps', 'work_completion_act', 'brief_info'] as const;
type FileType = typeof FILE_TYPES[number];
const COLUMN_MAP: Record<FileType, string> = {
  project_file: 'files',
  report_file: 'report',
  chem_toxicology_results: 'chem_toxicology_results',
  maps: 'maps',
  work_completion_act: 'work_completion_act',
  brief_info: 'brief_info',
};
interface UploadedFile {
  url: string;
  originalName: string;
}

async function uploadFileToGoogleDrive(file: File, accessToken: string): Promise<UploadedFile> {
    const safeName = sanitizeFileName(file.name);
    const metadata = { name: safeName, mimeType: file.type || 'application/octet-stream' };
    const formData = new FormData();
    formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    formData.append('file', file);
    const uploadResponse = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formData,
    });
    if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(`Google Drive Upload Error: ${JSON.stringify(error)}`);
    }
    const uploadedFile = await uploadResponse.json();
    const fileId = uploadedFile.id;
    await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'reader', type: 'anyone' }),
    });
    const fileWithLinkResponse = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=webViewLink`, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!fileWithLinkResponse.ok) {
        throw new Error('Не удалось получить публичную ссылку на файл.');
    }
    const fileWithLink = await fileWithLinkResponse.json();
    return { url: fileWithLink.webViewLink, originalName: file.name };
}

export default function AdminScreen() {
  const { isAuthenticated, isAdmin, userEmail, googleAccessToken } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [fileType, setFileType] = useState<FileType>('project_file');
  const [selectedFile, setSelectedFile] = useState<DocumentPickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isAuthenticated || !isAdmin) {
    return <Redirect href="/" />;
  }

  async function handleFileSelect() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
        setSuccess(null);
        setError(null);
      }
    } catch (e) {
      setError(i18n.t('select_error'));
    }
  }

  async function handleSubmit() {
    console.log("Кнопка 'Сохранить' нажата, функция handleSubmit вызвана.");

    if (!isAuthenticated || !googleAccessToken) {
      Alert.alert('Ошибка', 'Для загрузки файлов необходимо войти через Google.');
      return;
    }
    if (!title || !selectedFile) {
      console.log("Ошибка: не заполнены обязательные поля 'Название' или 'Файл'.");
      setError(i18n.t('required_fields'));
      return;
    }
    
    const { data: existingProject } = await supabase.from('projects').select('id').eq('title', title).single();
    if (!existingProject && (!description || !date)) {
        console.log("Ошибка: для нового проекта не заполнено описание или дата.");
        setError(i18n.t('description_required'));
        return;
    }

    console.log("Проверки пройдены, начинаю процесс загрузки...");
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const { uri, name, mimeType } = selectedFile;
      const response = await fetch(uri);
      const blob = await response.blob();
      const fileForUpload = new File([blob], name, { type: mimeType });
      const { url, originalName } = await uploadFileToGoogleDrive(fileForUpload, googleAccessToken);
      
      const fileData = { url, originalName };
      const columnToUpdate = COLUMN_MAP[fileType];

      const { data: existingData, error: fetchError } = await supabase
        .from('projects')
        .select(columnToUpdate)
        .eq('title', title)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      const currentFiles = (existingData as Record<string, any>)?.[columnToUpdate] || [];
      const updatedFiles = [...currentFiles, fileData];

      const { error: upsertError } = await supabase.from('projects').upsert(
        {
          title: title,
          description: description,
          date: date,
          [columnToUpdate]: updatedFiles,
        },
        { onConflict: 'title' }
      );
      
      if (upsertError) {
        throw upsertError;
      }
      
      console.log("Файл успешно загружен в Google Drive и ссылка сохранена в Supabase.");
      setSuccess(i18n.t('upload_file_success'));
      setSelectedFile(null);

    } catch (err: any) {
      console.error("!!! ПРОИЗОШЛА ОШИБКА ВНУТРИ БЛОКА TRY-CATCH !!!:", err);
      setError(err.message || i18n.t('upload_error'));
    } finally {
      console.log("Процесс загрузки завершен, setLoading(false).");
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>{i18n.t('admin_panel')}</Text>
        {userEmail && <Text style={styles.subheader}>{i18n.t('logged_in_as')}: {userEmail}</Text>}
        {!!error && <Text style={styles.error}>{error}</Text>}
        {!!success && <Text style={styles.success}>{success}</Text>}
        <View style={styles.form}>
            <Text style={styles.label}>{i18n.t('project_title')}</Text>
            <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder={i18n.t('project_title_placeholder')} />
            <Text style={styles.label}>{i18n.t('project_description')}</Text>
            <TextInput style={[styles.input, styles.textarea]} value={description} onChangeText={setDescription} placeholder={i18n.t('description_placeholder')} multiline />
            <Text style={styles.label}>{i18n.t('project_date')}</Text>
            <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
            <Text style={styles.label}>{i18n.t('file_type')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeScroll}>
                {FILE_TYPES.map(ft => (<Pressable key={ft} style={[styles.typeButton, fileType === ft && styles.typeButtonActive]} onPress={() => setFileType(ft)}><Text style={[styles.typeText, fileType === ft && styles.typeTextActive]}>{i18n.t(ft)}</Text></Pressable>))}
            </ScrollView>
            <View style={styles.buttons}>
                <Pressable style={[styles.btn, styles.upload]} onPress={handleFileSelect}><Upload size={20} color="#fff" /><Text style={styles.btnText}>{selectedFile ? i18n.t('file_selected') : i18n.t('select_file')}</Text></Pressable>
                <Pressable style={[styles.btn, styles.save]} onPress={handleSubmit} disabled={loading}>{loading ? <ActivityIndicator color="#fff" /> : (<><Save size={20} color="#fff" /><Text style={styles.btnText}>{i18n.t('save')}</Text></>)}</Pressable>
            </View>
            {selectedFile && <Text style={styles.selected}>{i18n.t('selected')}: {selectedFile.name}</Text>}
        </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    message: { fontSize: 18, color: '#6b7280' },
    container: { padding: 20, backgroundColor: '#f9fafb' },
    header: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
    subheader: { fontSize: 16, color: '#6b7280', marginBottom: 16 },
    error: { color: '#ef4444', backgroundColor: '#fef2f2', padding: 12, borderRadius: 8, marginBottom: 12 },
    success: { color: '#10b981', backgroundColor: '#f0fdf4', padding: 12, borderRadius: 8, marginBottom: 12 },
    form: { backgroundColor: '#fff', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 3 },
    label: { fontSize: 16, fontWeight: '500', marginTop: 16, marginBottom: 8 },
    input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fafafa' },
    textarea: { height: 100, textAlignVertical: 'top' },
    typeScroll: { paddingVertical: 8 },
    typeButton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#f3f4f6', marginRight: 12 },
    typeButtonActive: { backgroundColor: '#10b981' },
    typeText: { fontSize: 14, fontWeight: '500', color: '#6b7280' },
    typeTextActive: { color: '#fff' },
    buttons: { flexDirection: 'row', marginTop: 20 },
    btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 8, marginRight: 12 },
    upload: { backgroundColor: '#f59e0b' },
    save: { backgroundColor: '#10b981' },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '500', marginLeft: 8 },
    selected: { marginTop: 12, fontSize: 14, color: '#6b7280' },
});