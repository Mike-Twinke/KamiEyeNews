import React, { useState } from 'react';
import { Newspaper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrowserHeader } from '@/components/BrowserHeader';
import { ChatArea } from '@/components/ChatArea';
import { NewsPanel } from '@/components/NewsPanel';
import { useIsMobile } from '@/hooks/use-mobile';

export default function Browser() {
  const [showMobileNewsPanel, setShowMobileNewsPanel] = useState(false);
  const isMobile = useIsMobile();

  const handleNavigate = (url: string) => {
    console.log('Navigate to:', url);
  };

  const handleSearch = (query: string) => {
    console.log('Search:', query);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-white dark:bg-gray-900" data-testid="page-browser">
      <BrowserHeader onNavigate={handleNavigate} onSearch={handleSearch} />
      
      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        <ChatArea />
        
        {/* Desktop News Panel */}
        <NewsPanel 
          isVisible={!isMobile} 
          onClose={() => setShowMobileNewsPanel(false)} 
        />
        
        {/* Mobile News Panel Overlay */}
        {isMobile && showMobileNewsPanel && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 lg:hidden">
            <div className="absolute right-0 top-0 h-full w-80 max-w-full">
              <NewsPanel 
                isVisible={true} 
                onClose={() => setShowMobileNewsPanel(false)} 
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile News Panel Toggle Button */}
      {isMobile && (
        <Button
          className="fixed bottom-4 right-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 shadow-lg z-40"
          onClick={() => setShowMobileNewsPanel(true)}
          data-testid="button-mobile-news-toggle"
        >
          <Newspaper className="w-5 h-5" />
        </Button>
      )}
    </div>
  );
}
