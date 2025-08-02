import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, TrendingUp, Clock, ExternalLink, RefreshCw } from 'lucide-react';
import { usePersonalizedRecommendations, useTrackInteraction, useUserSession, useReadingTimeTracker } from '@/hooks/use-recommendations';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { ArticleRecommendation, NewsArticle } from '@shared/schema';

interface RecommendationPanelProps {
  className?: string;
}

export function RecommendationPanel({ className = '' }: RecommendationPanelProps) {
  const { language, t } = useLanguage();
  const { userId, sessionId } = useUserSession();
  const trackInteraction = useTrackInteraction();
  const { startReading } = useReadingTimeTracker();
  
  const { 
    data: recommendations, 
    isLoading, 
    error, 
    refetch 
  } = usePersonalizedRecommendations(userId, language);

  const handleArticleClick = (articleId: string, url: string) => {
    // Track click interaction
    trackInteraction.mutate({
      userId,
      sessionId,
      articleId,
      actionType: 'click'
    });

    // Start reading time tracking
    const stopReading = startReading(articleId);
    
    // Store the stop function for later use (when user navigates away)
    window.addEventListener('beforeunload', stopReading);
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        stopReading();
      }
    });

    // Open article in new tab
    window.open(url, '_blank');
  };

  const handleRefresh = () => {
    refetch();
  };

  if (error) {
    return (
      <Card className={`bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 ${className}`}>
        <CardContent className="p-4">
          <div className="text-red-700 dark:text-red-300">
            {language === 'ru' ? 'Ошибка загрузки рекомендаций' : 'Error loading recommendations'}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 border-purple-200 dark:border-purple-800 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
          <Sparkles className="h-5 w-5" />
          {language === 'ru' ? 'ИИ Рекомендации' : 'AI Recommendations'}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="ml-auto h-7 px-2"
            data-testid="button-refresh-recommendations"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </CardTitle>
        
        {recommendations?.userProfile && (
          <div className="text-xs text-purple-600 dark:text-purple-400 mt-2">
            {language === 'ru' ? 'Персонализировано на основе ваших интересов: ' : 'Personalized based on your interests: '}
            {recommendations.userProfile.categories.slice(0, 3).join(', ')}
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-2/3" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : recommendations?.recommendations.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              {language === 'ru' 
                ? 'Начните читать новости, чтобы получать персональные рекомендации'
                : 'Start reading news to get personalized recommendations'
              }
            </p>
          </div>
        ) : (
          recommendations?.recommendations.slice(0, 5).map((rec) => (
            <RecommendationCard
              key={rec.id}
              recommendation={rec}
              language={language}
              onArticleClick={handleArticleClick}
            />
          ))
        )}

        {recommendations && recommendations.recommendations.length > 0 && (
          <div className="pt-2 border-t border-purple-200 dark:border-purple-800">
            <div className="text-xs text-purple-600 dark:text-purple-400 text-center">
              {language === 'ru' 
                ? `${recommendations.totalResults} персональных рекомендаций`
                : `${recommendations.totalResults} personalized recommendations`
              }
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface RecommendationCardProps {
  recommendation: ArticleRecommendation & { article: NewsArticle };
  language: 'en' | 'ru';
  onArticleClick: (articleId: string, url: string) => void;
}

function RecommendationCard({ recommendation, language, onArticleClick }: RecommendationCardProps) {
  const { article } = recommendation;
  const confidencePercentage = Math.round(recommendation.score * 100);
  
  return (
    <div 
      className="group cursor-pointer p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-200 border border-purple-100 dark:border-purple-900"
      onClick={() => onArticleClick(article.id, article.url)}
      data-testid={`recommendation-card-${article.id}`}
    >
      <div className="flex items-start gap-3">
        {article.imageUrl && (
          <img 
            src={article.imageUrl} 
            alt={article.title}
            className="w-16 h-12 object-cover rounded flex-shrink-0"
            loading="lazy"
          />
        )}
        
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium line-clamp-2 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
            {article.title}
          </h4>
          
          <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
            {article.description}
          </p>
          
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="secondary" className="text-xs bg-purple-100 dark:bg-purple-900">
              <TrendingUp className="h-3 w-3 mr-1" />
              {confidencePercentage}%
            </Badge>
            
            {article.category && (
              <Badge variant="outline" className="text-xs">
                {article.category}
              </Badge>
            )}
            
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
              <Clock className="h-3 w-3 mr-1" />
              {formatDistanceToNow(new Date(article.publishedAt), {
                addSuffix: true,
                locale: language === 'ru' ? ru : undefined
              })}
            </div>
          </div>
          
          <div className="text-xs text-purple-600 dark:text-purple-400 mt-1 italic">
            {recommendation.reason}
          </div>
        </div>
        
        <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 flex-shrink-0 transition-colors" />
      </div>
    </div>
  );
}