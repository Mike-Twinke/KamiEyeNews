import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { NewsResponse, Language } from '@/types';

export function useRecommendedNews(language: Language) {
  return useQuery<NewsResponse>({
    queryKey: ['/api/news/recommended', language],
    queryFn: async () => {
      const response = await fetch(`/api/news/recommended?language=${language}`);
      if (!response.ok) throw new Error('Failed to fetch recommended news');
      return response.json() as Promise<NewsResponse>;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useTrendingNews(language: Language) {
  return useQuery<NewsResponse>({
    queryKey: ['/api/news/trending', language],
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useCategoryNews(category: string, language: Language) {
  return useQuery<NewsResponse>({
    queryKey: ['/api/news/category', category, language],
    queryFn: async () => {
      const response = await fetch(`/api/news/category/${category}?language=${language}`);
      if (!response.ok) throw new Error(`Failed to fetch ${category} news`);
      return response.json() as Promise<NewsResponse>;
    },
    enabled: !!category && category !== 'all',
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useRefreshNews() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      // Remove all cached news data and refetch
      await queryClient.resetQueries({ 
        predicate: (query) => {
          const key = query.queryKey[0] as string;
          return key?.includes('/api/news');
        }
      });
      return true;
    }
  });
}
