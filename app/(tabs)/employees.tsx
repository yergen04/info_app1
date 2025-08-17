// EmployeesScreen.tsx

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import { Mail, Phone, ChevronDown, ChevronUp } from 'lucide-react-native';
import i18n from '@/lib/i18n';

type Employee = {
  kk: string;
  ru: string;
  en: string;
  roleKey: string;
  phone: string;
  email: string;
  image: any;
  status?: {
    kk: string;
    ru: string;
    en: string;
  };
};

const employees: Employee[] = [
  {
    kk: 'Мадибеков Азамат Сансызбаевич',
    en: 'Azzamat Madibekov',
    ru: 'Мадибеков Азамат Сансызбаевич',
    roleKey: 'lead_researcher',
    phone: '+7 707 389 9707',
    email: 'madibekov@mail.ru',
    image: require('@/components/image/madibekov.jpeg'),
    status: {
      kk: `Зертхана жетекшісі – жетекші ғылыми қызметкер PhD, қауымдастырылған профессор`,
      ru: `Руководитель лаборатории – ведущий научный сотрудник PhD, ассоциированный профессор`,
      en: `Head of Laboratory – Lead Researcher PhD, Associate Professor`,
    },
  },
  {
    kk: 'Амиргалиев Нариман Амиргалиевич',
    en: 'Nariman Amirgaliev',
    ru: 'Амиргалиев Нариман Амиргалиевич',
    roleKey: 'chief_researcher',
    phone: '+7 705 402 2000',
    email: 'namirgaliev@mail.ru',
    image: require('@/components/image/amirgaliev.jpeg'),
    status: {
      kk: `Басты ғылыми қызметкер – география ғылымдарының докторы, профессор, КазНАЕН академигі`,
      ru: `Главный научный сотрудник – доктор географических наук, профессор, академик КазНАЕН`,
      en: `Chief Researcher – Doctor of Geographical Sciences, Professor, Academician of KazNAEN`,
    },
  },
  {
    kk: 'Мұсақұлқызы Айнур',
    en: 'Ainur Musakulkyzy',
    ru: 'Мұсақұлқызы Айнур',
    roleKey: 'senior_researcher',
    phone: '+7 705 965 4595',
    email: 'mus_ain@mail.ru',
    image: require('@/components/image/ainur.jpeg'),
  },
  {
    kk: 'Исмуханова Лаура Тыныштыкбаевна',
    en: 'Laura Ismukhanova',
    ru: 'Исмуханова Лаура Тыныштыкбаевна',
    roleKey: 'senior_researcher',
    phone: '+7 777 099 0702',
    email: 'l--aura@bk.ru',
    image: require('@/components/image/laura.jpeg'),
  },
  {
    kk: 'Жәди Асхат Өмірзақұлы',
    en: 'Askhat Zhadi',
    ru: 'Жәди Асхат Өмірзақұлы',
    roleKey: 'researcher',
    phone: '+7 702 306 4993',
    email: 'askhat.zhadi@mail.ru',
    image: require('@/components/image/zhadi.jpg'),
  },
  {
    kk: 'Султанбекова Ботакоз Маратовна',
    en: 'Botakoz Sultanbekova',
    ru: 'Султанбекова Ботакоз Маратовна',
    roleKey: 'junior_researcher',
    phone: '+7 702 574 7060',
    email: 'adaika_01@mail.ru',
    image: require('@/components/image/botakoz.jpeg'),
  },
  {
    kk: 'Жуматаев Серик Муратович',
    en: 'Serik Jumataev',
    ru: 'Жуматаев Серик Муратович',
    roleKey: 'junior_researcher',
    phone: '+7 777 586 7707',
    email: 'serik_geo@mail.ru',
    image: require('@/components/image/serik.jpeg'),
  },
  {
    kk: 'Алекеева Назым Бекеновна',
    en: 'Nazym Alekeeva',
    ru: 'Алекеева Назым Бекеновна',
    roleKey: 'junior_researcher',
    phone: '+7 702 539 3470',
    email: 'nazym.alekeeva@bk.ru',
    image: require('@/components/image/nazym.jpeg'),
  },
  {
    kk: 'Сұлтанаева Арай Әділбекқызы',
    en: 'Arai Sultanaeva',
    ru: 'Сұлтанаева Арай Әділбекқызы',
    roleKey: 'junior_researcher',
    phone: '+7 776 870 0299',
    email: 'arai1104@mail.ru',
    image: require('@/components/image/arai.jpeg'),
  },
  {
    kk: 'Мадибекова Айша Азаматовна',
    en: 'Aisha Madibekova',
    ru: 'Мадибекова Айша Азаматовна',
    roleKey: 'technician',
    phone: '+7 708 107 8544',
    email: 'aisha.madibekova@mail.ru',
    image: require('@/components/image/aisha.jpg'),
  },
  {
    kk: 'Максим Ерген Оразұлы',
    en: 'Yergen Maksim',
    ru: 'Максим Ерген Оразұлы',
    roleKey: 'it',
    phone: '+7 705 766 4317',
    email: 'ergen.maxim@yandex.kz',
    image: require('@/components/image/ergen.jpg'),
  },
  {
    kk: 'Полат Бекзат Құрманәліұлы',
    en: 'Bekzat Polat',
    ru: 'Полат Бекзат Құрманәліұлы',
    roleKey: 'technician',
    phone: '+7 771 876 8062',
    email: 'bekzatpolat130205@mail.ru',
    image: require('@/components/image/bekkat.jpeg'),
  },
];

