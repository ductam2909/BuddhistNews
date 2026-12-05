import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Play,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BuddhistVideo,
  NewsApiResponse,
  NewsArticle,
  NewsCategory,
  VideosApiResponse,
} from './types/news';
import { ArticleImage } from './components/ArticleImage';
import { ArticleReaderModal } from './components/ArticleReaderModal';
import { HandbookSection } from './components/HandbookSection';
import { LunarCalendarSection } from './components/LunarCalendarSection';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { VideoSection } from './components/VideoSection';
import { formatRelativeVi, getBuddhistEraYear } from './utils/formatters';
import { getLunarDayInfo } from './utils/vietnameseLunar';
import { ApiUnavailableError, fetchApiJson } from './utils/api';
import { fetchNewsClientFallback, fetchVideosClientFallback } from './utils/clientFeeds';

const SAVED_STORAGE_KEY = 'lienhoa_saved_articles_v1';
const SAVED_VIDEOS_KEY = 'lienhoa_saved_videos_v1';
const SEEN_ARTICLES_KEY = 'lienhoa_seen_articles_v1';
const SEEN_VIDEOS_KEY = 'lienhoa_seen_videos_v1';
const MAX_SEEN_HISTORY = 600;

const CATEGORY_TABS: Array<{ id: NewsCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'thoi-su', label: 'Thời sự' },
  { id: 'phat-hoc', label: 'Phật học' },
  { id: 'van-hoa', label: 'Văn hóa' },
  { id: 'tu-thien', label: 'Từ thiện' },
];

