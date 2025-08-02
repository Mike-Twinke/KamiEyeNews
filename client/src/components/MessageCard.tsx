import React from 'react';
import { Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatMessage } from '@/types';
import { NewsCard } from '@/components/NewsCard';

interface MessageCardProps {
  message: ChatMessage;
  onSuggestedQuery?: (query: string) => void;
  showSuggestions?: boolean;
  suggestions?: string[];
}

export function MessageCard({ message, onSuggestedQuery, showSuggestions, suggestions = [] }: MessageCardProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start space-x-3 ${isUser ? 'justify-end' : ''}`} data-testid={`message-${message.role}-${message.id}`}>
      {!isUser && (
        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div className={`max-w-2xl ${isUser ? 'order-first' : ''}`}>
        <div className="rounded-lg p-4 bg-gray-100 dark:bg-[#1f2937]">
          <p className="text-sm whitespace-pre-wrap text-gray-900 dark:text-gray-100" data-testid="text-message-content">
            {message.content}
          </p>
          
          {showSuggestions && suggestions.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="bg-white border border-gray-200 rounded-full px-3 py-1 text-xs hover:bg-gray-50 text-[#1f2d44] dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600"
                  onClick={() => onSuggestedQuery?.(suggestion)}
                  data-testid={`button-suggestion-${index}`}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          )}
        </div>
        
        {message.articles && message.articles.length > 0 && (
          <div className="mt-3 space-y-3">
            {message.articles.map((article) => (
              <NewsCard key={article.id} article={article} variant="inline" />
            ))}
          </div>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
        </div>
      )}
    </div>
  );
}