export default function EmployeesScreen() {
  const lang = i18n.locale.slice(0, 2) as 'kk' | 'ru' | 'en';

  // Хранит индекс раскрытой карточки (или null, если ни одна не раскрыта)
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  // Анимация разворота стрелки
  const rotateAnim = (isExpanded: boolean) => {
    return {
      transform: [
        {
          rotate: isExpanded
            ? '180deg'
            : '0deg',
        },
      ],
    };
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{i18n.t('our_team')}</Text>

      {employees.map((employee, index) => {
        const isExpanded = expandedIndex === index;
        return (
          <View key={index} style={styles.cardWrapper}>
            <Pressable
              onPress={() => {
                // Если у сотрудника есть статус, переключаем раскрытие
                if (employee.status) {
                  setExpandedIndex(isExpanded ? null : index);
                }
              }}
              style={({ pressed }) => [
                styles.card,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Image source={employee.image} style={styles.avatar} />
              <View style={styles.info}>
                <Text style={styles.name}>{employee[lang]}</Text>
                <Text style={styles.role}>
                  {i18n.t(`roles.${employee.roleKey}`)}
                </Text>
                <View style={styles.contactInfo}>
                  <Pressable style={styles.contactButton}>
                    <Mail size={20} color="#10b981" />
                    <Text style={styles.contactText}>{employee.email}</Text>
                  </Pressable>

                  <Pressable style={styles.contactButton}>
                    <Phone size={20} color="#10b981" />
                    <Text style={styles.contactText}>{employee.phone}</Text>
                  </Pressable>
                </View>
              </View>

              {/* Иконка стрелки */}
              {employee.status && (
                <Animated.View
                  style={[styles.iconWrapper, rotateAnim(isExpanded)]}
                >
                  <ChevronDown size={24} color="#374151" />
                </Animated.View>
              )}
            </Pressable>

            {/* Блок с статусом (раскрывающийся) */}
            {employee.status && isExpanded && (
              <View style={styles.statusContainer}>
                <Text style={styles.statusText}>
                  {employee.status[lang]}
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 32,
  },
  cardWrapper: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginRight: 20,
  },
  info: {
    flex: 1,
    gap: 8,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  role: {
    fontSize: 16,
    color: '#4b5563',
  },
  contactInfo: {
    marginTop: 12,
    gap: 8,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactText: {
    color: '#4b5563',
    fontSize: 14,
  },
  iconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  statusContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 8,
    marginHorizontal: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statusText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
});
