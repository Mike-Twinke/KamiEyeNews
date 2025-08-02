import React, { useState } from 'react';
import { Search, ArrowLeft, ArrowRight, RotateCcw, Plus, Mic, User, MoreVertical, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/contexts/LanguageContext';

interface BrowserHeaderProps {
  onNavigate?: (url: string) => void;
  onSearch?: (query: string) => void;
}

export function BrowserHeader({ onNavigate, onSearch }: BrowserHeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const [addressValue, setAddressValue] = useState('kami-eye://news-chat');

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(addressValue);
    }
    if (onSearch && addressValue) {
      onSearch(addressValue);
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      {/* Tabs Row */}
      <div className="flex items-end px-2 pt-2">
        <div className="bg-white dark:bg-gray-700 border-t border-l border-r border-gray-200 dark:border-gray-600 rounded-t-lg px-4 py-2 mr-1 flex items-center space-x-2 min-w-0 max-w-64" data-testid="browser-tab-active">
          <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          <span className="text-sm font-medium truncate text-gray-900 dark:text-gray-100">{t('browser.title')}</span>
          <Button variant="ghost" size="sm" className="h-auto p-0 w-4 h-4" data-testid="button-close-tab">
            <Plus className="w-3 h-3 rotate-45" />
          </Button>
        </div>
        <Button variant="ghost" size="sm" className="p-2" data-testid="button-new-tab">
          <Plus className="w-4 h-4 text-gray-500" />
        </Button>
      </div>

      {/* Navigation Bar */}
      <div className="flex items-center px-4 py-2 space-x-3">
        {/* Navigation Buttons */}
        <div className="flex space-x-1">
          <Button variant="ghost" size="sm" className="p-2 rounded-full" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 text-gray-500" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2 rounded-full" data-testid="button-forward">
            <ArrowRight className="w-4 h-4 text-gray-500" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2 rounded-full" data-testid="button-refresh">
            <RotateCcw className="w-4 h-4 text-gray-500" />
          </Button>
        </div>

        {/* Address Bar */}
        <form onSubmit={handleAddressSubmit} className="flex-1">
          <div className="flex items-center bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-opacity-20">
            <Search className="w-4 h-4 text-gray-500 dark:text-gray-400 mr-3" />
            <Input
              type="text"
              className="flex-1 border-0 outline-none text-sm bg-transparent focus-visible:ring-0 text-gray-900 dark:text-gray-100"
              placeholder={t('browser.search_placeholder')}
              value={addressValue}
              onChange={(e) => setAddressValue(e.target.value)}
              data-testid="input-address"
            />
            <Button variant="ghost" size="sm" className="p-0 ml-3" data-testid="button-voice-search">
              <Mic className="w-4 h-4 text-gray-500" />
            </Button>
          </div>
        </form>

        {/* User Profile & Settings */}
        <div className="flex items-center space-x-2">
          {/* Language Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center space-x-1 px-3 py-1" data-testid="button-language">
                <span className="text-sm font-medium">{language.toUpperCase()}</span>
                <ChevronDown className="w-3 h-3 text-gray-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32">
              <DropdownMenuItem onClick={() => setLanguage('en')} data-testid="option-language-en">
                <span className="font-medium">English</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('ru')} data-testid="option-language-ru">
                <span className="font-medium">Русский</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="sm" className="p-2 rounded-full" data-testid="button-profile">
            <User className="w-5 h-5 text-gray-500" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2 rounded-full" data-testid="button-menu">
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </Button>
        </div>
      </div>
    </div>
  );
}
