import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLanguage } from '@/contexts/LanguageContext';
import { useChat } from '@/hooks/use-chat';
import { MessageCard } from '@/components/MessageCard';

export function ChatArea() {
  const { language, t } = useLanguage();
  const { messages, isTyping, sendMessage, addWelcomeMessage } = useChat();
  const [inputValue, setInputValue] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Add welcome message when component mounts
    if (messages.length === 0) {
      addWelcomeMessage(language);
    }
  }, [addWelcomeMessage, language, messages.length]);

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      sendMessage(inputValue, language);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSuggestedQuery = (query: string) => {
    sendMessage(query, language);
  };

  const getCurrentTime = () => {
    const locale = language === 'ru' ? 'ru-RU' : 'en-US';
    return new Date().toLocaleTimeString(locale, { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getCurrentDate = () => {
    const locale = language === 'ru' ? 'ru-RU' : 'en-US';
    return new Date().toLocaleDateString(locale, { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const suggestions = [
    t('suggestions.latest_tech'),
    t('suggestions.world_updates'),
    t('suggestions.sports_highlights')
  ];

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-chat-title">{t('chat.title')}</h1>
            <p className="text-blue-100 text-sm" data-testid="text-chat-subtitle">{t('chat.subtitle')}</p>
          </div>
          <div className="text-right">
            <div className="text-blue-100 text-sm" data-testid="text-current-time">{getCurrentTime()}</div>
            <div className="text-blue-200 text-xs" data-testid="text-current-date">{getCurrentDate()}</div>
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      <ScrollArea className="flex-1 p-6" ref={scrollAreaRef} data-testid="scroll-chat-messages">
        <div className="space-y-4">
          {messages.map((message) => (
            <MessageCard
              key={message.id}
              message={message}
              onSuggestedQuery={handleSuggestedQuery}
              showSuggestions={message.id === 'welcome'}
              suggestions={suggestions}
            />
          ))}
          
          {isTyping && (
            <div className="flex items-start space-x-3" data-testid="indicator-typing">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 max-w-md">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Chat Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <form onSubmit={handleSubmit} className="flex items-center space-x-3">
          <div className="flex-1 flex items-center bg-gray-50 dark:bg-gray-800 rounded-full px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-opacity-20">
            <Input
              type="text"
              className="flex-1 bg-transparent border-0 outline-none text-sm focus-visible:ring-0 text-gray-900 dark:text-gray-100"
              placeholder={t('chat.input_placeholder')}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              data-testid="input-chat-message"
            />
            <Button variant="ghost" size="sm" className="ml-3 p-0" data-testid="button-voice-input">
              <Mic className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </Button>
          </div>
          <Button 
            type="submit" 
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3" 
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
        <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
          <span data-testid="text-help">{t('chat.help_text')}</span>
          <span data-testid="text-chat-status">{isTyping ? t('chat.status_typing') : t('chat.status_ready')}</span>
        </div>
      </div>
    </div>
  );
}
