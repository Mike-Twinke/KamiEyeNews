import React from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Eye, LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import Browser from './Browser';

export default function Home() {
  const { user } = useAuth();
  const { language } = useLanguage();

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  const getDisplayName = () => {
    if (user && 'firstName' in user && 'lastName' in user && user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user && 'firstName' in user && user.firstName) {
      return user.firstName;
    }
    if (user && 'email' in user && user.email) {
      return user.email.split('@')[0];
    }
    return language === 'ru' ? 'Пользователь' : 'User';
  };

  const getInitials = () => {
    if (user && 'firstName' in user && 'lastName' in user && user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user && 'firstName' in user && user.firstName) {
      return user.firstName.slice(0, 2).toUpperCase();
    }
    if (user && 'email' in user && user.email) {
      return user.email.slice(0, 2).toUpperCase();
    }
    return 'KE';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Compact Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Eye className="h-7 w-7 text-blue-600" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">KAMI-EYE</h1>
              </div>
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-3">
              {/* Welcome Message */}
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {getDisplayName()}
                </p>
              </div>

              {/* User Avatar */}
              <Avatar className="h-8 w-8">
                <AvatarImage src={(user && 'profileImageUrl' in user) ? user.profileImageUrl || undefined : undefined} alt={getDisplayName()} />
                <AvatarFallback className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 text-xs">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>

              {/* User Actions */}
              <div className="flex items-center gap-1">
                <ThemeToggle />
                <LanguageSwitcher />
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2 h-8 w-8"
                  data-testid="button-user-settings"
                >
                  <Settings className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="p-2 h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Browser Component */}
        <Browser />
      </main>
    </div>
  );
}