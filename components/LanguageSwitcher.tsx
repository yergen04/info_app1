import { useState } from 'react';
import {
  View,
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';
import { useLanguage } from '../lib/LanguageContext';

const languages = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'kk', label: 'Қазақша' },
];

export default function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const { language, changeLanguage } = useLanguage();

  const selectLanguage = (code: 'en' | 'ru' | 'kk') => {
    changeLanguage(code);
    setOpen(false);
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setOpen(prev => !prev)} style={styles.selector}>
        <Text style={styles.selectorText}>{language.toUpperCase()}</Text>
      </Pressable>

      {open && (
        <View style={styles.dropdown}>
          {languages.map(lang => (
            <Pressable
              key={lang.code}
              onPress={() => selectLanguage(lang.code as 'en' | 'ru' | 'kk')}
              style={[styles.option, language === lang.code && styles.selected]}
            >
              <Text
                style={[
                  styles.optionText,
                  language === lang.code && styles.selectedText,
                ]}
              >
                {lang.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative', 
    zIndex: 10,
  },
  selector: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#10b981',
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 48,
  },
  selectorText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  dropdown: {
    position: 'absolute',
    top: 44, 
    left: 0,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    elevation: 5,
    width: 160,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  optionText: {
    fontSize: 16,
    color: '#111827',
  },
  selected: {
    backgroundColor: '#e0f2f1',
  },
  selectedText: {
    fontWeight: '600',
    color: '#047857',
  },
});
