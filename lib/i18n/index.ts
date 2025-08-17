import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';

import en from '../locales/en/en.json';
import ru from '../locales/ru/ru.json';
import kk from '../locales/kz/kk.json';

const i18n = new I18n({ en, ru, kk });

// Получаем первый язык из списка
const deviceLocale = Localization.getLocales()[0]?.languageCode || 'en';

i18n.locale = deviceLocale;
i18n.defaultLocale = 'en';
i18n.enableFallback = true;

export const setAppLanguage = (lang: 'en' | 'ru' | 'kk') => {
  i18n.locale = lang;
};

export default i18n;
