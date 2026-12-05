import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Loader2, X } from 'lucide-react';
import type { ArticleReaderResponse, NewsArticle, ReaderBlock } from '../types/news';
import { ArticleImage } from './ArticleImage';
import { formatFullDateVi } from '../utils/formatters';
import { ApiUnavailableError, fetchApiJson } from '../utils/api';
import { fetchArticleClientFallback } from '../utils/clientFeeds';

interface ArticleReaderModalProps {
  article: NewsArticle | null;
  isSaved: boolean;
  onToggleSave: (article: NewsArticle) => void;
  onClose: () => void;
}

export function ArticleReaderModal({
  article,
  isSaved,
  onToggleSave,
  onClose,
}: ArticleReaderModalProps) {
  const [loading, setLoading] = useState(false);
  const [blocks, setBlocks] = useState<ReaderBlock[]>([]);
  const [resolvedAuthor, setResolvedAuthor] = useState<string>('');
  const [isPartial, setIsPartial] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    if (!article) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    setFetchError(null);
    setIsPartial(false);
    setResolvedAuthor(article.author);

    if (article.inlineBlocks && article.inlineBlocks.length > 0) {
      setBlocks(article.inlineBlocks);
      setLoading(false);
    } else {
      setLoading(true);
      setBlocks([]);

      fetchApiJson<ArticleReaderResponse>(
        `/api/article?url=${encodeURIComponent(article.link)}`,
        'Không thể tải nội dung đầy đủ'
      )
        .catch((err) => {
          if (err instanceof ApiUnavailableError) {
            return fetchArticleClientFallback(article.link);
          }
          throw err;
        })
        .then((data) => {
          if (cancelled) return;
          setBlocks(data.blocks || []);
          if (data.author) setResolvedAuthor(data.author);
          setIsPartial(Boolean(data.partial));
        })
        .catch((err) => {
          if (cancelled) return;
          setFetchError(err instanceof Error ? err.message : 'Lỗi tải bài viết');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [article, onClose]);

  if (!article) return null;

  const firstParagraphIndex = blocks.findIndex((b) => b.type === 'paragraph');

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-950/60 px-4 py-6 sm:py-10 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-headline"
    >
      <article
        className="relative w-full max-w-3xl bg-[#FBF9F5] border border-[#DFD7C8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E5DEC9] bg-[#FBF9F5]/95 px-6 py-4 backdrop-blur-sm sm:px-10">
          <div className="flex min-w-0 items-center gap-2 text-xs text-stone-600">
            <span className="font-semibold text-[#9A3412] whitespace-nowrap">{article.sourceShortName}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{article.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap tabular-nums">{article.readTimeMinutes} phút đọc</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(article)}
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#DFD7C8] bg-[#F4EFE6] px-3 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:bg-[#EAE3D5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] whitespace-nowrap shrink-0"
              aria-label={isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
            >
              {isSaved ? (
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

            {article.link.startsWith('http') && (
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 bg-[#1C1917] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#9A3412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] whitespace-nowrap shrink-0"
              >
                <span>Nguồn gốc</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center border border-transparent text-stone-600 transition-colors hover:border-[#DFD7C8] hover:bg-[#F4EFE6] hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
              aria-label="Đóng trình đọc"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="px-6 py-8 sm:px-12 sm:py-10">
          <header className="mx-auto max-w-[68ch]">
            <p className="text-xs font-medium tracking-wider text-stone-500">
              {formatFullDateVi(article.publishedAt)}
              {resolvedAuthor ? ` · Tác giả: ${resolvedAuthor}` : ''}
            </p>
            <h1
              id="reader-headline"
              className="mt-3 font-[var(--font-display)] text-2xl font-semibold leading-tight text-stone-900 sm:text-4xl"
            >
              {article.title}
            </h1>
            <div className="mt-6 border-b border-[#E5DEC9]" />
          </header>

          <div className="mx-auto mt-6 max-w-[68ch]">
            <ArticleImage
              src={article.imageUrl}
              category={article.category}
              alt={article.title}
              className="aspect-[16/9] w-full border border-[#E5DEC9]"
              priority
            />
            <p className="mt-2 font-[var(--font-serif)] text-xs italic text-stone-500">
              Nguồn: {article.sourceName}
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-[68ch] font-[var(--font-serif)] text-[17px] leading-[1.78] text-stone-800">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-stone-500">
                <Loader2 className="h-6 w-6 animate-spin text-[#9A3412]" />
                <p className="font-[var(--font-sans)] text-sm">Đang tải toàn văn từ {article.sourceShortName}…</p>
              </div>
            ) : blocks.length > 0 ? (
              <div className="space-y-5">
                {blocks.map((block, index) => {
                  if (block.type === 'heading') {
                    return (
                      <h2
                        key={index}
                        className="pt-3 font-[var(--font-display)] text-xl font-semibold text-stone-900"
                      >
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === 'quote') {
                    return (
                      <blockquote
                        key={index}
                        className="border-y border-[#DFD7C8] py-4 font-[var(--font-serif)] text-lg italic leading-relaxed text-stone-700"
                      >
                        {block.text}
                      </blockquote>
                    );
                  }
                  if (block.type === 'image' && block.src) {
                    return (
                      <figure key={index} className="my-6">
                        <img
                          src={block.src}
                          alt={block.alt || article.title}
                          referrerPolicy="no-referrer"
                          className="w-full border border-[#E5DEC9] object-cover"
                        />
                        {block.alt && (
                          <figcaption className="mt-2 font-[var(--font-serif)] text-xs italic text-stone-500">
                            {block.alt}
                          </figcaption>
                        )}
                      </figure>
                    );
                  }
                  const isLeadPara = index === firstParagraphIndex;
                  return (
                    <p
                      key={index}
                      className={
                        isLeadPara
                          ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-[var(--font-display)] first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-[#9A3412]'
                          : ''
                      }
                    >
                      {block.text}
                    </p>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-[var(--font-display)] first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-[#9A3412]">
                  {article.excerpt || 'Nhấn vào liên kết nguồn gốc bên dưới để đọc toàn bộ bài viết tại trang xuất bản chính thức.'}
                </p>
                {fetchError && (
                  <p className="font-[var(--font-sans)] text-xs text-stone-500">
                    Ghi chú: {fetchError}
                  </p>
                )}
              </div>
            )}

            {isPartial && (
              <div className="mt-8 border-t border-[#E5DEC9] pt-5 font-[var(--font-sans)] text-sm text-stone-600">
                Đây là bản tóm tắt từ nguồn cấp tin. Bạn có thể đọc bài viết đầy đủ trực tiếp trên trang của {article.sourceShortName}.
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DEC9] pt-6 font-[var(--font-sans)]">
              <span className="text-xs text-stone-500">
                Xuất bản bởi {article.sourceName}
              </span>
              {article.link.startsWith('http') && (
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#1C1917] px-4 py-2 text-xs font-semibold text-stone-900 transition-colors hover:bg-[#1C1917] hover:text-[#FBF9F5]"
                >
                  <span>Mở bài viết tại {article.sourceShortName}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
