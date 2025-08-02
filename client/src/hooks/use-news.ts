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
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useTrendingNews(language: Language) {
  return useQuery<NewsResponse>({
    queryKey: ['/api/news/trending', language],
    staleTime: 5 * 60 * 1000, // 5 minutes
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
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useRefreshNews() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      // Invalidate all news queries to force refresh
      queryClient.invalidateQueries({ queryKey: ['/api/news'] });
      return true;
    },
  });
}
