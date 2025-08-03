import React from 'react';
import { ExternalLink, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NewsArticle } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { SocialShare } from './SocialShare';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'default' | 'inline' | 'compact';
  onClick?: () => void;
}

export function NewsCard({ article, variant = 'default', onClick }: NewsCardProps) {
  const { language, t } = useLanguage();

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}${t('time.minutes_ago')}`;
    } else {
      const diffInHours = Math.floor(diffInMinutes / 60);
      return `${diffInHours}${t('time.hours_ago')}`;
    }
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (article.url) {
      window.open(article.url, '_blank', 'noopener,noreferrer');
    }
  };

  const getImageSrc = () => {
    if (article.imageUrl) {
      return article.imageUrl;
    }
    // Fallback to placeholder based on category
    const category = article.category?.toLowerCase();
    switch (category) {
      case 'technology':
      case 'tech':
        return 'https://images.unsplash.com/photo-1677442136019-21780ecad995?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
      case 'business':
        return 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
      case 'sports':
        return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
      case 'health':
        return 'https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
      case 'science':
        return 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
      default:
        return 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
    }
  };

  if (variant === 'compact') {
    return (
      <article 
        className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-sm transition-shadow cursor-pointer"
        onClick={handleClick}
        data-testid={`news-card-compact-${article.id}`}
      >
        <img 
          src={getImageSrc()} 
          alt={article.title}
          className="w-full h-24 object-cover rounded mb-3"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
          }}
        />
        <h3 className="font-semibold text-sm mb-2 line-clamp-2 text-gray-900 dark:text-gray-100" data-testid="text-article-title">
          {article.title}
        </h3>
        <div className="flex items-center justify-between text-xs text-gray-700 dark:text-gray-300">
          <span className="font-medium" data-testid="text-article-source">{article.source}</span>
          <div className="flex items-center gap-1">
            <span data-testid="text-article-time">{formatTimeAgo(new Date(article.publishedAt))}</span>
            <SocialShare 
              title={article.title}
              url={article.url}
              description={article.description}
              size="sm"
              variant="icon"
            />
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'inline') {
    return (
      <div 
        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
        onClick={handleClick}
        data-testid={`news-card-inline-${article.id}`}
      >
        <img 
          src={getImageSrc()} 
          alt={article.title}
          className="w-full h-32 object-cover rounded mb-3"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
          }}
        />
        <h3 className="font-semibold text-sm mb-2 text-gray-900 dark:text-gray-100" data-testid="text-article-title">
          {article.title}
        </h3>
        {article.description && (
          <p className="text-xs text-gray-700 dark:text-gray-300 mb-2 line-clamp-2" data-testid="text-article-description">
            {article.description}
          </p>
        )}
        <div className="flex items-center justify-between text-xs text-gray-700 dark:text-gray-300">
          <span className="font-medium" data-testid="text-article-source">{article.source}</span>
          <div className="flex items-center gap-2">
            <span data-testid="text-article-time">{formatTimeAgo(new Date(article.publishedAt))}</span>
            <SocialShare 
              title={article.title}
              url={article.url}
              description={article.description}
              size="sm"
              variant="icon"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <article 
      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
      data-testid={`news-card-${article.id}`}
    >
      <img 
        src={getImageSrc()} 
        alt={article.title}
        className="w-full h-48 object-cover"
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200';
        }}
      />
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-gray-100" data-testid="text-article-title">
          {article.title}
        </h3>
        {article.description && (
          <p className="text-gray-700 dark:text-gray-300 text-sm mb-3 line-clamp-3" data-testid="text-article-description">
            {article.description}
          </p>
        )}
        <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-300 mb-3">
          <span className="font-medium" data-testid="text-article-source">{article.source}</span>
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span data-testid="text-article-time">{formatTimeAgo(new Date(article.publishedAt))}</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={handleClick}
            data-testid="button-read-article"
          >
            <ExternalLink className="w-3 h-3 mr-2" />
            {language === 'ru' ? 'Читать статью' : 'Read Article'}
          </Button>
          <SocialShare 
            title={article.title}
            url={article.url}
            description={article.description}
            size="sm"
            variant="icon"
          />
        </div>
      </div>
    </article>
  );
}
