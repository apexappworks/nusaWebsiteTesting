'use client';

import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useToast } from './Toast';
import { copyToClipboard } from '@/lib/copy';

interface ShareButtonProps {
  title: string;
  text?: string;
  url?: string;
}

export default function ShareButton({ title, text, url }: ShareButtonProps) {
  const t = useTranslations('share');
  const { notify } = useToast();

  const handleShare = async () => {
    const shareUrl = url || window.location.href;
    const shareData = {
      title,
      text: text || title,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Share failed:', err);
        }
      }
    } else {
      const success = await copyToClipboard(shareUrl);
      if (success) {
        notify({
          title: t('linkCopied'),
          description: t('linkCopiedDesc'),
          intent: 'success',
        });
      } else {
        notify({
          title: t('copyFailed'),
          description: t('copyFailedDesc'),
          intent: 'error',
        });
      }
    }
  };

  return (
    <button
      onClick={handleShare}
      className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
      aria-label={t('shareButton')}
    >
      <Share2 size={18} />
      <span className="text-sm font-medium">{t('shareButton')}</span>
    </button>
  );
}
