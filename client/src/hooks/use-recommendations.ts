import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { RecommendationResponse } from '@shared/schema';

export function usePersonalizedRecommendations(userId: string, language: 'en' | 'ru' = 'en') {
  return useQuery<RecommendationResponse>({
    queryKey: ['/api/recommendations', userId, language],
    queryFn: async () => {
      const response = await fetch(`/api/recommendations/${userId}?language=${language}`);
      if (!response.ok) throw new Error('Failed to fetch recommendations');
      return response.json() as Promise<RecommendationResponse>;
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes - recommendations can be cached longer
    refetchOnWindowFocus: false, // Don't refetch too often as AI generation is expensive
  });
}

export function useTrackInteraction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      userId, 
      sessionId, 
      articleId, 
      actionType, 
      actionValue, 
      metadata 
    }: {
      userId: string;
      sessionId: string;
      articleId: string;
      actionType: 'view' | 'click' | 'share' | 'like' | 'read_time';
      actionValue?: number;
      metadata?: any;
    }) => {
      const response = await fetch('/api/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          sessionId,
          articleId,
          actionType,
          actionValue,
          metadata
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to track interaction');
      }
      
      return response.json();
    },
    onSuccess: (_, variables) => {
      // Invalidate recommendations to potentially get fresh ones
      queryClient.invalidateQueries({ 
        queryKey: ['/api/recommendations', variables.userId] 
      });
    }
  });
}

// Hook for managing user session and tracking
export function useUserSession() {
  // Generate a session ID that persists during the browser session
  const getSessionId = () => {
    let sessionId = sessionStorage.getItem('kami-eye-session');
    if (!sessionId) {
      sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('kami-eye-session', sessionId);
    }
    return sessionId;
  };

  // Generate a user ID that persists across sessions
  const getUserId = () => {
    let userId = localStorage.getItem('kami-eye-user');
    if (!userId) {
      userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('kami-eye-user', userId);
    }
    return userId;
  };

  return {
    userId: getUserId(),
    sessionId: getSessionId(),
  };
}

// Hook for tracking reading time
export function useReadingTimeTracker() {
  const trackInteraction = useTrackInteraction();
  const { userId, sessionId } = useUserSession();

  const startReading = (articleId: string) => {
    const startTime = Date.now();
    
    // Track view immediately
    trackInteraction.mutate({
      userId,
      sessionId,
      articleId,
      actionType: 'view'
    });

    return () => {
      // Calculate reading time when stopping
      const readTime = (Date.now() - startTime) / 1000; // Convert to seconds
      
      // Only track meaningful reading time (more than 3 seconds)
      if (readTime > 3) {
        trackInteraction.mutate({
          userId,
          sessionId,
          articleId,
          actionType: 'read_time',
          actionValue: readTime,
          metadata: {
            startTime,
            endTime: Date.now()
          }
        });
      }
    };
  };

  return { startReading };
}