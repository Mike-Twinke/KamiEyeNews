import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { ChatMessage, ChatResponse, Language } from '@/types';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, language }: { message: string; language: Language }) => {
      const response = await apiRequest('POST', '/api/chat', { message, language });
      return response.json() as Promise<ChatResponse>;
    },
    onSuccess: (data, { message, language }) => {
      // Add user message
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        content: message,
        role: 'user',
        timestamp: new Date(),
      };

      // Add AI response
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        content: data.message,
        role: 'assistant',
        timestamp: new Date(),
        articles: data.articles,
      };

      setMessages(prev => [...prev, userMessage, aiMessage]);
      setIsTyping(false);
    },
    onError: (error) => {
      console.error('Chat error:', error);
      setIsTyping(false);
    },
  });

  const sendMessage = useCallback((message: string, language: Language) => {
    if (!message.trim()) return;
    
    setIsTyping(true);
    sendMessageMutation.mutate({ message, language });
  }, [sendMessageMutation]);

  const addWelcomeMessage = useCallback((language: Language) => {
    const welcomeText = language === 'ru' 
      ? 'Привет! Я KAMI-EYE, ваш ИИ-помощник по новостям. Спросите меня о любых новостях!'
      : "Hello! I'm KAMI-EYE, your AI news assistant. Ask me about any news!";
    
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      content: welcomeText,
      role: 'assistant',
      timestamp: new Date(),
    };

    setMessages([welcomeMessage]);
  }, []);

  return {
    messages,
    isTyping,
    sendMessage,
    addWelcomeMessage,
    isLoading: sendMessageMutation.isPending,
  };
}
