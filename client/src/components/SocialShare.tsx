import React, { useState } from 'react';
import { Share2, Copy, ExternalLink, Check } from 'lucide-react';
import { FaTwitter, FaTelegram, FaFacebook, FaLinkedin, FaWhatsapp, FaVk } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

interface SocialShareProps {
  title: string;
  url: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'text' | 'full';
}

export function SocialShare({ 
  title, 
  url, 
  description = '', 
  size = 'sm',
  variant = 'icon' 
}: SocialShareProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { language, t } = useLanguage();

  const encodedTitle = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);
  const encodedDescription = encodeURIComponent(description);
  const fullText = description ? `${title} - ${description}` : title;
  const encodedFullText = encodeURIComponent(fullText);

  const socialPlatforms = [
    {
      name: 'Twitter',
      icon: FaTwitter,
      color: 'text-blue-400',
      url: `https://twitter.com/intent/tweet?text=${encodedFullText}&url=${encodedUrl}`,
      label: language === 'ru' ? 'Поделиться в Twitter' : 'Share on Twitter'
    },
    {
      name: 'Facebook',
      icon: FaFacebook,
      color: 'text-blue-600',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedTitle}`,
      label: language === 'ru' ? 'Поделиться в Facebook' : 'Share on Facebook'
    },
    {
      name: 'LinkedIn',
      icon: FaLinkedin,
      color: 'text-blue-700',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodedTitle}&summary=${encodedDescription}`,
      label: language === 'ru' ? 'Поделиться в LinkedIn' : 'Share on LinkedIn'
    },
    {
      name: 'Telegram',
      icon: FaTelegram,
      color: 'text-blue-500',
      url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedFullText}`,
      label: language === 'ru' ? 'Поделиться в Telegram' : 'Share on Telegram'
    },
    {
      name: 'WhatsApp',
      icon: FaWhatsapp,
      color: 'text-green-500',
      url: `https://wa.me/?text=${encodedFullText}%20${encodedUrl}`,
      label: language === 'ru' ? 'Поделиться в WhatsApp' : 'Share on WhatsApp'
    }
  ];

  // Add VK for Russian users
  if (language === 'ru') {
    socialPlatforms.push({
      name: 'VKontakte',
      icon: FaVk,
      color: 'text-blue-800',
      url: `https://vk.com/share.php?url=${encodedUrl}&title=${encodedTitle}&description=${encodedDescription}`,
      label: 'Поделиться ВКонтакте'
    });
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: language === 'ru' ? 'Ссылка скопирована' : 'Link copied',
        description: language === 'ru' ? 'Ссылка скопирована в буфер обмена' : 'Link copied to clipboard',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: language === 'ru' ? 'Ошибка' : 'Error',
        description: language === 'ru' ? 'Не удалось скопировать ссылку' : 'Failed to copy link',
        variant: 'destructive',
      });
    }
  };

  const handleSocialShare = (platform: typeof socialPlatforms[0]) => {
    window.open(platform.url, '_blank', 'width=600,height=400');
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : 'w-6 h-6';
  const buttonSize = size === 'sm' ? 'sm' : size === 'md' ? 'default' : 'lg';

  if (variant === 'full') {
    return (
      <div className="flex flex-wrap gap-2">
        {socialPlatforms.map((platform) => {
          const IconComponent = platform.icon;
          return (
            <Button
              key={platform.name}
              variant="outline"
              size={buttonSize}
              onClick={() => handleSocialShare(platform)}
              className="flex items-center gap-2"
              data-testid={`button-share-${platform.name.toLowerCase()}`}
            >
              <IconComponent className={`${iconSize} ${platform.color}`} />
              <span className="hidden sm:inline">{platform.name}</span>
            </Button>
          );
        })}
        <Button
          variant="outline"
          size={buttonSize}
          onClick={handleCopyLink}
          className="flex items-center gap-2"
          data-testid="button-copy-link"
        >
          {copied ? (
            <Check className={`${iconSize} text-green-500`} />
          ) : (
            <Copy className={iconSize} />
          )}
          <span className="hidden sm:inline">
            {language === 'ru' ? 'Копировать' : 'Copy'}
          </span>
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size={buttonSize}
          className="p-2"
          data-testid="button-share-dropdown"
        >
          <Share2 className={iconSize} />
          {variant === 'text' && (
            <span className="ml-2">
              {language === 'ru' ? 'Поделиться' : 'Share'}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {socialPlatforms.map((platform) => {
          const IconComponent = platform.icon;
          return (
            <DropdownMenuItem
              key={platform.name}
              onClick={() => handleSocialShare(platform)}
              className="flex items-center gap-3 cursor-pointer"
              data-testid={`menu-share-${platform.name.toLowerCase()}`}
            >
              <IconComponent className={`w-4 h-4 ${platform.color}`} />
              <span>{platform.label}</span>
              <ExternalLink className="w-3 h-3 ml-auto opacity-50" />
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleCopyLink}
          className="flex items-center gap-3 cursor-pointer"
          data-testid="menu-copy-link"
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-500" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
          <span>
            {copied 
              ? (language === 'ru' ? 'Скопировано!' : 'Copied!')
              : (language === 'ru' ? 'Копировать ссылку' : 'Copy link')
            }
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}