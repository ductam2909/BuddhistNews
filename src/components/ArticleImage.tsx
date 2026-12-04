import { useEffect, useState } from 'react';
import type { NewsCategory } from '../types/news';

const FALLBACK_IMAGES: Record<Exclude<NewsCategory, 'all'>, string> = {
  'thoi-su': '/src/assets/images/lotus_temple_dawn_1796379409577.jpg',
  'phat-hoc': '/src/assets/images/ancient_sutra_manuscript_1796379409227.jpg',
  'van-hoa': '/src/assets/images/bronze_temple_bell_1796379410787.jpg',
  'tu-thien': '/src/assets/images/zen_moss_garden_1796379411095.jpg',
};

interface ArticleImageProps {
  src: string | null;
  category: Exclude<NewsCategory, 'all'>;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function ArticleImage({
  src,
  category,
  alt,
  className = '',
  priority = false,
}: ArticleImageProps) {
  const fallbackSrc = FALLBACK_IMAGES[category] || FALLBACK_IMAGES['thoi-su'];
  const [currentSrc, setCurrentSrc] = useState<string>(src || fallbackSrc);
  const [usedFallback, setUsedFallback] = useState<boolean>(!src);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setUsedFallback(!src);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (!usedFallback) {
      setUsedFallback(true);
      setCurrentSrc(fallbackSrc);
    }
  };

  return (
    <div className={`relative overflow-hidden bg-[#EBE6DF] ${className}`}>
      <img
        src={currentSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={handleError}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
      />
    </div>
  );
}