type ViewMode = 'news' | 'handbook' | 'lunar' | 'videos';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('news');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [previewVideos, setPreviewVideos] = useState<BuddhistVideo[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [videoRefreshSignal, setVideoRefreshSignal] = useState<number>(0);
  const [handbookRefreshSignal, setHandbookRefreshSignal] = useState<number>(0);

  const [activeCategory, setActiveCategory] = useState<NewsCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(14);

  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [activeVideo, setActiveVideo] = useState<BuddhistVideo | null>(null);
  const [videoQueue, setVideoQueue] = useState<BuddhistVideo[]>([]);

  const [savedArticles, setSavedArticles] = useState<NewsArticle[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as NewsArticle[]) : [];
    } catch {
      return [];
    }
  });

  const [savedVideos, setSavedVideos] = useState<BuddhistVideo[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_VIDEOS_KEY);
      return raw ? (JSON.parse(raw) as BuddhistVideo[]) : [];
    } catch {
      return [];
    }
  });

  const [seenArticleLinks, setSeenArticleLinks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEEN_ARTICLES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [seenVideoIds, setSeenVideoIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEEN_VIDEOS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedArticles));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedArticles]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_VIDEOS_KEY, JSON.stringify(savedVideos));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedVideos]);

  useEffect(() => {
    try {
      localStorage.setItem(SEEN_ARTICLES_KEY, JSON.stringify(seenArticleLinks));
    } catch {
      // Ignore storage quota issues
    }
  }, [seenArticleLinks]);

  useEffect(() => {
    try {
      localStorage.setItem(SEEN_VIDEOS_KEY, JSON.stringify(seenVideoIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [seenVideoIds]);

  const loadNews = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      let data: NewsApiResponse;
      try {
        data = await fetchApiJson<NewsApiResponse>(
          `/api/news${forceRefresh ? '?refresh=true' : ''}`,
          'Không thể tải tin tức Phật giáo trực tuyến lúc này.'
        );
      } catch (apiErr) {
        if (apiErr instanceof ApiUnavailableError) {
          data = await fetchNewsClientFallback(forceRefresh);
        } else {
          throw apiErr;
        }
      }
      setArticles(data.articles || []);
      setFetchedAt(data.fetchedAt || new Date().toISOString());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải tin tức Phật giáo trực tuyến lúc này.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNews(false);
    const loadPreviewVideos = (force = false) => {
      fetchApiJson<VideosApiResponse>(`/api/videos${force ? '?refresh=true' : ''}`)
        .catch((err) => {
          if (err instanceof ApiUnavailableError) {
            return fetchVideosClientFallback('', force);
          }
          throw err;
        })
        .then((data) => {
          if (data?.videos) setPreviewVideos(data.videos);
        })
        .catch(() => {
          // Non-blocking preview fetch
        });
    };

    loadPreviewVideos(false);
    const hourlyTimer = setInterval(() => {
      loadPreviewVideos(true);
    }, 60 * 60 * 1000);

    return () => clearInterval(hourlyTimer);
  }, [loadNews]);

  const savedIdSet = useMemo(
    () => new Set(savedArticles.map((item) => item.link)),
    [savedArticles]
  );

  const savedVideoIdSet = useMemo(
    () => new Set(savedVideos.map((item) => item.videoId)),
    [savedVideos]
  );

  const seenArticleIdSet = useMemo(
    () => new Set(seenArticleLinks),
    [seenArticleLinks]
  );

  const seenVideoIdSet = useMemo(
    () => new Set(seenVideoIds),
    [seenVideoIds]
  );

  const markArticleSeen = useCallback((link: string) => {
    if (!link) return;
    setSeenArticleLinks((prev) => {
      if (prev.includes(link)) return prev;
      return [link, ...prev].slice(0, MAX_SEEN_HISTORY);
    });
  }, []);

  const markVideoSeen = useCallback((videoId: string) => {
    if (!videoId) return;
    setSeenVideoIds((prev) => {
      if (prev.includes(videoId)) return prev;
      return [videoId, ...prev].slice(0, MAX_SEEN_HISTORY);
    });
  }, []);

  const handleOpenArticle = useCallback(
    (article: NewsArticle, shouldMarkSeen = true) => {
      setSelectedArticle(article);
      if (shouldMarkSeen) {
        markArticleSeen(article.link);
      }
    },
    [markArticleSeen]
  );

  const handleOpenVideo = useCallback(
    (video: BuddhistVideo, queue: BuddhistVideo[], shouldMarkSeen = true) => {
      setActiveVideo(video);
      setVideoQueue(queue);
      if (shouldMarkSeen) {
        markVideoSeen(video.videoId);
      }
    },
    [markVideoSeen]
  );

  const handleClearSeenArticles = useCallback((linksToRestore?: string[]) => {
    if (!Array.isArray(linksToRestore) || linksToRestore.length === 0) {
      setSeenArticleLinks([]);
      return;
    }
    const restoreSet = new Set(linksToRestore);
    setSeenArticleLinks((prev) => prev.filter((link) => !restoreSet.has(link)));
  }, []);

  const handleClearSeenVideos = useCallback(() => {
    setSeenVideoIds([]);
  }, []);

  const handleToggleSave = useCallback((article: NewsArticle) => {
    setSavedArticles((prev) => {
      const exists = prev.some((item) => item.link === article.link);
      if (exists) {
        return prev.filter((item) => item.link !== article.link);
      }
      return [article, ...prev];
    });
  }, []);

  const handleToggleSaveVideo = useCallback((video: BuddhistVideo) => {
    setSavedVideos((prev) => {
      const exists = prev.some((item) => item.videoId === video.videoId);
      if (exists) {
        return prev.filter((item) => item.videoId !== video.videoId);
      }
      return [video, ...prev];
    });
  }, []);

  const handleSelectCategory = (cat: NewsCategory) => {
    setViewMode('news');
    setActiveCategory(cat);
    setShowSavedOnly(false);
    setVisibleCount(14);
  };

  const matchingArticlesIgnoreSeen = useMemo(() => {
    const baseList = showSavedOnly ? savedArticles : articles;
    const query = searchQuery.trim().toLowerCase();

    return baseList.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (query) {
        const haystack = `${item.title} ${item.excerpt} ${item.sourceName} ${item.author}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [articles, savedArticles, showSavedOnly, activeCategory, searchQuery]);

  const filteredArticles = useMemo(() => {
    if (showSavedOnly) return matchingArticlesIgnoreSeen;
    return matchingArticlesIgnoreSeen.filter((item) => !seenArticleIdSet.has(item.link));
  }, [matchingArticlesIgnoreSeen, showSavedOnly, seenArticleIdSet]);

  const hiddenReadNewsLinks = useMemo(() => {
    if (showSavedOnly) return [];
    return matchingArticlesIgnoreSeen
      .filter((item) => seenArticleIdSet.has(item.link))
      .map((item) => item.link);
  }, [matchingArticlesIgnoreSeen, showSavedOnly, seenArticleIdSet]);

  const hiddenReadCount = hiddenReadNewsLinks.length;

  const unseenPreviewVideos = useMemo(
    () => previewVideos.filter((v) => !seenVideoIdSet.has(v.videoId)),
    [previewVideos, seenVideoIdSet]
  );

  const showEditorialLead =
    !loading &&
    !error &&
    !showSavedOnly &&
    activeCategory === 'all' &&
    !searchQuery.trim() &&
    filteredArticles.length >= 5;

  const leadArticle = showEditorialLead ? filteredArticles[0] : null;
  const secondaryArticles = showEditorialLead ? filteredArticles.slice(1, 4) : [];
  const streamArticles = showEditorialLead
    ? filteredArticles.slice(4, 4 + visibleCount)
    : filteredArticles.slice(0, visibleCount);
  const hasMoreArticles = showEditorialLead
    ? filteredArticles.length > 4 + visibleCount
    : filteredArticles.length > visibleCount;

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  const todayLunar = useMemo(() => {
    const now = new Date();
    return getLunarDayInfo(now.getDate(), now.getMonth() + 1, now.getFullYear());
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#FBF9F5] text-stone-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-[#DFD7C8] bg-[#FBF9F5]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setViewMode('news');
              setActiveCategory('all');
              setShowSavedOnly(false);
              setSearchQuery('');
            }}
            className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
          >
            Liên Hoa
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600" aria-label="Chuyên mục chính">
            {(
              [
                { id: 'all', label: 'Trang nhất' },
                { id: 'thoi-su', label: 'Thời sự' },
              ] as const
            ).map((tab) => {
              const isActive = viewMode === 'news' && activeCategory === tab.id && !showSavedOnly;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectCategory(tab.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412] ${
                    isActive
                      ? 'text-[#9A3412] underline decoration-[#9A3412] decoration-2 underline-offset-8'
                      : 'hover:text-stone-900 hover:underline hover:decoration-stone-400 hover:underline-offset-8'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setViewMode('handbook')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412] ${
                viewMode === 'handbook'
                  ? 'text-[#9A3412] underline decoration-[#9A3412] decoration-2 underline-offset-8'
                  : 'hover:text-stone-900 hover:underline hover:decoration-stone-400 hover:underline-offset-8'
              }`}
            >
              Cẩm nang
            </button>
            <button
              type="button"
              onClick={() => setViewMode('lunar')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412] ${
                viewMode === 'lunar'
                  ? 'text-[#9A3412] underline decoration-[#9A3412] decoration-2 underline-offset-8'
                  : 'hover:text-stone-900 hover:underline hover:decoration-stone-400 hover:underline-offset-8'
              }`}
            >
              Âm lịch
            </button>
            <button
              type="button"
              onClick={() => setViewMode('videos')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412] ${
                viewMode === 'videos'
                  ? 'text-[#9A3412] underline decoration-[#9A3412] decoration-2 underline-offset-8'
                  : 'hover:text-stone-900 hover:underline hover:decoration-stone-400 hover:underline-offset-8'
              }`}
            >
              Video
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'videos') {
                  setVideoRefreshSignal((n) => n + 1);
                } else if (viewMode === 'handbook') {
                  setHandbookRefreshSignal((n) => n + 1);
                } else {
                  loadNews(true);
                }
              }}
              disabled={refreshing}
              className="inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Đang cập nhật' : 'Làm mới tin'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Operational Utility Ribbon */}
      <div className="border-b border-[#E5DEC9] bg-[#F4EFE6]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 text-xs text-stone-700 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium capitalize text-stone-900">{todayFormatted}</span>
            <span aria-hidden="true" className="text-stone-400">·</span>
            <button
              type="button"
              onClick={() => setViewMode('lunar')}
              className="font-medium text-stone-800 hover:text-[#9A3412] underline decoration-[#D8CEBE] underline-offset-4 tabular-nums"
            >
              Âm lịch: {todayLunar.lunarDay}/{todayLunar.lunarMonth} {todayLunar.canChiYear}
            </button>
            <span aria-hidden="true" className="text-stone-400">·</span>
            <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#9A3412]">
              Phật lịch {getBuddhistEraYear()}
            </span>
            {fetchedAt && (
              <>
                <span aria-hidden="true" className="hidden lg:inline text-stone-400">·</span>
                <span className="hidden lg:inline text-stone-500 tabular-nums">
                  Cập nhật {formatRelativeVi(fetchedAt)}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === 'handbook' ? 'news' : 'handbook'))}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'handbook'
                  ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                  : 'border-[#D8CEBE] bg-[#FBF9F5] text-stone-700 hover:border-stone-400'
              }`}
            >
              <BookOpen className="h-3 w-3" />
              <span>Cẩm nang</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === 'lunar' ? 'news' : 'lunar'))}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'lunar'
                  ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                  : 'border-[#D8CEBE] bg-[#FBF9F5] text-stone-700 hover:border-stone-400'
              }`}
            >
              <CalendarDays className="h-3 w-3" />
              <span>Âm lịch &amp; Ngày tốt</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === 'videos' ? 'news' : 'videos'))}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'videos'
                  ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                  : 'border-[#D8CEBE] bg-[#FBF9F5] text-stone-700 hover:border-stone-400'
              }`}
            >
              <Play className="h-3 w-3" />
              <span>Video</span>
            </button>

            {viewMode === 'news' && (
              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showSavedOnly
                    ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                    : 'border-[#D8CEBE] bg-[#FBF9F5] text-stone-700 hover:border-stone-400'
                }`}
              >
                <Bookmark className="h-3 w-3" />
                <span className="tabular-nums">Đã lưu ({savedArticles.length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {viewMode === 'videos' ? (
          <VideoSection
            savedVideos={savedVideos}
            seenVideoIds={seenVideoIdSet}
            onToggleSaveVideo={handleToggleSaveVideo}
            onSelectVideo={(video, queue) => handleOpenVideo(video, queue, true)}
            onClearSeenVideos={handleClearSeenVideos}
            refreshSignal={videoRefreshSignal}
          />
        ) : viewMode === 'handbook' ? (
          <HandbookSection
            savedArticles={savedArticles}
            seenArticleLinks={seenArticleIdSet}
            onToggleSave={handleToggleSave}
            onSelectArticle={(article, shouldMarkSeen = true) =>
              handleOpenArticle(article, shouldMarkSeen)
            }
            onClearSeenArticles={(links) => handleClearSeenArticles(links)}
            onOpenLunarCalendar={() => setViewMode('lunar')}
            refreshSignal={handbookRefreshSignal}
          />
        ) : viewMode === 'lunar' ? (
          <LunarCalendarSection />
        ) : (
          <>
            {/* Editorial Masthead Intro & Search Toolbar */}
            <section className="border-b border-[#DFD7C8] pb-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A3412]">
                Thời Báo & Thư Viện Tin Tức Phật Giáo Việt Nam
              </p>
              <h1 className="mt-2 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
                Dòng chảy Phật sự tại Việt Nam
              </h1>
              <p className="mt-2 font-[var(--font-serif)] text-base leading-relaxed text-stone-600">
                Tổng hợp trực tiếp từ Giác Ngộ Online, Phật giáo Việt Nam và Thư Viện Phật Việt.
              </p>
            </div>

            <div className="w-full lg:w-80 shrink-0">
              <label htmlFor="news-search" className="sr-only">
                Tìm kiếm bài viết Phật giáo
              </label>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-stone-400" />
                <input
                  id="news-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(14);
                  }}
                  placeholder="Tìm kiếm tin tức, kinh sách, tự viện..."
                  className="h-11 w-full border border-[#D8CEBE] bg-white pl-10 pr-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#9A3412] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa từ khóa"
                    className="absolute right-2.5 p-1 text-stone-400 hover:text-stone-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Mobile & Full Category Filter Tabs */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id && !showSavedOnly;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectCategory(tab.id)}
                  className={`min-h-[38px] border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                      : 'border-[#DFD7C8] bg-[#F4EFE6] text-stone-700 hover:border-stone-400 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="py-12 space-y-10" aria-busy="true" aria-label="Đang tải tin tức">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 aspect-[16/10] bg-[#EBE6DF] animate-pulse" />
              <div className="lg:col-span-5 space-y-4 py-2">
                <div className="h-4 w-40 bg-[#EBE6DF] animate-pulse" />
                <div className="h-9 w-full bg-[#EBE6DF] animate-pulse" />
                <div className="h-9 w-4/5 bg-[#EBE6DF] animate-pulse" />
                <div className="h-24 w-full bg-[#EBE6DF] animate-pulse" />
              </div>
            </div>
            <div className="grid gap-8 border-t border-[#DFD7C8] pt-8 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[4/3] bg-[#EBE6DF] animate-pulse" />
                  <div className="h-4 w-32 bg-[#EBE6DF] animate-pulse" />
                  <div className="h-6 w-full bg-[#EBE6DF] animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="my-12 border border-[#DFD7C8] bg-[#F4EFE6] p-8 text-center">
            <h2 className="font-[var(--font-display)] text-2xl font-semibold text-stone-900">
              Không thể tải luồng tin tức
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">{error}</p>
            <button
              type="button"
              onClick={() => loadNews(true)}
              className="mt-5 inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#9A3412]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Thử kết nối lại</span>
            </button>
          </div>
        )}

        {/* Tier 1 & Tier 2: Lead Story + 3 Secondary Features */}
        {showEditorialLead && leadArticle && (
          <>
            <section key={leadArticle.id} className="border-b border-[#DFD7C8] py-8" aria-label="Tiêu điểm trang nhất">
              <div className="grid items-stretch gap-8 lg:grid-cols-12">
                <div
                  onClick={() => handleOpenArticle(leadArticle)}
                  className="group cursor-pointer lg:col-span-7"
                >
                  <ArticleImage
                    src={leadArticle.imageUrl}
                    category={leadArticle.category}
                    alt={leadArticle.title}
                    className="h-full min-h-[260px] w-full border border-[#E5DEC9] aspect-[16/10] lg:aspect-auto"
                    priority
                  />
                </div>

                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-[#9A3412]">{leadArticle.sourceShortName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadArticle.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeVi(leadArticle.publishedAt)}</span>
                    </div>

                    <h2 className="mt-3 font-[var(--font-display)] text-2xl font-semibold leading-[1.2] text-stone-900 sm:text-3xl">
                      <button
                        type="button"
                        onClick={() => handleOpenArticle(leadArticle)}
                        className="text-left transition-colors hover:text-[#9A3412] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
                      >
                        {leadArticle.title}
                      </button>
                    </h2>

                    <p className="mt-4 font-[var(--font-serif)] text-base leading-relaxed text-stone-700">
                      {leadArticle.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-[#E5DEC9]">
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(leadArticle)}
                      className="inline-flex min-h-[40px] items-center bg-[#1C1917] px-5 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412] whitespace-nowrap shrink-0"
                    >
                      Đọc toàn văn
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(leadArticle)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#D8CEBE] bg-[#F4EFE6] px-4 py-2 text-xs font-medium text-stone-800 transition-colors hover:bg-[#EAE3D5] whitespace-nowrap shrink-0"
                    >
                      {savedIdSet.has(leadArticle.link) ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5 text-[#9A3412]" />
                          <span>Đã lưu</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>Lưu đọc sau</span>
                        </>
                      )}
                    </button>
                    <span className="ml-auto text-xs text-stone-500 tabular-nums">
                      {leadArticle.readTimeMinutes} phút đọc
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Tier 2: Secondary 3-column Features */}
            <section className="border-b border-[#DFD7C8] py-8" aria-label="Tin nổi bật">
              <div className="grid gap-8 md:grid-cols-3">
                {secondaryArticles.map((item) => (
                  <article key={item.id} className="group flex flex-col">
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(item)}
                      className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
                    >
                      <ArticleImage
                        src={item.imageUrl}
                        category={item.category}
                        alt={item.title}
                        className="aspect-[4/3] w-full border border-[#E5DEC9]"
                      />
                      <div className="mt-3.5 flex items-center gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-[#9A3412]">{item.sourceShortName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeVi(item.publishedAt)}</span>
                      </div>
                      <h3 className="mt-2 font-[var(--font-display)] text-xl font-semibold leading-snug text-stone-900 transition-colors group-hover:text-[#9A3412]">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 font-[var(--font-serif)] text-sm leading-relaxed text-stone-600">
                        {item.excerpt}
                      </p>
                    </button>
                  </article>
                ))}
              </div>
            </section>

            {/* Front Page Video Strip */}
            {unseenPreviewVideos.length > 0 && (
              <section className="border-b border-[#DFD7C8] py-8" aria-label="Video Phật giáo mới nhất">
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <h2 className="font-[var(--font-display)] text-2xl font-semibold text-stone-900">
                      Pháp Thoại & Video
                    </h2>
                    <p className="mt-1 text-xs text-stone-600">
                      Tổng hợp pháp thoại, kinh tụng và thiền định Phật giáo — tự động làm mới mỗi giờ.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode('videos')}
                    className="text-xs font-semibold text-[#9A3412] underline underline-offset-4 hover:text-[#7C2D12] whitespace-nowrap shrink-0"
                  >
                    Xem tất cả video →
                  </button>
                </div>

                <div className="mt-5 grid gap-6 md:grid-cols-3">
                  {unseenPreviewVideos.slice(0, 3).map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => handleOpenVideo(vid, unseenPreviewVideos)}
                      className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
                    >
                      <div className="relative aspect-video w-full overflow-hidden border border-[#E5DEC9] bg-[#EBE6DF]">
                        <img
                          src={vid.thumbnailUrl}
                          alt={vid.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-3 inline-flex h-8 w-8 items-center justify-center bg-[#1C1917]/90 text-[#FBF9F5] transition-colors group-hover:bg-[#9A3412]">
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-[#9A3412]">{vid.channelName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeVi(vid.publishedAt)}</span>
                      </div>
                      <h3 className="mt-1 line-clamp-2 font-[var(--font-display)] text-lg font-semibold leading-snug text-stone-900 group-hover:text-[#9A3412]">
                        {vid.title}
                      </h3>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Tier 3: Main Broadsheet Stream (70%) + Curatorial Sidebar (30%) */}
        {!loading && !error && (
          <div className="grid gap-12 pt-8 lg:grid-cols-12">
            {/* Main Stream */}
            <section className="lg:col-span-8" aria-label="Danh sách bài viết">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFD7C8] pb-3">
                <h2 className="font-[var(--font-display)] text-2xl font-semibold text-stone-900">
                  {showSavedOnly
                    ? 'Bài viết đã lưu'
                    : activeCategory === 'all'
                      ? 'Mới cập nhật'
                      : CATEGORY_TABS.find((t) => t.id === activeCategory)?.label}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 tabular-nums">
                  <span>{filteredArticles.length} bài viết</span>
                  {!showSavedOnly && hiddenReadCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => handleClearSeenArticles(hiddenReadNewsLinks)}
                        className="text-stone-600 underline decoration-[#D8CEBE] underline-offset-4 hover:text-[#9A3412]"
                      >
                        Hiện lại {hiddenReadCount} tin đã xem
                      </button>
                    </>
                  )}
                </div>
              </div>

              {filteredArticles.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-[var(--font-display)] text-xl text-stone-800">
                    {showSavedOnly
                      ? 'Chưa có bài viết nào được lưu.'
                      : hiddenReadCount > 0
                        ? 'Bạn đã xem hết các tin mới trong mục này.'
                        : 'Không tìm thấy bài viết phù hợp.'}
                  </p>
                  <p className="mt-2 text-sm text-stone-500">
                    {showSavedOnly
                      ? 'Nhấn "Lưu bài" ở bất kỳ tin tức nào để lưu vào tủ sách riêng.'
                      : hiddenReadCount > 0
                        ? 'Các tin đã xem được tự động ẩn để ưu tiên hiển thị tin mới.'
                        : 'Thử thay đổi từ khóa tìm kiếm hoặc chọn lại chuyên mục khác.'}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    {!showSavedOnly && hiddenReadCount > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => loadNews(true)}
                          className="inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#9A3412]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Cập nhật tin mới</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleClearSeenArticles(hiddenReadNewsLinks)}
                          className="inline-flex min-h-[40px] items-center border border-[#1C1917] px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                        >
                          Hiện lại {hiddenReadCount} tin đã xem
                        </button>
                      </>
                    )}
                    {(searchQuery || activeCategory !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setActiveCategory('all');
                          setShowSavedOnly(false);
                        }}
                        className="inline-flex min-h-[40px] items-center border border-[#1C1917] px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                      >
                        Đặt lại bộ lọc
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-[#E5DEC9]">
                    {streamArticles.map((article) => {
                      const isSaved = savedIdSet.has(article.link);
                      return (
                        <article
                          key={article.id}
                          className="group grid gap-5 py-6 sm:grid-cols-12 sm:items-start"
                        >
                          <div className="sm:col-span-8">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                              <span className="font-semibold text-[#9A3412]">
                                {article.sourceShortName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{article.categoryLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatRelativeVi(article.publishedAt)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{article.readTimeMinutes} phút đọc</span>
                            </div>

                            <h3 className="mt-2 font-[var(--font-display)] text-xl font-semibold leading-snug text-stone-900">
                              <button
                                type="button"
                                onClick={() => handleOpenArticle(article, !showSavedOnly)}
                                className="text-left transition-colors hover:text-[#9A3412] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
                              >
                                {article.title}
                              </button>
                            </h3>

                            <p className="mt-2 line-clamp-2 font-[var(--font-serif)] text-sm leading-relaxed text-stone-600">
                              {article.excerpt}
                            </p>

                            <div className="mt-3 flex items-center gap-4 text-xs">
                              <button
                                type="button"
                                onClick={() => handleOpenArticle(article, !showSavedOnly)}
                                className="font-semibold text-stone-800 underline decoration-[#D8CEBE] underline-offset-4 transition-colors hover:text-[#9A3412] hover:decoration-[#9A3412]"
                              >
                                Đọc bài viết
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSave(article)}
                                className="inline-flex items-center gap-1 text-stone-500 transition-colors hover:text-[#9A3412]"
                              >
                                {isSaved ? (
                                  <>
                                    <BookmarkCheck className="h-3.5 w-3.5 text-[#9A3412]" />
                                    <span className="text-[#9A3412]">Đã lưu</span>
                                  </>
                                ) : (
                                  <>
                                    <Bookmark className="h-3.5 w-3.5" />
                                    <span>Lưu bài</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="sm:col-span-4">
                            <button
                              type="button"
                              onClick={() => handleOpenArticle(article, !showSavedOnly)}
                              className="block w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
                              aria-label={`Mở bài viết ${article.title}`}
                            >
                              <ArticleImage
                                src={article.imageUrl}
                                category={article.category}
                                alt={article.title}
                                className="aspect-[4/3] w-full border border-[#E5DEC9]"
                              />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {hasMoreArticles && (
                    <div className="mt-6 border-t border-[#DFD7C8] pt-6 text-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 12)}
                        className="inline-flex min-h-[42px] items-center border border-[#1C1917] bg-transparent px-6 py-2 text-xs font-semibold text-stone-900 transition-colors hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                      >
                        Xem thêm bài viết
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Curatorial Sidebar (30%) */}
            <aside className="space-y-8 lg:col-span-4">
              {/* Today's Lunar Calendar Quick Card */}
              <section
                aria-labelledby="sidebar-lunar-heading"
                className="border border-[#DFD7C8] bg-[#F4EFE6] p-5"
              >
                <div className="flex items-baseline justify-between gap-2 border-b border-[#DFD7C8] pb-3">
                  <h2
                    id="sidebar-lunar-heading"
                    className="font-[var(--font-display)] text-xl font-semibold text-stone-900"
                  >
                    Âm Lịch Hôm Nay
                  </h2>
                  <span
                    className={`text-xs font-semibold ${
                      todayLunar.hoangDao ? 'text-[#14532D]' : 'text-[#9A3412]'
                    }`}
                  >
                    {todayLunar.dayRating}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-xs text-stone-700">
                  <p className="font-[var(--font-display)] text-lg font-semibold text-stone-900 tabular-nums">
                    Ngày {todayLunar.lunarDay} tháng {todayLunar.lunarMonth}
                    {todayLunar.lunarLeap ? ' (nhuận)' : ''} · {todayLunar.canChiYear}
                  </p>
                  <p className="text-stone-600">
                    Ngày {todayLunar.canChiDay} · Tháng {todayLunar.canChiMonth} · Trực {todayLunar.truc}
                  </p>
                  <p className="text-stone-600">
                    Giờ tốt:{' '}
                    <span className="font-medium text-stone-800">
                      {todayLunar.auspiciousHours
                        .slice(0, 3)
                        .map((h) => `${h.chi} (${h.range.split('–')[0]})`)
                        .join(', ')}
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#DFD7C8] pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('lunar')}
                    className="font-semibold text-[#9A3412] underline underline-offset-4 hover:text-[#7C2D12]"
                  >
                    Xem ngày tốt &amp; đổi lịch →
                  </button>
                  <span aria-hidden="true" className="text-stone-400">·</span>
                  <button
                    type="button"
                    onClick={() => setViewMode('handbook')}
                    className="font-semibold text-stone-800 underline underline-offset-4 hover:text-[#9A3412]"
                  >
                    Cẩm nang Phong thủy
                  </button>
                </div>
              </section>

              {/* Saved Reading List */}
              <section aria-labelledby="saved-shelf-heading" className="border-t border-[#DFD7C8] pt-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2
                    id="saved-shelf-heading"
                    className="font-[var(--font-display)] text-xl font-semibold text-stone-900"
                  >
                    Tủ Đọc Cá Nhân
                  </h2>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {savedArticles.length} bài
                  </span>
                </div>

                {savedArticles.length === 0 ? (
                  <p className="mt-3 text-xs leading-relaxed text-stone-500">
                    Lưu lại những bài pháp thoại, nghiên cứu Phật học hoặc tin tức quan trọng để đọc lại bất cứ lúc nào.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#E5DEC9] border-y border-[#DFD7C8]">
                    {savedArticles.slice(0, 6).map((item) => (
                      <li key={item.link} className="flex items-start justify-between gap-2 py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(item)}
                          className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
                        >
                          <span className="block text-[11px] font-medium text-[#9A3412]">
                            {item.sourceShortName}
                          </span>
                          <span className="mt-0.5 block font-[var(--font-serif)] text-sm font-medium leading-snug text-stone-800 hover:text-[#9A3412]">
                            {item.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSave(item)}
                          aria-label={`Xóa ${item.title} khỏi tủ đọc`}
                          className="mt-1 p-1 text-stone-400 transition-colors hover:text-[#9A3412] shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Saved Videos List */}
              <section aria-labelledby="saved-videos-sidebar-heading" className="border-t border-[#DFD7C8] pt-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2
                    id="saved-videos-sidebar-heading"
                    className="font-[var(--font-display)] text-xl font-semibold text-stone-900"
                  >
                    Video Đã Lưu
                  </h2>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {savedVideos.length} video
                  </span>
                </div>

                {savedVideos.length === 0 ? (
                  <p className="mt-3 text-xs leading-relaxed text-stone-500">
                    Lưu các bài giảng pháp thoại hoặc kinh tụng trong mục Video để xem lại nhanh tại đây.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#E5DEC9] border-y border-[#DFD7C8]">
                    {savedVideos.slice(0, 5).map((item) => (
                      <li key={item.videoId} className="flex items-start justify-between gap-2 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveVideo(item);
                            setVideoQueue(savedVideos);
                          }}
                          className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
                        >
                          <span className="block text-[11px] font-medium text-[#9A3412]">
                            {item.channelName}
                          </span>
                          <span className="mt-0.5 block font-[var(--font-serif)] text-sm font-medium leading-snug text-stone-800 hover:text-[#9A3412]">
                            {item.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSaveVideo(item)}
                          aria-label={`Xóa ${item.title} khỏi video đã lưu`}
                          className="mt-1 p-1 text-stone-400 transition-colors hover:text-[#9A3412] shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </aside>
          </div>
        )}
          </>
        )}
      </main>

      <footer className="mt-16 border-t border-[#DFD7C8] bg-[#F4EFE6]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-stone-600 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-[var(--font-display)] text-base font-semibold text-stone-900">
              Liên Hoa
            </span>
            <span className="mx-2 text-stone-400">·</span>
            <span>Cổng thông tin tổng hợp tin tức và video Phật giáo Việt Nam.</span>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <a href="https://giacngo.vn" target="_blank" rel="noopener noreferrer" className="hover:text-[#9A3412]">
              Giác Ngộ Online
            </a>
            <a href="https://phatgiao.vn" target="_blank" rel="noopener noreferrer" className="hover:text-[#9A3412]">
              Phật giáo Việt Nam
            </a>
            <a href="https://thuvienphatviet.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#9A3412]">
              Thư Viện Phật Việt
            </a>
          </div>
        </div>
      </footer>

      <ArticleReaderModal
        article={selectedArticle}
        isSaved={selectedArticle ? savedIdSet.has(selectedArticle.link) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setSelectedArticle(null)}
      />

      <VideoPlayerModal
        video={activeVideo}
        queue={videoQueue}
        seenVideoIds={seenVideoIdSet}
        isSaved={activeVideo ? savedVideoIdSet.has(activeVideo.videoId) : false}
        onSelectVideo={(vid) => handleOpenVideo(vid, videoQueue, true)}
        onToggleSave={handleToggleSaveVideo}
        onClose={() => setActiveVideo(null)}
      />
    </div>
  );
}
