import {
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  useWindowDimensions,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import i18n from '@/lib/i18n';
import { useEffect, useState } from 'react';

import LanguageSwitcher from '@/components/LanguageSwitcher';
import LoginButton from '@/components/LoginButton';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:1337' : 'http://172.20.10.3:1337';

type RichTextBlock = { children?: { text: string }[] };
type RawNewsItem = {
  id: number;
  Text?: string;
  Rich_Text?: RichTextBlock[];
  DateTime?: string;
};
type NormalizedNews = { id: number; title: string; excerpt: string; date: string };

export default function HomeScreen() {
  const [news, setNews] = useState<NormalizedNews[]>([]);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  useEffect(() => {
    fetch(`${API_BASE}/api/news111?sort=DateTime:desc&pagination[limit]=3&populate=*`)
      .then(res => res.json())
      .then(json => {
        if (Array.isArray(json.data)) {
          const items = json.data.map((item: RawNewsItem) => {
            const title = item.Text || '';
            const excerpt = Array.isArray(item.Rich_Text)
              ? item.Rich_Text
                  .flatMap(b => b.children?.map(c => c.text) || [])
                  .join(' ')
                  .slice(0, 200)
                  .trim() + '...'
              : '';
            const date = item.DateTime
              ? new Date(item.DateTime).toLocaleDateString()
              : '';
            return { id: item.id, title, excerpt, date };
          });
          setNews(items);
        }
      })
      .catch(err => console.error('Ошибка загрузки новостей:', err));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.root}>
      
      <View style={styles.topBar}>
        <Image
          source={require('../../components/image/left-first-logo.png')}
          style={[styles.logo, isWide ? styles.logoLarge : styles.logoSmall]}
        />
        <Image
          source={require('../../components/image/logo-left.png')}
          style={[styles.logo, isWide ? styles.logoLarge : styles.logoSmall]}
        />
        <Text
          style={[
            styles.labTitle,
            isWide ? styles.labTitleLarge : styles.labTitleSmall,
          ]}
          numberOfLines={2}
          adjustsFontSizeToFit
        >
          {i18n.t('home.fullTitle')}
        </Text>
        <Image
          source={require('../../components/image/logo-right.png')}
          style={[styles.logo, isWide ? styles.logoLarge : styles.logoSmall]}
        />
      </View>

    
      <View style={styles.topBarButtons}>
        <LanguageSwitcher />
        <LoginButton />
      </View>

     
      <View style={styles.header}>
        <Image
          source={{
            uri: 'https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg',
          }}
          style={styles.headerImage}
        />
        <View style={styles.overlay}>
          <Text style={styles.headerTitle}>{i18n.t('home.subtitle')}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{i18n.t('home.quickActions')}</Text>
        <View
          style={{
            ...styles.grid,
            justifyContent: isWide ? 'space-between' : 'flex-start',
          }}
        >
          {[
            {
              href: '/projects',
              title: i18n.t('home.viewProjects'),
              desc: i18n.t('home.browseProjects'),
            },
            {
              href: '/admin',
              title: i18n.t('home.adminPanel'),
              desc: i18n.t('home.manageSettings'),
            },
            {
              href: '/history',
              title: i18n.t('home.labHistory'),
              desc: i18n.t('home.pastExperiments'),
            },
            {
              href: '/employees',
              title: i18n.t('home.team'),
              desc: i18n.t('home.labPersonnel'),
            },
          ].map((action, idx) => (
            <Link key={idx} href={action.href} asChild>
              <Pressable
                style={{
                  ...styles.card,
                  flexBasis: isWide ? '48%' : '100%',
                }}
              >
                <Text style={styles.cardTitle}>{action.title}</Text>
                <Text style={styles.cardDesc}>{action.desc}</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>


      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{i18n.t('home.latestNews')}</Text>
        <View
          style={{
            ...styles.grid,
            justifyContent: isWide ? 'space-between' : 'flex-start',
          }}
        >
          {news.length > 0 ? (
            news.map(item => (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/news/${item.id}`)}
                style={{
                  ...styles.card,
                  flexBasis: isWide ? '48%' : '100%',
                }}
              >
                <Text style={styles.newsTitle}>{item.title}</Text>
                <Text style={styles.newsDate}>{item.date}</Text>
                <Text numberOfLines={3} style={styles.newsExcerpt}>
                  {item.excerpt}
                </Text>
              </Pressable>
            ))
          ) : (
            <Text style={styles.noData}>{i18n.t('home.noNews')}</Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { paddingBottom: 80, backgroundColor: '#f9fafb' },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  logo: { resizeMode: 'contain' },
  logoSmall: { width: 48, height: 48 },
  logoLarge: { width: 64, height: 64 },

  labTitle: {
    flex: 1,
    flexShrink: 1,    
    flexWrap: 'wrap', 
    textAlign: 'center',
    fontWeight: '700',
    color: '#111827',
  },
  labTitleSmall: { fontSize: 14 },
  labTitleLarge: { fontSize: 18 },

  topBarButtons: {
    position: 'relative',   
    zIndex: 10,             
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },

  header: { position: 'relative', height: 200 },
  headerImage: { width: '100%', height: '100%' },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 16,
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff' },

  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 6 },
  cardDesc: { fontSize: 14, color: '#6b7280' },

  newsTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 4 },
  newsDate: { fontSize: 12, color: '#6b7280', marginBottom: 8 },
  newsExcerpt: { fontSize: 14, color: '#4b5563' },
  noData: { fontSize: 16, color: '#6b7280', textAlign: 'center', width: '100%' },
});
