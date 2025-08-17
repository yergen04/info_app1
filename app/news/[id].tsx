import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    Dimensions,
    Platform,
  } from 'react-native';
  import { useLocalSearchParams } from 'expo-router';
  import { useEffect, useState } from 'react';
  import { Video, ResizeMode } from 'expo-av';
  import i18n from '@/lib/i18n';
  
  const API_BASE = 'http://172.20.10.3:1337';
  const PATTERN_URL = 'https://www.transparenttextures.com/patterns/hexellence.png';
  
  const { width, height } = Dimensions.get('window');
  const CONTENT_WIDTH = width - 40;
  
  type RichTextBlock = { children?: { text: string }[] };
  type NewsDetail = {
    id: number;
    Text: string;
    Rich_Text: RichTextBlock[];
    DateTime: string;
    Media: { url: string; mime: string }[];
  };
  
  export default function NewsDetailScreen() {
    const { id } = useLocalSearchParams();
    const [content, setContent] = useState<NewsDetail | null>(null);
    const [loading, setLoading] = useState(true);
  
    useEffect(() => {
      if (!id) return;
      fetch(`${API_BASE}/api/news111?filters[id][$eq]=${id}&populate=*`)
        .then(res => res.json())
        .then(json => {
          const item = Array.isArray(json.data) && json.data[0];
          if (item) {
            const mediaArr = Array.isArray(item.Media)
              ? item.Media.map((m: any) => ({
                  url: `${API_BASE}${m.url}`,
                  mime: m.mime,
                }))
              : [];
            setContent({
              id: item.id,
              Text: item.Text || '',
              Rich_Text: Array.isArray(item.Rich_Text) ? item.Rich_Text : [],
              DateTime: item.DateTime || '',
              Media: mediaArr,
            });
          } else {
            setContent(null);
          }
          setLoading(false);
        })
        .catch(err => {
          console.error('Ошибка загрузки новости:', err);
          setLoading(false);
        });
    }, [id]);
  
    if (loading) {
      return (
        <View style={styles.center}>
          <Text>Загрузка…</Text>
        </View>
      );
    }
    if (!content) {
      return (
        <View style={styles.center}>
          <Text style={{ color: '#6b7280' }}>
            {i18n.t('home.noNews') || 'Нет новости'}
          </Text>
        </View>
      );
    }
  
    const { Text: title, Rich_Text, DateTime, Media } = content;
    const formattedDate = DateTime
      ? new Date(DateTime).toLocaleDateString()
      : '';
  

    const wrapperStyle: any = Platform.OS === 'web'
      ? {
          ...styles.wrapper,
          backgroundImage: `url(${PATTERN_URL})`,
          backgroundRepeat: 'repeat',
          backgroundSize: 'auto',
          backgroundColor: '#f9fafb',
        }
      : styles.wrapper;
  
    return (
      <View style={wrapperStyle}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.date}>{formattedDate}</Text>
  
          {Media.length > 0 ? (
            <View style={styles.mediaContainer}>
              {Media.map((m, idx) =>
                m.mime.startsWith('image') ? (
                  <Image
                    key={idx}
                    source={{ uri: m.url }}
                    style={styles.media}
                    resizeMode="contain"
                  />
                ) : (
                  <Video
                    key={idx}
                    source={{ uri: m.url }}
                    style={styles.media}
                    useNativeControls
                    resizeMode={ResizeMode.CONTAIN}
                    shouldPlay={false}
                  />
                )
              )}
            </View>
          ) : (
            <Text style={{ color: '#9ca3af', marginBottom: 12 }}>
              {i18n.t('home.noMedia') || 'Медиа не прикреплено'}
            </Text>
          )}
  
          <View style={styles.textContent}>
            {Rich_Text.map((block, i) => {
              const txt = block.children?.map(c => c.text).join(' ') || '';
              return (
                <Text key={i} style={styles.paragraph}>
                  {txt}
                </Text>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  }
  
  const styles = StyleSheet.create({
    wrapper: {
      flex: 1,
    },
    container: {
      alignItems: 'center',
      padding: 20,
      minHeight: height,
      backgroundColor: 'transparent', 
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      backgroundColor: '#f9fafb',
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#111827',
      marginBottom: 8,
      textAlign: 'center',
      maxWidth: CONTENT_WIDTH,
    },
    date: {
      fontSize: 14,
      color: '#6b7280',
      marginBottom: 20,
    },
    mediaContainer: {
      width: CONTENT_WIDTH,
      marginBottom: 20,
    },
    media: {
      width: '100%',
      height: 300,
      borderRadius: 8,
      marginBottom: 12,
    },
    textContent: {
      width: CONTENT_WIDTH,
    },
    paragraph: {
      fontSize: 16,
      color: '#1f2937',
      marginBottom: 12,
      lineHeight: 22,
    },
  });
  