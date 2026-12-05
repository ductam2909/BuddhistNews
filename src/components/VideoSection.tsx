import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Play,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type { BuddhistVideo, VideosApiResponse } from '../types/news';
import { formatRelativeVi } from '../utils/formatters';
import { ApiUnavailableError, fetchApiJson } from '../utils/api';
import { fetchVideosClientFallback } from '../utils/clientFeeds';

interface VideoSectionProps {
  savedVideos: BuddhistVideo[];
  seenVideoIds: Set<string>;
  onToggleSaveVideo: (video: BuddhistVideo) => void;
  onSelectVideo: (video: BuddhistVideo, queue: BuddhistVideo[]) => void;
  onClearSeenVideos: () => void;
  refreshSignal: number;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

const SUGGESTED_TOPICS = [
  { label: 'Tổng hợp mới nhất', query: '' },
  { label: 'Pháp thoại Thích Pháp Hòa', query: 'Thích Pháp Hòa pháp thoại mới' },
  { label: 'Thiền sư Thích Nhất Hạnh', query: 'Thích Nhất Hạnh pháp thoại Làng Mai' },
  { label: 'Tụng kinh Chú Đại Bi', query: 'tụng kinh chú đại bi tiếng việt' },
  { label: 'Thiền định tĩnh tâm', query: 'nhạc thiền tịnh tâm phật giáo' },
  { label: 'Thời sự Phật giáo', query: 'Giác Ngộ TV tin tức phật giáo' },
];

function VideoThumbnail({
  src,
  alt,
  durationText,
  priority = false,
}: {
  src: string;
  alt: string;
  durationText?: string;
  priority?: boolean;
}) {
  const [imgSrc, setImgSrc] = useState(src);
  const [fallbackUsed, setFallbackUsed] = useState(false);

  useEffect(() => {
    setImgSrc(src);
    setFallbackUsed(false);
  }, [src]);

  return (
    <div className="relative aspect-video w-full overflow-hidden border border-[#E5DEC9] bg-[#EBE6DF]">
      <img
        src={imgSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => {
          if (!fallbackUsed) {
            setFallbackUsed(true);
            setImgSrc('/src/assets/images/lotus_temple_dawn_1796379409577.jpg');
          }
        }}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-75 transition-opacity group-hover:opacity-90" />
      <span className="absolute bottom-3 left-3 inline-flex h-9 w-9 items-center justify-center bg-[#1C1917]/90 text-[#FBF9F5] transition-colors group-hover:bg-[#9A3412]">
        <Play className="h-4 w-4 fill-current ml-0.5" />
      </span>
      {durationText && (
        <span className="absolute bottom-3 right-3 bg-stone-950/85 px-2 py-0.5 font-[var(--font-mono)] text-[11px] font-medium text-[#FBF9F5] tabular-nums">
          {durationText}
        </span>
      )}
    </div>
  );
}

export function VideoSection({
  savedVideos,
  seenVideoIds,
  onToggleSaveVideo,
  onSelectVideo,
  onClearSeenVideos,
  refreshSignal,
}: VideoSectionProps) {
  const [videos, setVideos] = useState<BuddhistVideo[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState<string>('');
  const [activeQuery, setActiveQuery] = useState<string>('');
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(15);

  const fetchVideos = useCallback(
    async (opts: { q?: string; refresh?: boolean }) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (opts.q) params.set('q', opts.q);
        params.set('lang', 'vi');
        if (opts.refresh) params.set('refresh', 'true');

        let data: VideosApiResponse;
        try {
          data = await fetchApiJson<VideosApiResponse>(
            `/api/videos?${params.toString()}`,
            'Không thể tải danh sách video Phật giáo lúc này.'
          );
        } catch (apiErr) {
          if (apiErr instanceof ApiUnavailableError) {
            data = await fetchVideosClientFallback(opts.q || '', Boolean(opts.refresh));
          } else {
            throw apiErr;
          }
        }
        setVideos(data.videos || []);
        setFetchedAt(data.fetchedAt || new Date().toISOString());
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách video Phật giáo lúc này.'
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchVideos({
      q: activeQuery,
      refresh: refreshSignal > 0,
    });
  }, [fetchVideos, activeQuery, refreshSignal]);

  // Automatic hourly refresh
  useEffect(() => {
    const timer = setInterval(() => {
      fetchVideos({
        q: activeQuery,
        refresh: true,
      });
    }, ONE_HOUR_MS);
    return () => clearInterval(timer);
  }, [fetchVideos, activeQuery]);

  const savedSet = useMemo(
    () => new Set(savedVideos.map((v) => v.videoId)),
    [savedVideos]
  );

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setShowSavedOnly(false);
    setVisibleCount(15);
    setActiveQuery(searchInput.trim());
  };

  const handleSelectSuggested = (query: string) => {
    setShowSavedOnly(false);
    setVisibleCount(15);
    setSearchInput(query);
    setActiveQuery(query);
  };

