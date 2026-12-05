import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, CalendarDays, RefreshCw, Search, X } from 'lucide-react';
import type {
  HandbookApiResponse,
  HandbookArticle,
  HandbookTopic,
  NewsArticle,
} from '../types/news';
import { ArticleImage } from './ArticleImage';
import { formatRelativeVi } from '../utils/formatters';
import { ApiUnavailableError, fetchApiJson } from '../utils/api';
import { fetchHandbookClientFallback } from '../utils/clientFeeds';

interface HandbookSectionProps {
  savedArticles: NewsArticle[];
  seenArticleLinks: Set<string>;
  onToggleSave: (article: NewsArticle) => void;
  onSelectArticle: (article: NewsArticle, shouldMarkSeen?: boolean) => void;
  onClearSeenArticles: (linksToRestore: string[]) => void;
  onOpenLunarCalendar: () => void;
  refreshSignal: number;
}

const TOPIC_TABS: Array<{ id: HandbookTopic; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'phong-thuy', label: 'Phong thủy & Không gian' },
  { id: 'nghi-le', label: 'Nghi lễ & Tu tập' },
  { id: 'song-dao', label: 'Sống đạo & Tư vấn' },
  { id: 'am-thuc-chay', label: 'Ẩm thực chay' },
];

export function HandbookSection({
  savedArticles,
  seenArticleLinks,
  onToggleSave,
  onSelectArticle,
  onClearSeenArticles,
  onOpenLunarCalendar,
  refreshSignal,
}: HandbookSectionProps) {
  const [articles, setArticles] = useState<HandbookArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<HandbookTopic>('all');
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(15);

  const loadHandbook = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      let data: HandbookApiResponse;
      try {
        data = await fetchApiJson<HandbookApiResponse>(
          `/api/handbook${force ? '?refresh=true' : ''}`,
          'Không thể tải bài viết cẩm nang lúc này.'
        );
      } catch (apiErr) {
        if (apiErr instanceof ApiUnavailableError) {
          data = await fetchHandbookClientFallback(force);
        } else {
          throw apiErr;
        }
      }
      setArticles(data.articles || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải bài viết cẩm nang lúc này.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHandbook(refreshSignal > 0);
  }, [loadHandbook, refreshSignal]);

  const savedIdSet = useMemo(
    () => new Set(savedArticles.map((item) => item.link)),
    [savedArticles]
  );

  const savedHandbookArticles = useMemo(
    () =>
      savedArticles.filter((item): item is HandbookArticle => Boolean(item.topic && item.topicLabel)),
    [savedArticles]
  );

  const matchingArticlesIgnoreSeen = useMemo(() => {
    const baseList: HandbookArticle[] = showSavedOnly ? savedHandbookArticles : articles;
    const q = searchQuery.trim().toLowerCase();
    return baseList.filter((item) => {
      if (activeTopic !== 'all' && item.topic !== activeTopic) return false;
      if (q) {
        const hay = `${item.title} ${item.excerpt} ${item.topicLabel} ${item.sourceName} ${item.author}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, savedHandbookArticles, showSavedOnly, activeTopic, searchQuery]);

  const hiddenReadLinks = useMemo(() => {
    if (showSavedOnly) return [];
    return matchingArticlesIgnoreSeen
      .filter((item) => seenArticleLinks.has(item.link))
      .map((item) => item.link);
  }, [matchingArticlesIgnoreSeen, showSavedOnly, seenArticleLinks]);

  const filteredArticles = useMemo(() => {
    if (showSavedOnly) return matchingArticlesIgnoreSeen;
    return matchingArticlesIgnoreSeen.filter((item) => !seenArticleLinks.has(item.link));
  }, [matchingArticlesIgnoreSeen, showSavedOnly, seenArticleLinks]);

  const hiddenReadCount = hiddenReadLinks.length;

  const showLeadSplit =
    !loading &&
    !error &&
    !showSavedOnly &&
    activeTopic === 'all' &&
    !searchQuery.trim() &&
    filteredArticles.length >= 4;

  const featuredArticle = showLeadSplit ? filteredArticles[0] : null;
  const gridArticles = showLeadSplit
    ? filteredArticles.slice(1, 1 + visibleCount)
    : filteredArticles.slice(0, visibleCount);
  const hasMore = showLeadSplit
    ? filteredArticles.length > 1 + visibleCount
    : filteredArticles.length > visibleCount;

  return (
    <div className="space-y-8">
      {/* Masthead */}
      <section className="border-b border-[#DFD7C8] pb-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A3412]">
              Cẩm Nang Thực Hành &amp; Đời Sống
            </p>
            <h1 className="mt-2 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Cẩm Nang Phật Giáo &amp; Phong Thủy
            </h1>
            <p className="mt-2 font-[var(--font-serif)] text-base leading-relaxed text-stone-600">
              Hướng dẫn bài trí bàn thờ Phật tại gia, phong thủy không gian thiền, nghi thức hành trì, ẩm thực chay và giải đáp sống đạo.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:items-center shrink-0">
            <div className="relative flex w-full items-center sm:w-72">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-stone-400" />
              <label htmlFor="handbook-search" className="sr-only">
                Tìm kiếm bài viết cẩm nang
              </label>
              <input
                id="handbook-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(15);
                }}
                placeholder="Tìm bàn thờ, phong thủy, nghi lễ..."
                className="h-11 w-full border border-[#D8CEBE] bg-white pl-10 pr-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#9A3412] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 p-1 text-stone-400 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenLunarCalendar}
              className="inline-flex h-11 items-center justify-center gap-2 border border-[#1C1917] bg-[#F4EFE6] px-4 text-xs font-semibold text-stone-900 transition-colors hover:bg-[#1C1917] hover:text-[#FBF9F5] whitespace-nowrap shrink-0"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Xem Âm lịch &amp; Ngày tốt</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
          {TOPIC_TABS.map((tab) => {
            const active = !showSavedOnly && activeTopic === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setShowSavedOnly(false);
                  setActiveTopic(tab.id);
                  setVisibleCount(15);
                }}
                className={`min-h-[38px] border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                    : 'border-[#DFD7C8] bg-[#F4EFE6] text-stone-700 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setShowSavedOnly((prev) => !prev);
              setVisibleCount(15);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showSavedOnly
                ? 'border-[#9A3412] bg-[#9A3412] text-[#FBF9F5]'
                : 'border-[#DFD7C8] bg-[#FBF9F5] text-stone-700 hover:border-stone-400'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="tabular-nums">Đã lưu ({savedHandbookArticles.length})</span>
          </button>
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="grid gap-8 md:grid-cols-3" aria-busy="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[4/3] bg-[#EBE6DF] animate-pulse" />
              <div className="h-4 w-28 bg-[#EBE6DF] animate-pulse" />
              <div className="h-6 w-full bg-[#EBE6DF] animate-pulse" />
              <div className="h-12 w-full bg-[#EBE6DF] animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="border border-[#DFD7C8] bg-[#F4EFE6] p-8 text-center">
          <h2 className="font-[var(--font-display)] text-2xl font-semibold text-stone-900">
            Không thể tải mục Cẩm nang
          </h2>
          <p className="mt-2 text-sm text-stone-600">{error}</p>
          <button
            type="button"
            onClick={() => loadHandbook(true)}
            className="mt-5 inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#9A3412]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Thử tải lại</span>
          </button>
        </div>
      )}

      {/* Featured Handbook Story */}
      {showLeadSplit && featuredArticle && (
        <section key={featuredArticle.id} className="border-b border-[#DFD7C8] pb-8" aria-label="Bài viết cẩm nang nổi bật">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            <div
              onClick={() => onSelectArticle(featuredArticle, true)}
              className="group cursor-pointer lg:col-span-6"
            >
              <ArticleImage
                src={featuredArticle.imageUrl}
                category={featuredArticle.category}
                alt={featuredArticle.title}
                className="aspect-[16/10] w-full border border-[#E5DEC9]"
                priority
              />
            </div>

            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <span className="font-semibold text-[#9A3412]">
                    {featuredArticle.topicLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredArticle.sourceShortName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{featuredArticle.readTimeMinutes} phút đọc</span>
                </div>

                <h2 className="mt-3 font-[var(--font-display)] text-2xl font-semibold leading-tight text-stone-900 sm:text-3xl">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(featuredArticle, true)}
                    className="text-left transition-colors hover:text-[#9A3412]"
                  >
                    {featuredArticle.title}
                  </button>
                </h2>

                <p className="mt-3 font-[var(--font-serif)] text-base leading-relaxed text-stone-700">
                  {featuredArticle.excerpt}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E5DEC9] pt-4">
                <button
                  type="button"
                  onClick={() => onSelectArticle(featuredArticle, true)}
                  className="inline-flex min-h-[40px] items-center bg-[#1C1917] px-5 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#9A3412]"
                >
                  Đọc hướng dẫn
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(featuredArticle)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#D8CEBE] bg-[#F4EFE6] px-4 py-2 text-xs font-medium text-stone-800 hover:bg-[#EAE3D5]"
                >
                  {savedIdSet.has(featuredArticle.link) ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5 text-[#9A3412]" />
                      <span>Đã lưu</span>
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
          </div>
        </section>
      )}

      {/* Grid of Handbook Articles */}
      {!loading && !error && (
        <section aria-label="Danh sách bài viết cẩm nang">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFD7C8] pb-3">
            <h2 className="font-[var(--font-display)] text-2xl font-semibold text-stone-900">
              {showSavedOnly
                ? 'Bài cẩm nang đã lưu'
                : activeTopic === 'all'
                  ? 'Bài viết chưa xem'
                  : TOPIC_TABS.find((t) => t.id === activeTopic)?.label}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 tabular-nums">
              <span>{filteredArticles.length} bài viết</span>
              {!showSavedOnly && hiddenReadCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onClearSeenArticles(hiddenReadLinks)}
                    className="text-stone-600 underline decoration-[#D8CEBE] underline-offset-4 hover:text-[#9A3412]"
                  >
                    Hiện lại {hiddenReadCount} bài đã xem
                  </button>
                </>
              )}
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-[var(--font-display)] text-xl text-stone-800">
                {showSavedOnly
                  ? 'Chưa có bài cẩm nang nào được lưu.'
                  : hiddenReadCount > 0
                    ? 'Bạn đã xem hết các bài viết mới trong mục này.'
                    : 'Không tìm thấy bài viết cẩm nang phù hợp.'}
              </p>
              <p className="mt-2 text-sm text-stone-500">
                {showSavedOnly
                  ? 'Nhấn "Lưu bài" ở bất kỳ bài cẩm nang nào để lưu giữ đọc lại bất cứ lúc nào.'
                  : hiddenReadCount > 0
                    ? 'Các bài đã xem được tự động ẩn để nhường chỗ cho bài viết mới.'
                    : 'Thử thay đổi từ khóa tìm kiếm hoặc chọn chủ đề khác.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {!showSavedOnly && hiddenReadCount > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => loadHandbook(true)}
                      className="inline-flex min-h-[40px] items-center gap-2 bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#9A3412]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Cập nhật bài mới</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onClearSeenArticles(hiddenReadLinks)}
                      className="inline-flex min-h-[40px] items-center border border-[#1C1917] px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                    >
                      Hiện lại {hiddenReadCount} bài đã xem
                    </button>
                  </>
                )}
                {(activeTopic !== 'all' || searchQuery || showSavedOnly) && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowSavedOnly(false);
                      setActiveTopic('all');
                      setSearchQuery('');
                    }}
                    className="inline-flex min-h-[40px] items-center border border-[#1C1917] px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                  >
                    Xem tất cả cẩm nang
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                {gridArticles.map((article) => {
                  const isSaved = savedIdSet.has(article.link);
                  return (
                    <article
                      key={article.id}
                      className="group flex flex-col justify-between border-b border-[#E5DEC9] pb-6"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article, !showSavedOnly)}
                          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
                        >
                          <ArticleImage
                            src={article.imageUrl}
                            category={article.category}
                            alt={article.title}
                            className="aspect-[4/3] w-full border border-[#E5DEC9]"
                          />
                        </button>

                        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-stone-500">
                          <span className="font-semibold text-[#9A3412]">
                            {article.topicLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{article.sourceShortName}</span>
                          {!article.link.startsWith('#') && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{formatRelativeVi(article.publishedAt)}</span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-2 font-[var(--font-display)] text-xl font-semibold leading-snug text-stone-900">
                          <button
                            type="button"
                            onClick={() => onSelectArticle(article, !showSavedOnly)}
                            className="text-left transition-colors hover:text-[#9A3412]"
                          >
                            {article.title}
                          </button>
                        </h3>

                        <p className="mt-2 line-clamp-3 font-[var(--font-serif)] text-sm leading-relaxed text-stone-600">
                          {article.excerpt}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between pt-2 text-xs">
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article, !showSavedOnly)}
                          className="font-semibold text-stone-800 underline decoration-[#D8CEBE] underline-offset-4 hover:text-[#9A3412] hover:decoration-[#9A3412]"
                        >
                          Đọc bài viết
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleSave(article)}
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
                              <span>Lưu bài</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {hasMore && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="inline-flex min-h-[42px] items-center border border-[#1C1917] px-6 py-2 text-xs font-semibold text-stone-900 transition-colors hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                  >
                    Xem thêm bài cẩm nang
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
