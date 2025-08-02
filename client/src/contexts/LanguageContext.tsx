import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '@/types';

interface Translations {
  [key: string]: {
    en: string;
    ru: string;
  };
}

const translations: Translations = {
  'browser.title': {
    en: 'KAMI-EYE News',
    ru: 'KAMI-EYE Новости'
  },
  'browser.search_placeholder': {
    en: 'Search news or ask AI...',
    ru: 'Поиск новостей или спросите ИИ...'
  },
  'chat.title': {
    en: 'KAMI-EYE',
    ru: 'KAMI-EYE'
  },
  'chat.subtitle': {
    en: 'Your Smart News Assistant',
    ru: 'Ваш умный помощник по новостям'
  },
  'chat.input_placeholder': {
    en: 'Ask me anything about news...',
    ru: 'Спросите меня о новостях...'
  },
  'chat.welcome_message': {
    en: "Hello! I'm KAMI-EYE, your AI news assistant. Ask me about any news!",
    ru: 'Привет! Я KAMI-EYE, ваш ИИ-помощник по новостям. Спросите меня о любых новостях!'
  },
  'chat.status_ready': {
    en: 'Ready',
    ru: 'Готов'
  },
  'chat.status_typing': {
    en: 'Typing...',
    ru: 'Печатает...'
  },
  'chat.help_text': {
    en: 'Press Enter to send, Shift+Enter for new line',
    ru: 'Enter для отправки, Shift+Enter для новой строки'
  },
  'news.recommended_title': {
    en: 'Recommended News',
    ru: 'Рекомендованные новости'
  },
  'news.refresh_recommendations': {
    en: 'Refresh Recommendations',
    ru: 'Обновить рекомендации'
  },
  'news.category_all': {
    en: 'All',
    ru: 'Все'
  },
  'news.category_tech': {
    en: 'Tech',
    ru: 'Технологии'
  },
  'news.category_world': {
    en: 'World',
    ru: 'Мир'
  },
  'news.category_sports': {
    en: 'Sports',
    ru: 'Спорт'
  },
  'news.category_business': {
    en: 'Business',
    ru: 'Бизнес'
  },
  'news.no_articles': {
    en: 'No news articles available',
    ru: 'Нет доступных новостей'
  },
  'news.try_again': {
    en: 'Try again',
    ru: 'Попробовать еще раз'
  },
  'suggestions.latest_tech': {
    en: 'Latest tech news',
    ru: 'Последние новости технологий'
  },
  'suggestions.world_updates': {
    en: 'World updates',
    ru: 'Мировые новости'
  },
  'suggestions.sports_highlights': {
    en: 'Sports highlights',
    ru: 'Спортивные события'
  },
  'time.hours_ago': {
    en: 'h ago',
    ru: 'ч назад'
  },
  'time.minutes_ago': {
    en: 'm ago',
    ru: 'м назад'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('kami-eye-language') as Language;
    if (savedLanguage && ['en', 'ru'].includes(savedLanguage)) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('kami-eye-language', lang);
  };

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
