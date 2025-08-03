import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Eye, Brain, Globe, Zap, Shield, Users } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Landing() {
  const { language, t } = useLanguage();

  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  const features = [
    {
      icon: <Brain className="h-8 w-8 text-blue-600" />,
      title: language === 'ru' ? 'ИИ Помощник' : 'AI Assistant',
      description: language === 'ru' 
        ? 'Умный анализ новостей с персональными рекомендациями'
        : 'Smart news analysis with personalized recommendations'
    },
    {
      icon: <Globe className="h-8 w-8 text-green-600" />,
      title: language === 'ru' ? 'Мировые Новости' : 'Global News',
      description: language === 'ru' 
        ? 'Актуальные новости со всего мира на русском и английском'
        : 'Real-time news from around the world in Russian and English'
    },
    {
      icon: <Zap className="h-8 w-8 text-yellow-600" />,
      title: language === 'ru' ? 'Быстрый Поиск' : 'Lightning Fast',
      description: language === 'ru' 
        ? 'Мгновенные ответы на ваши вопросы с помощью ИИ'
        : 'Instant answers to your questions powered by AI'
    },
    {
      icon: <Shield className="h-8 w-8 text-purple-600" />,
      title: language === 'ru' ? 'Безопасность' : 'Security',
      description: language === 'ru' 
        ? 'Защищенная авторизация через Replit'
        : 'Secure authentication through Replit'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900">
      {/* Header */}
      <header className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Eye className="h-10 w-10 text-blue-600" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">KAMI-EYE</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {language === 'ru' ? 'ИИ Новостной Браузер' : 'AI News Browser'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <Button
              onClick={handleLogin}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
              data-testid="button-login"
            >
              {language === 'ru' ? 'Войти' : 'Sign In'}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            {language === 'ru' ? (
              <>Ваш <span className="text-blue-600">Умный</span> Новостной Помощник</>
            ) : (
              <>Your <span className="text-blue-600">Smart</span> News Assistant</>
            )}
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            {language === 'ru' 
              ? 'KAMI-EYE использует искусственный интеллект для анализа новостей, валют и погоды, предоставляя персональные рекомендации в стиле браузера.'
              : 'KAMI-EYE uses artificial intelligence to analyze news, currencies, and weather, providing personalized recommendations in a browser-style interface.'
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              onClick={handleLogin}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg"
              data-testid="button-get-started"
            >
              {language === 'ru' ? 'Начать Использование' : 'Get Started'}
            </Button>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Users className="h-4 w-4" />
              {language === 'ru' ? 'Бесплатно с Replit аккаунтом' : 'Free with Replit account'}
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="border-none shadow-lg hover:shadow-xl transition-shadow bg-white/80 dark:bg-gray-800/80 backdrop-blur">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-full w-fit">
                  {feature.icon}
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Demo Preview */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            {language === 'ru' ? 'Интерфейс Браузера' : 'Browser Interface'}
          </h3>
          <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 border">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div className="ml-4 bg-white dark:bg-gray-600 rounded px-3 py-1 text-sm text-gray-600 dark:text-gray-300 flex-1">
                kami-eye.replit.app
              </div>
            </div>
            <div className="bg-white dark:bg-gray-600 rounded h-64 flex items-center justify-center">
              <div className="text-center">
                <Eye className="h-16 w-16 text-blue-600 mx-auto mb-4 animate-pulse" />
                <p className="text-gray-600 dark:text-gray-300">
                  {language === 'ru' 
                    ? 'ИИ анализирует новости в реальном времени...'
                    : 'AI analyzing news in real-time...'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            {language === 'ru' ? 'Готовы начать?' : 'Ready to get started?'}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            {language === 'ru' 
              ? 'Войдите с помощью вашего Replit аккаунта и получите доступ к персональным новостным рекомендациям.'
              : 'Sign in with your Replit account and get access to personalized news recommendations.'
            }
          </p>
          <Button
            onClick={handleLogin}
            size="lg"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 text-lg"
            data-testid="button-login-cta"
          >
            {language === 'ru' ? 'Войти через Replit' : 'Sign in with Replit'}
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-16 border-t border-gray-200 dark:border-gray-700">
        <div className="text-center text-gray-600 dark:text-gray-400">
          <p className="mb-2">
            {language === 'ru' 
              ? 'Создано с использованием ИИ и современных веб-технологий'
              : 'Built with AI and modern web technologies'
            }
          </p>
          <div className="flex justify-center items-center gap-2 text-sm">
            <span>Powered by</span>
            <span className="font-semibold text-blue-600">Groq</span>
            <span>•</span>
            <span className="font-semibold text-purple-600">Replit</span>
            <span>•</span>
            <span className="font-semibold text-green-600">TypeScript</span>
          </div>
        </div>
      </footer>
    </div>
  );
}