  const unseenVideos = useMemo(
    () => videos.filter((v) => !seenVideoIds.has(v.videoId)),
    [videos, seenVideoIds]
  );
  const hiddenWatchedCount = videos.length - unseenVideos.length;

  const displayedVideos = showSavedOnly ? savedVideos : unseenVideos;
  const leadVideo = !loading && !error && displayedVideos.length > 0 ? displayedVideos[0] : null;
  const gridVideos = leadVideo ? displayedVideos.slice(1, 1 + visibleCount) : [];
  const hasMoreVideos = leadVideo ? displayedVideos.length > 1 + visibleCount : false;

  return (
    <div className="space-y-8">
      {/* Masthead & Video Search Bar */}
      <section className="border-b border-[#DFD7C8] pb-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A3412]">
              Pháp Thoại & Thư Viện Video
            </p>
            <h1 className="mt-2 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Thư viện Video Phật giáo
            </h1>
            <p className="mt-2 font-[var(--font-serif)] text-base leading-relaxed text-stone-600">
              Tổng hợp video pháp thoại, kinh tụng và thiền định Phật giáo mới nhất, tự động làm mới mỗi giờ.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 lg:w-[420px] shrink-0">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <label htmlFor="video-search-input" className="sr-only">
                Tìm kiếm video Phật giáo
              </label>
              <input
                id="video-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm kiếm video (vd: kinh tụng, thiền định)..."
                className="h-11 w-full border border-[#D8CEBE] bg-white pl-10 pr-8 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#9A3412] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setActiveQuery('');
                  }}
                  aria-label="Xóa tìm kiếm video"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex h-11 items-center bg-[#1C1917] px-4 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412] whitespace-nowrap shrink-0"
            >
              Tìm kiếm
            </button>
          </form>
        </div>

        {/* Suggested Topics & Saved Videos Filter */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
          {SUGGESTED_TOPICS.map((topic) => {
            const isActive =
              !showSavedOnly && activeQuery.toLowerCase() === topic.query.toLowerCase();
            return (
              <button
                key={topic.label}
                type="button"
                onClick={() => handleSelectSuggested(topic.query)}
                className={`min-h-[38px] border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                    : 'border-[#DFD7C8] bg-[#F4EFE6] text-stone-700 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {topic.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowSavedOnly((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showSavedOnly
                ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                : 'border-[#DFD7C8] bg-[#FBF9F5] text-stone-700 hover:border-stone-400'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="tabular-nums">Video đã lưu ({savedVideos.length})</span>
          </button>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="py-8 space-y-8" aria-busy="true" aria-label="Đang tải video">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 aspect-video bg-[#EBE6DF] animate-pulse" />
            <div className="lg:col-span-5 space-y-4">
              <div className="h-4 w-36 bg-[#EBE6DF] animate-pulse" />
              <div className="h-8 w-full bg-[#EBE6DF] animate-pulse" />
              <div className="h-20 w-full bg-[#EBE6DF] animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="border border-[#DFD7C8] bg-[#F4EFE6] p-8 text-center">
          <h2 className="font-[var(--font-display)] text-2xl font-semibold text-stone-900">
            Không thể tải danh sách video
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">{error}</p>
          <button
            type="button"
            onClick={() =>
              fetchVideos({
                q: activeQuery,
                refresh: true,
              })
            }
            className="mt-5 inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#9A3412]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Thử tải lại</span>
          </button>
        </div>
      )}

      {/* Featured Video Hero */}
      {!loading && !error && leadVideo && (
        <section className="border-b border-[#DFD7C8] pb-8" aria-label="Video tiêu điểm">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            <button
              type="button"
              onClick={() => onSelectVideo(leadVideo, displayedVideos)}
              className="group block text-left lg:col-span-7 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
            >
              <VideoThumbnail
                src={leadVideo.thumbnailUrl}
                alt={leadVideo.title}
                durationText={leadVideo.durationText}
                priority
              />
            </button>

            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <span className="font-semibold text-[#9A3412]">{leadVideo.channelName}</span>
                  {(leadVideo.publishedLabel || formatRelativeVi(leadVideo.publishedAt)) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{leadVideo.publishedLabel || formatRelativeVi(leadVideo.publishedAt)}</span>
                    </>
                  )}
                  {leadVideo.viewCount && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{leadVideo.viewCount}</span>
                    </>
                  )}
                </div>

                <h2 className="mt-3 font-[var(--font-display)] text-2xl font-semibold leading-snug text-stone-900 sm:text-3xl">
                  <button
                    type="button"
                    onClick={() => onSelectVideo(leadVideo, displayedVideos)}
                    className="text-left transition-colors hover:text-[#9A3412]"
                  >
                    {leadVideo.title}
                  </button>
                </h2>

                {leadVideo.description && (
                  <p className="mt-3 line-clamp-4 font-[var(--font-serif)] text-sm leading-relaxed text-stone-700">
                    {leadVideo.description}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E5DEC9] pt-4">
                <button
                  type="button"
                  onClick={() => onSelectVideo(leadVideo, displayedVideos)}
                  className="inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-5 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412] whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Phát video ngay</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSaveVideo(leadVideo)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#D8CEBE] bg-[#F4EFE6] px-4 py-2 text-xs font-medium text-stone-800 transition-colors hover:bg-[#EAE3D5] whitespace-nowrap shrink-0"
                >
                  {savedSet.has(leadVideo.videoId) ? (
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
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Full-Width 3-Column Video Gallery */}
      {!loading && !error && (
        <section aria-label="Danh sách video">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFD7C8] pb-3">
            <h2 className="font-[var(--font-display)] text-2xl font-semibold text-stone-900">
              {showSavedOnly
                ? 'Video đã lưu'
                : activeQuery
                  ? `Kết quả tìm kiếm: "${activeQuery}"`
                  : 'Video Phật giáo mới cập nhật'}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 tabular-nums">
              {fetchedAt && <span>Làm mới mỗi giờ · Cập nhật {formatRelativeVi(fetchedAt)}</span>}
              <span aria-hidden="true">·</span>
              <span>{displayedVideos.length} video</span>
              {!showSavedOnly && hiddenWatchedCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onClearSeenVideos}
                    className="text-stone-600 underline decoration-[#D8CEBE] underline-offset-4 hover:text-[#9A3412]"
                  >
                    Hiện lại {hiddenWatchedCount} video đã xem
                  </button>
                </>
              )}
            </div>
          </div>

          {displayedVideos.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-[var(--font-display)] text-xl text-stone-800">
                {showSavedOnly
                  ? 'Chưa có video nào được lưu.'
                  : hiddenWatchedCount > 0
                    ? 'Bạn đã xem hết các video mới trong mục này.'
                    : 'Không tìm thấy video phù hợp.'}
              </p>
              <p className="mt-2 text-sm text-stone-500">
                {showSavedOnly
                  ? 'Nhấn "Lưu video" để thêm pháp thoại hoặc bài kinh vào danh sách xem lại.'
                  : hiddenWatchedCount > 0
                    ? 'Các video đã xem được tự động ẩn để nhường chỗ cho video mới.'
                    : 'Thử từ khóa khác hoặc quay lại danh sách tổng hợp.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {!showSavedOnly && hiddenWatchedCount > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => fetchVideos({ q: activeQuery, refresh: true })}
                      className="inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#9A3412]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Tìm video mới</span>
                    </button>
                    <button
                      type="button"
                      onClick={onClearSeenVideos}
                      className="inline-flex min-h-[40px] items-center border border-[#1C1917] px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                    >
                      Hiện lại {hiddenWatchedCount} video đã xem
                    </button>
                  </>
                )}
                {(activeQuery || showSavedOnly) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setActiveQuery('');
                      setShowSavedOnly(false);
                    }}
                    className="inline-flex min-h-[40px] items-center border border-[#1C1917] px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                  >
                    Xem tất cả video
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {gridVideos.map((video) => {
                  const isSaved = savedSet.has(video.videoId);
                  const timeLabel = video.publishedLabel || formatRelativeVi(video.publishedAt);
                  return (
                    <article key={video.id} className="group flex flex-col">
                      <button
                        type="button"
                        onClick={() => onSelectVideo(video, displayedVideos)}
                        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
                      >
                        <VideoThumbnail
                          src={video.thumbnailUrl}
                          alt={video.title}
                          durationText={video.durationText}
                        />
                      </button>

                      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-500">
                        <span className="font-semibold text-[#9A3412]">{video.channelName}</span>
                        {timeLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{timeLabel}</span>
                          </>
                        )}
                        {video.viewCount && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{video.viewCount}</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-1.5 font-[var(--font-display)] text-lg font-semibold leading-snug text-stone-900">
                        <button
                          type="button"
                          onClick={() => onSelectVideo(video, displayedVideos)}
                          className="text-left transition-colors hover:text-[#9A3412]"
                        >
                          {video.title}
                        </button>
                      </h3>

                      <div className="mt-2.5 flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => onSelectVideo(video, displayedVideos)}
                          className="font-semibold text-stone-800 underline decoration-[#D8CEBE] underline-offset-4 hover:text-[#9A3412] hover:decoration-[#9A3412]"
                        >
                          Xem video
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSaveVideo(video)}
                          className="inline-flex items-center gap-1 text-stone-500 hover:text-[#9A3412]"
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="h-3.5 w-3.5 text-[#9A3412]" />
                              <span className="text-[#9A3412]">Đã lưu</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3.5 w-3.5" />
                              <span>Lưu</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {hasMoreVideos && (
                <div className="mt-10 border-t border-[#DFD7C8] pt-6 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 15)}
                    className="inline-flex min-h-[42px] items-center border border-[#1C1917] bg-transparent px-6 py-2 text-xs font-semibold text-stone-900 transition-colors hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                  >
                    Xem thêm video
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
