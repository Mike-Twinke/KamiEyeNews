import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { NewsResponse, Language } from '@/types';

export function useRecommendedNews(language: Language) {
  return useQuery<NewsResponse>({
    queryKey: ['/api/news/recommended', language],
    queryFn: async () => {
      const response = await apiRequest(`/api/news/recommended?language=${language}`);
      return response as NewsResponse;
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
      const response = await apiRequest(`/api/news/category/${category}?language=${language}`);
      return response as NewsResponse;
    },
    enabled: !!category,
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
