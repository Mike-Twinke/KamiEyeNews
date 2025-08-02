import React, { useState } from 'react';
import { Settings, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRecommendedNews, useCategoryNews, useRefreshNews } from '@/hooks/use-news';
import { NewsCard } from './NewsCard';
import { CurrencyWidget } from './CurrencyWidget';
import { RecommendationPanel } from './RecommendationPanel';

interface NewsPanelProps {
  isVisible: boolean;
  onClose?: () => void;
}

export function NewsPanel({ isVisible, onClose }: NewsPanelProps) {
  const { language, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('all');
  
  // Use appropriate hook based on active category
  const { data: recommendedNews, isLoading: isLoadingRecommended } = useRecommendedNews(language);
  const { data: categoryNews, isLoading: isLoadingCategory } = useCategoryNews(
    activeCategory === 'all' ? '' : activeCategory, 
    language
  );
  
  // Determine which data to use
  const newsData = activeCategory === 'all' ? recommendedNews : categoryNews;
  const isLoading = activeCategory === 'all' ? isLoadingRecommended : isLoadingCategory;
  
  const refreshMutation = useRefreshNews();

  const categories = [
    { id: 'all', label: t('news.category_all') },
    { id: 'technology', label: t('news.category_tech') },
    { id: 'world', label: t('news.category_world') },
    { id: 'sports', label: t('news.category_sports') },
    { id: 'business', label: t('news.category_business') },
  ];

  const handleRefresh = () => {
    refreshMutation.mutate();
  };

  if (!isVisible) return null;

  return (
    <div className="w-80 bg-gray-50 dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col lg:flex hidden" data-testid="panel-news">
      {/* Mobile Close Button */}
      <div className="lg:hidden flex justify-end p-2">
        <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-news-panel">
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm text-gray-900 dark:text-gray-100" data-testid="text-news-panel-title">
            {t('news.recommended_title')}
          </h2>
          <Button variant="ghost" size="sm" className="p-0" data-testid="button-news-settings">
            <Settings className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </Button>
        </div>
        <div className="flex space-x-2 mt-3 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? "default" : "outline"}
              size="sm"
              className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${
                activeCategory === category.id 
                  ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-white' 
                  : 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600'
              }`}
              onClick={() => setActiveCategory(category.id)}
              data-testid={`button-category-${category.id}`}
            >
              {category.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Content Area with News and Currency */}
      <ScrollArea className="flex-1 p-4" data-testid="scroll-news-feed">
        <div className="space-y-6">
          {/* Show AI Recommendations for 'all' category */}
          {activeCategory === 'all' && <RecommendationPanel />}
          
          {/* Show Currency Widget only for 'all' category */}
          {activeCategory === 'all' && <CurrencyWidget />}
          
          {/* News Feed */}
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 animate-pulse">
                  <div className="w-full h-24 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : newsData?.articles && newsData.articles.length > 0 ? (
            <div className="space-y-4">
              {newsData.articles.map((article: any) => (
                <NewsCard key={article.id} article={article} variant="compact" />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500" data-testid="text-no-news">
              <div className="mb-4">
                <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="font-medium mb-2">
                {language === 'ru' ? 'Новости временно недоступны' : 'News temporarily unavailable'}
              </p>
              <p className="text-sm text-gray-400 mb-4">
                {language === 'ru' 
                  ? 'API достиг лимита запросов. Попробуйте позже'
                  : 'API rate limit reached. Please try again later'
                }
              </p>
              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleRefresh}
                  data-testid="button-retry-news"
                >
                  {language === 'ru' ? 'Попробовать снова' : 'Try again'}
                </Button>
                <p className="text-xs text-gray-400">
                  {language === 'ru' 
                    ? 'Используйте чат для поиска новостей'
                    : 'Use chat to search for news'
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full flex items-center gap-2"
          onClick={handleRefresh}
          disabled={refreshMutation.isPending}
          data-testid="button-refresh-news"
        >
          <RefreshCw className={`w-4 h-4 ${refreshMutation.isPending ? 'animate-spin' : ''}`} />
          {t('news.refresh_recommendations')}
        </Button>
      </div>
    </div>
  );
}
