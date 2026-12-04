export type NewsCategory = 'all' | 'thoi-su' | 'phat-hoc' | 'van-hoa' | 'tu-thien';

export type HandbookTopic =
  | 'all'
  | 'phong-thuy'
  | 'nghi-le'
  | 'song-dao'
  | 'am-thuc-chay';

export interface ReaderBlock {
  type: 'paragraph' | 'heading' | 'quote' | 'image';
  text?: string;
  src?: string;
  alt?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  link: string;
  imageUrl: string | null;
  publishedAt: string;
  author: string;
  sourceId: string;
  sourceName: string;
  sourceShortName: string;
  apiType: 'RSS 2.0' | 'WP REST JSON';
  language: 'vi';
  category: Exclude<NewsCategory, 'all'>;
  categoryLabel: string;
  readTimeMinutes: number;
  hasInlineContent: boolean;
  topic?: Exclude<HandbookTopic, 'all'>;
  topicLabel?: string;
  inlineBlocks?: ReaderBlock[];
}

export interface HandbookArticle extends NewsArticle {
  topic: Exclude<HandbookTopic, 'all'>;
  topicLabel: string;
}

export interface HandbookApiResponse {
  fetchedAt: string;
  totalCount: number;
  articles: HandbookArticle[];
}

export interface SourceStatus {
  id: string;
  name: string;
  shortName: string;
  url: string;
  apiType: 'RSS 2.0' | 'WP REST JSON';
  language: 'vi' | 'en';
  categoryLabel: string;
  homepage: string;
  description: string;
  status: 'ok' | 'error';
  itemCount: number;
  latencyMs: number;
  errorMessage?: string;
}

export interface NewsApiResponse {
  fetchedAt: string;
  totalCount: number;
  articles: NewsArticle[];
  sources: SourceStatus[];
}

export interface ArticleReaderResponse {
  blocks: ReaderBlock[];
  author?: string;
  leadImage?: string;
  partial?: boolean;
  error?: string;
}

export interface BuddhistVideo {
  id: string;
  videoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  channelId: string;
  channelName: string;
  publishedAt: string;
  publishedLabel: string;
  durationText?: string;
  viewCount?: string;
  language: 'vi' | 'en';
  sourceType: 'YouTube Feed' | 'YouTube Search';
  watchUrl: string;
}

export interface VideoChannelStatus {
  id: string;
  channelId: string;
  name: string;
  language: 'vi' | 'en';
  categoryLabel: string;
  feedUrl: string;
  status: 'ok' | 'error';
  itemCount: number;
  latencyMs: number;
}

export interface VideosApiResponse {
  fetchedAt: string;
  nextRefreshAt?: string;
  mode: 'channels' | 'search';
  query: string;
  totalCount: number;
  videos: BuddhistVideo[];
  channels?: VideoChannelStatus[];
}

