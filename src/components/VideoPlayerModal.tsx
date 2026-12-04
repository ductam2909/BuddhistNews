import { useEffect } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Play, X } from 'lucide-react';
import type { BuddhistVideo } from '../types/news';
import { formatRelativeVi } from '../utils/formatters';

interface VideoPlayerModalProps {
  video: BuddhistVideo | null;
  queue: BuddhistVideo[];
  seenVideoIds?: Set<string>;
  isSaved: boolean;
  onSelectVideo: (video: BuddhistVideo) => void;
  onToggleSave: (video: BuddhistVideo) => void;
  onClose: () => void;
}

export function VideoPlayerModal({
  video,
  queue,
  seenVideoIds,
  isSaved,
  onSelectVideo,
  onToggleSave,
  onClose,
}: VideoPlayerModalProps) {
  useEffect(() => {
    if (!video) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [video, onClose]);

  if (!video) return null;

  const upNext = queue
    .filter((item) => item.videoId !== video.videoId && !seenVideoIds?.has(item.videoId))
    .slice(0, 4);
  const timeText = video.publishedLabel || formatRelativeVi(video.publishedAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-950/70 px-4 py-6 sm:py-10 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div
        className="relative w-full max-w-4xl bg-[#FBF9F5] border border-[#DFD7C8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E5DEC9] bg-[#FBF9F5] px-5 py-3.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-2 text-xs text-stone-600">
            <span className="font-semibold text-[#9A3412] whitespace-nowrap">{video.channelName}</span>
            {timeText && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{timeText}</span>
              </>
            )}
            {video.viewCount && (
              <>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap tabular-nums">{video.viewCount}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(video)}
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#DFD7C8] bg-[#F4EFE6] px-3 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:bg-[#EAE3D5] whitespace-nowrap shrink-0"
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-[#9A3412]" />
                  <span>Đã lưu</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>Lưu video</span>
                </>
              )}
            </button>

            <a
              href={video.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 bg-[#1C1917] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#9A3412] whitespace-nowrap shrink-0"
            >
              <span>Xem bản gốc</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng trình phát video"
              className="inline-flex h-10 w-10 items-center justify-center text-stone-600 transition-colors hover:bg-[#F4EFE6] hover:text-stone-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="bg-stone-950">
          <div className="aspect-video w-full">
            <iframe
              key={video.videoId}
              src={`https://www.youtube.com/embed/${encodeURIComponent(video.videoId)}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>

        <div className="px-6 py-6 sm:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span className="font-semibold text-[#9A3412]">{video.channelName}</span>
            {timeText && (
              <>
                <span aria-hidden="true">·</span>
                <span>{timeText}</span>
              </>
            )}
            {video.durationText && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Thời lượng {video.durationText}</span>
              </>
            )}
          </div>

          <h2
            id="video-modal-title"
            className="mt-2 font-[var(--font-display)] text-2xl font-semibold leading-snug text-stone-900"
          >
            {video.title}
          </h2>

          {video.description && (
            <p className="mt-3 max-w-3xl font-[var(--font-serif)] text-sm leading-relaxed text-stone-700">
              {video.description}
            </p>
          )}

          {upNext.length > 0 && (
            <div className="mt-8 border-t border-[#DFD7C8] pt-6">
              <h3 className="font-[var(--font-display)] text-lg font-semibold text-stone-900">
                Video tiếp theo
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {upNext.map((next) => (
                  <button
                    key={next.videoId}
                    type="button"
                    onClick={() => onSelectVideo(next)}
                    className="group text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
                  >
                    <div className="relative aspect-video w-full overflow-hidden border border-[#E5DEC9] bg-[#EBE6DF]">
                      <img
                        src={next.thumbnailUrl}
                        alt={next.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center bg-stone-950/80 text-[#FBF9F5]">
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] font-medium text-[#9A3412]">{next.channelName}</p>
                    <p className="mt-0.5 line-clamp-2 font-[var(--font-display)] text-sm font-semibold leading-snug text-stone-900 group-hover:text-[#9A3412]">
                      {next.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
