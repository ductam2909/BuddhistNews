import { HANDBOOK_CURATED_GUIDES } from '../data/handbookGuides';
import type {
  ArticleReaderResponse,
  BuddhistVideo,
  HandbookApiResponse,
  HandbookArticle,
  HandbookTopic,
  NewsApiResponse,
  NewsArticle,
  NewsCategory,
  ReaderBlock,
  SourceStatus,
  VideosApiResponse,
} from '../types/news';

interface ClientFeedSourceConfig {
  id: string;
  name: string;
  shortName: string;
  url: string;
  directCors: boolean;
  category: Exclude<NewsCategory, 'all'>;
  categoryLabel: string;
  homepage: string;
  description: string;
}

interface ClientHandbookSourceConfig {
  id: string;
  name: string;
  shortName: string;
  url: string;
  directCors: boolean;
  category: 'phat-hoc' | 'van-hoa';
  categoryLabel: string;
  topic: Exclude<HandbookTopic, 'all'>;
  topicLabel: string;
  homepage: string;
}

interface ClientYoutubeChannel {
  id: string;
  channelId: string;
  name: string;
  language: 'vi';
  categoryLabel: string;
}

const NEWS_SOURCES: ClientFeedSourceConfig[] = [
  {
    id: 'giacngo-thoisu',
    name: 'Giác Ngộ Online — Thời sự',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/thoisu-110.rss',
    directCors: true,
    category: 'thoi-su',
    categoryLabel: 'Thời sự',
    homepage: 'https://giacngo.vn',
    description: 'Cơ quan ngôn luận của Giáo hội Phật giáo Việt Nam TP.HCM — tin tức Phật sự trong nước.',
  },
  {
    id: 'giacngo-sukien',
    name: 'Giác Ngộ Online — Sự kiện & Vấn đề',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/sukienvande-1101.rss',
    directCors: true,
    category: 'thoi-su',
    categoryLabel: 'Thời sự',
    homepage: 'https://giacngo.vn',
    description: 'Những sự kiện nổi bật và vấn đề Phật giáo trong nước.',
  },
  {
    id: 'phatgiaovn',
    name: 'Phật giáo Việt Nam',
    shortName: 'Phật giáo VN',
    url: 'https://phatgiao.vn/feed/',
    directCors: false,
    category: 'thoi-su',
    categoryLabel: 'Thời sự',
    homepage: 'https://phatgiao.vn',
    description: 'Tin tức Phật sự, khóa tu và sinh hoạt Phật giáo Việt Nam.',
  },
  {
    id: 'giacngo-phathoc',
    name: 'Giác Ngộ Online — Phật học',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/phathoc-130.rss',
    directCors: true,
    category: 'phat-hoc',
    categoryLabel: 'Phật học',
    homepage: 'https://giacngo.vn',
    description: 'Nghiên cứu giáo lý, Thiền tông, Tịnh độ, Mật tông và ứng dụng Phật pháp.',
  },
  {
    id: 'giacngo-phapungdung',
    name: 'Giác Ngộ Online — Phật pháp ứng dụng',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/tuvantamlinh/phatphapungdung-6065.rss',
    directCors: true,
    category: 'phat-hoc',
    categoryLabel: 'Phật học',
    homepage: 'https://giacngo.vn',
    description: 'Phật pháp ứng dụng và tư vấn đời sống tâm linh.',
  },
  {
    id: 'thuvienphatviet',
    name: 'Thư Viện Phật Việt',
    shortName: 'Phật Việt',
    url: 'https://thuvienphatviet.com/feed/',
    directCors: false,
    category: 'phat-hoc',
    categoryLabel: 'Phật học',
    homepage: 'https://thuvienphatviet.com',
    description: 'Kho tàng kinh sách, luận giải, báo chí và tư liệu Phật học Việt Nam.',
  },
  {
    id: 'giacngo-vanhoa',
    name: 'Giác Ngộ Online — Văn hóa',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/vanhoa-140.rss',
    directCors: true,
    category: 'van-hoa',
    categoryLabel: 'Văn hóa',
    homepage: 'https://giacngo.vn',
    description: 'Di sản tự viện, mỹ thuật Phật giáo, thi ca và đời sống văn hóa tâm linh.',
  },
  {
    id: 'giacngo-tuvien',
    name: 'Giác Ngộ Online — Tự viện',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/tuvien-260.rss',
    directCors: true,
    category: 'van-hoa',
    categoryLabel: 'Văn hóa',
    homepage: 'https://giacngo.vn',
    description: 'Danh lam cổ tự và lịch sử tự viện Phật giáo Việt Nam.',
  },
  {
    id: 'giacngo-tuoitre',
    name: 'Giác Ngộ Online — Tuổi trẻ',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/tuoitre-180.rss',
    directCors: true,
    category: 'van-hoa',
    categoryLabel: 'Văn hóa',
    homepage: 'https://giacngo.vn',
    description: 'Nhịp sống tu học, Gia đình Phật tử và thanh niên hướng thiện.',
  },
  {
    id: 'giacngo-tuthien',
    name: 'Giác Ngộ Online — Từ thiện',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/tuthienxahoi-120.rss',
    directCors: true,
    category: 'tu-thien',
    categoryLabel: 'Từ thiện',
    homepage: 'https://giacngo.vn',
    description: 'Hoạt động an sinh xã hội, cứu trợ và phụng sự cộng đồng của Tăng Ni, Phật tử.',
  },
];

const HANDBOOK_SOURCES: ClientHandbookSourceConfig[] = [
  {
    id: 'giacngo-songdao',
    name: 'Giác Ngộ — Sống đạo',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/tuvantamlinh/songdao-2905.rss',
    directCors: true,
    category: 'phat-hoc',
    categoryLabel: 'Sống đạo',
    topic: 'song-dao',
    topicLabel: 'Sống đạo & Tư vấn',
    homepage: 'https://giacngo.vn',
  },
  {
    id: 'giacngo-tuvan',
    name: 'Giác Ngộ — Tư vấn tâm linh',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/tuvantamlinh/tuvan-2000.rss',
    directCors: true,
    category: 'phat-hoc',
    categoryLabel: 'Tư vấn',
    topic: 'song-dao',
    topicLabel: 'Sống đạo & Tư vấn',
    homepage: 'https://giacngo.vn',
  },
  {
    id: 'giacngo-nghile',
    name: 'Giác Ngộ — Nghi lễ Phật giáo',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/media/nghile-3350.rss',
    directCors: true,
    category: 'phat-hoc',
    categoryLabel: 'Nghi lễ',
    topic: 'nghi-le',
    topicLabel: 'Nghi lễ & Tu tập',
    homepage: 'https://giacngo.vn',
  },
  {
    id: 'giacngo-amthuc',
    name: 'Giác Ngộ — Ẩm thực chay',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/media/am-thuc-chay-6062.rss',
    directCors: true,
    category: 'van-hoa',
    categoryLabel: 'Ẩm thực chay',
    topic: 'am-thuc-chay',
    topicLabel: 'Ẩm thực chay',
    homepage: 'https://giacngo.vn',
  },
  {
    id: 'phongthuy-thanglong',
    name: 'Phong Thủy Thăng Long',
    shortName: 'Phong Thủy Thăng Long',
    url: 'https://phongthuythanglong.vn/feed/',
    directCors: false,
    category: 'van-hoa',
    categoryLabel: 'Phong thủy',
    topic: 'phong-thuy',
    topicLabel: 'Phong thủy & Không gian',
    homepage: 'https://phongthuythanglong.vn',
  },
];

const VIDEO_CHANNELS: ClientYoutubeChannel[] = [
  {
    id: 'giacngo-tv',
    channelId: 'UCmwB_rvPVR3lXte0-IGg9Xw',
    name: 'Giác Ngộ TV',
    language: 'vi',
    categoryLabel: 'Tin tức & Pháp thoại',
  },
  {
    id: 'langmai-official',
    channelId: 'UCeKl33GYMxa8FDILxCR3g3Q',
    name: 'Làng Mai Official',
    language: 'vi',
    categoryLabel: 'Thiền & Chánh niệm',
  },
  {
    id: 'thich-phap-hoa',
    channelId: 'UC-UJXify0Aoq77r9ueS2ZkA',
    name: 'Thích Pháp Hòa',
    language: 'vi',
    categoryLabel: 'Pháp thoại & Vấn đáp',
  },
  {
    id: 'chua-hoang-phap',
    channelId: 'UC3rfznsgZx8qmv9PH-hNTeg',
    name: 'Chùa Hoằng Pháp',
    language: 'vi',
    categoryLabel: 'Khóa tu & Hoằng pháp',
  },
  {
    id: 'phatsuonline-tv',
    channelId: 'UC2ITbYbelBw5uIZLgtyyCyw',
    name: 'Phật Sự Online TV',
    language: 'vi',
    categoryLabel: 'Phật sự GHPGVN',
  },
];

const NEWS_CACHE_TTL_MS = 5 * 60 * 1000;
const VIDEO_CACHE_TTL_MS = 60 * 60 * 1000;

let cachedClientNews: { fetchedAt: number; payload: NewsApiResponse } | null = null;
let cachedClientHandbook: { fetchedAt: number; payload: HandbookApiResponse } | null = null;
let cachedClientVideos: { fetchedAt: number; videos: BuddhistVideo[] } | null = null;
const clientArticleHtmlCache = new Map<string, string>();
const clientParsedArticleCache = new Map<string, ArticleReaderResponse>();

function hashId(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(36)}-${(h2 >>> 0).toString(36)}`;
}

function normalizeImageUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const cleaned = url.trim();
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) return null;
  if (cleaned.includes('favicon') || cleaned.includes('150x150')) return null;
  return cleaned;
}

function estimateReadTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.min(12, Math.ceil(words / 45)));
}

function decodeText(html: string): string {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

function stripRelatedLinksAndText(html: string): { text: string; firstImg: string | null } {
  if (!html) return { text: '', firstImg: null };
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const firstImg = doc.querySelector('img')?.getAttribute('src') || null;
  doc.querySelectorAll('ul, script, style').forEach((el) => el.remove());
  const text = (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  return { text, firstImg };
}

function cleanYoastBoilerplate(text: string): string {
  return text
    .replace(/Bài viết\s+.*?\s+đã xuất hiện đầu tiên vào ngày\s+.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDateIso(raw: string | undefined): string {
  if (!raw) return new Date().toISOString();
  const parsed = new Date(raw.replace(' ', 'T').includes('T') && !raw.includes('GMT') && !raw.includes('+') ? `${raw.replace(' ', 'T')}Z` : raw);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

async function fetchTextWithTimeout(url: string, timeoutMs = 9000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

interface Rss2JsonResponse {
  status?: string;
  items?: Array<{
    title?: string;
    pubDate?: string;
    link?: string;
    guid?: string;
    author?: string;
    thumbnail?: string;
    description?: string;
    content?: string;
    enclosure?: { link?: string };
  }>;
}

async function fetchRssViaBridge(rssUrl: string): Promise<
  | { kind: 'json'; data: Rss2JsonResponse }
  | { kind: 'xml'; xml: string }
> {
  try {
    const bridgeUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    const text = await fetchTextWithTimeout(bridgeUrl, 8500);
    const json = JSON.parse(text) as Rss2JsonResponse;
    if (json.status === 'ok' && Array.isArray(json.items)) {
      return { kind: 'json', data: json };
    }
  } catch {
    // Fall through to allorigins XML
  }

  const allOriginsUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`;
  const xml = await fetchTextWithTimeout(allOriginsUrl, 9500);
  return { kind: 'xml', xml };
}

function getXmlChildText(parent: Element, localNames: string[]): string {
  for (const name of localNames) {
    const direct = parent.getElementsByTagName(name)[0];
    if (direct?.textContent) return direct.textContent.trim();
    const shortName = name.includes(':') ? name.split(':')[1] : name;
    const nsNodes = parent.getElementsByTagNameNS('*', shortName);
    if (nsNodes[0]?.textContent) return nsNodes[0].textContent.trim();
  }
  return '';
}

function parseRssItemsFromXml(xmlText: string) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const itemNodes = Array.from(doc.getElementsByTagName('item'));
  return itemNodes.slice(0, 12).map((node) => {
    const title = decodeText(getXmlChildText(node, ['title']));
    const link = getXmlChildText(node, ['link']);
    const descriptionRaw = getXmlChildText(node, ['description']);
    const contentEncoded = getXmlChildText(node, ['content:encoded', 'encoded']);
    const pubDate = getXmlChildText(node, ['pubDate', 'updated']);
    const author = decodeText(getXmlChildText(node, ['dc:creator', 'creator', 'author']));
    const enclosureUrl = node.getElementsByTagName('enclosure')[0]?.getAttribute('url') || '';
    const mediaUrl =
      node.getElementsByTagName('media:content')[0]?.getAttribute('url') ||
      node.getElementsByTagNameNS('*', 'content')[0]?.getAttribute('url') ||
      '';
    const imageTag = getXmlChildText(node, ['image', 'thumb']);

    return {
      title,
      link,
      descriptionRaw,
      contentEncoded,
      pubDate,
      author,
      explicitImage: imageTag || enclosureUrl || mediaUrl,
    };
  });
}

async function fetchNewsSourceClient(
  source: ClientFeedSourceConfig
): Promise<{ articles: NewsArticle[]; status: SourceStatus }> {
  const start = Date.now();
  try {
    const articles: NewsArticle[] = [];

    if (source.directCors) {
      const xml = await fetchTextWithTimeout(source.url, 8500);
      const parsedItems = parseRssItemsFromXml(xml);
      for (const item of parsedItems) {
        if (!item.title || !item.link) continue;
        const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(item.descriptionRaw);
        const { text: encodedText, firstImg: encodedImg } = stripRelatedLinksAndText(item.contentEncoded);
        const summarySource = descText || encodedText;
        const imageUrl = normalizeImageUrl(item.explicitImage || descImg || encodedImg);
        const contentHtml = item.contentEncoded || item.descriptionRaw;

        if (contentHtml) {
          clientArticleHtmlCache.set(item.link, contentHtml);
        }

        articles.push({
          id: `${source.id}-${hashId(item.link)}`,
          title: item.title,
          excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
          link: item.link,
          imageUrl,
          publishedAt: parseDateIso(item.pubDate),
          author: item.author || source.shortName,
          sourceId: source.id,
          sourceName: source.name,
          sourceShortName: source.shortName,
          apiType: 'RSS 2.0',
          language: 'vi',
          category: source.category,
          categoryLabel: source.categoryLabel,
          readTimeMinutes: estimateReadTime(encodedText || descText),
          hasInlineContent: Boolean(item.contentEncoded && item.contentEncoded.length > 240),
        });
      }
    } else {
      const bridged = await fetchRssViaBridge(source.url);
      if (bridged.kind === 'json') {
        for (const item of (bridged.data.items || []).slice(0, 12)) {
          const title = decodeText(item.title || '');
          const link = (item.link || '').trim();
          if (!title || !link) continue;

          const descRaw = item.description || '';
          const contentRaw = item.content || '';
          const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(descRaw);
          const { text: contentText, firstImg: contentImg } = stripRelatedLinksAndText(contentRaw);
          const summarySource = descText || contentText;
          const imageUrl = normalizeImageUrl(
            item.thumbnail || item.enclosure?.link || contentImg || descImg
          );
          const contentHtml = contentRaw || descRaw;
          if (contentHtml) {
            clientArticleHtmlCache.set(link, contentHtml);
          }

          articles.push({
            id: `${source.id}-${hashId(link)}`,
            title,
            excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
            link,
            imageUrl,
            publishedAt: parseDateIso(item.pubDate),
            author: decodeText(item.author || '') || source.shortName,
            sourceId: source.id,
            sourceName: source.name,
            sourceShortName: source.shortName,
            apiType: 'RSS 2.0',
            language: 'vi',
            category: source.category,
            categoryLabel: source.categoryLabel,
            readTimeMinutes: estimateReadTime(contentText || descText),
            hasInlineContent: Boolean(contentRaw && contentRaw.length > 240),
          });
        }
      } else {
        const parsedItems = parseRssItemsFromXml(bridged.xml);
        for (const item of parsedItems) {
          if (!item.title || !item.link) continue;
          const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(item.descriptionRaw);
          const { text: encodedText, firstImg: encodedImg } = stripRelatedLinksAndText(item.contentEncoded);
          const summarySource = descText || encodedText;
          const imageUrl = normalizeImageUrl(item.explicitImage || descImg || encodedImg);
          const contentHtml = item.contentEncoded || item.descriptionRaw;
          if (contentHtml) {
            clientArticleHtmlCache.set(item.link, contentHtml);
          }

          articles.push({
            id: `${source.id}-${hashId(item.link)}`,
            title: item.title,
            excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
            link: item.link,
            imageUrl,
            publishedAt: parseDateIso(item.pubDate),
            author: item.author || source.shortName,
            sourceId: source.id,
            sourceName: source.name,
            sourceShortName: source.shortName,
            apiType: 'RSS 2.0',
            language: 'vi',
            category: source.category,
            categoryLabel: source.categoryLabel,
            readTimeMinutes: estimateReadTime(encodedText || descText),
            hasInlineContent: Boolean(item.contentEncoded && item.contentEncoded.length > 240),
          });
        }
      }
    }

    return {
      articles,
      status: {
        id: source.id,
        name: source.name,
        shortName: source.shortName,
        url: source.url,
        apiType: 'RSS 2.0',
        language: 'vi',
        categoryLabel: source.categoryLabel,
        homepage: source.homepage,
        description: source.description,
        status: 'ok',
        itemCount: articles.length,
        latencyMs: Date.now() - start,
      },
    };
  } catch (err) {
    return {
      articles: [],
      status: {
        id: source.id,
        name: source.name,
        shortName: source.shortName,
        url: source.url,
        apiType: 'RSS 2.0',
        language: 'vi',
        categoryLabel: source.categoryLabel,
        homepage: source.homepage,
        description: source.description,
        status: 'error',
        itemCount: 0,
        latencyMs: Date.now() - start,
        errorMessage: err instanceof Error ? err.message : 'Không thể tải nguồn tin',
      },
    };
  }
}

export async function fetchNewsClientFallback(forceRefresh = false): Promise<NewsApiResponse> {
  if (!forceRefresh && cachedClientNews && Date.now() - cachedClientNews.fetchedAt < NEWS_CACHE_TTL_MS) {
    return cachedClientNews.payload;
  }

  const results = await Promise.all(NEWS_SOURCES.map((src) => fetchNewsSourceClient(src)));
  const seenLinks = new Set<string>();
  const allArticles: NewsArticle[] = [];

  for (const res of results) {
    for (const article of res.articles) {
      if (!seenLinks.has(article.link)) {
        seenLinks.add(article.link);
        allArticles.push(article);
      }
    }
  }

  allArticles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  if (allArticles.length === 0) {
    throw new Error('Không thể tải tin tức từ các nguồn trực tuyến lúc này. Vui lòng thử lại sau ít phút.');
  }

  const payload: NewsApiResponse = {
    fetchedAt: new Date().toISOString(),
    totalCount: allArticles.length,
    articles: allArticles,
    sources: results.map((r) => r.status),
  };

  cachedClientNews = { fetchedAt: Date.now(), payload };
  return payload;
}

async function fetchHandbookSourceClient(source: ClientHandbookSourceConfig): Promise<HandbookArticle[]> {
  try {
    const articles: HandbookArticle[] = [];

    if (source.directCors) {
      const xml = await fetchTextWithTimeout(source.url, 8500);
      const parsedItems = parseRssItemsFromXml(xml);
      for (const item of parsedItems) {
        if (!item.title || !item.link) continue;
        if (item.title.includes('pttl.vn') || item.title.includes('Ra mắt phần mềm')) continue;
        const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(item.descriptionRaw);
        const { text: encodedText, firstImg: encodedImg } = stripRelatedLinksAndText(item.contentEncoded);
        const summarySource = cleanYoastBoilerplate(descText || encodedText);
        const imageUrl = normalizeImageUrl(item.explicitImage || descImg || encodedImg);
        const contentHtml = item.contentEncoded || item.descriptionRaw;
        if (contentHtml) clientArticleHtmlCache.set(item.link, contentHtml);

        articles.push({
          id: `${source.id}-${hashId(item.link)}`,
          title: item.title,
          excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
          link: item.link,
          imageUrl,
          publishedAt: parseDateIso(item.pubDate),
          author: item.author || source.shortName,
          sourceId: source.id,
          sourceName: source.name,
          sourceShortName: source.shortName,
          apiType: 'RSS 2.0',
          language: 'vi',
          category: source.category,
          categoryLabel: source.categoryLabel,
          topic: source.topic,
          topicLabel: source.topicLabel,
          readTimeMinutes: estimateReadTime(encodedText || descText),
          hasInlineContent: Boolean(item.contentEncoded && item.contentEncoded.length > 240),
        });
      }
      return articles;
    }

    const bridged = await fetchRssViaBridge(source.url);
    if (bridged.kind === 'json') {
      for (const item of (bridged.data.items || []).slice(0, 12)) {
        const title = decodeText(item.title || '');
        const link = (item.link || '').trim();
        if (!title || !link) continue;
        if (title.includes('pttl.vn') || title.includes('Ra mắt phần mềm')) continue;
        const descRaw = item.description || '';
        const contentRaw = item.content || '';
        const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(descRaw);
        const { text: contentText, firstImg: contentImg } = stripRelatedLinksAndText(contentRaw);
        const summarySource = cleanYoastBoilerplate(descText || contentText);
        const imageUrl = normalizeImageUrl(item.thumbnail || item.enclosure?.link || contentImg || descImg);
        const contentHtml = contentRaw || descRaw;
        if (contentHtml) clientArticleHtmlCache.set(link, contentHtml);

        articles.push({
          id: `${source.id}-${hashId(link)}`,
          title,
          excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
          link,
          imageUrl,
          publishedAt: parseDateIso(item.pubDate),
          author: decodeText(item.author || '') || source.shortName,
          sourceId: source.id,
          sourceName: source.name,
          sourceShortName: source.shortName,
          apiType: 'RSS 2.0',
          language: 'vi',
          category: source.category,
          categoryLabel: source.categoryLabel,
          topic: source.topic,
          topicLabel: source.topicLabel,
          readTimeMinutes: estimateReadTime(contentText || descText),
          hasInlineContent: Boolean(contentRaw && contentRaw.length > 240),
        });
      }
      return articles;
    }

    const parsedItems = parseRssItemsFromXml(bridged.xml);
    for (const item of parsedItems) {
      if (!item.title || !item.link) continue;
      if (item.title.includes('pttl.vn') || item.title.includes('Ra mắt phần mềm')) continue;
      const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(item.descriptionRaw);
      const { text: encodedText, firstImg: encodedImg } = stripRelatedLinksAndText(item.contentEncoded);
      const summarySource = cleanYoastBoilerplate(descText || encodedText);
      const imageUrl = normalizeImageUrl(item.explicitImage || descImg || encodedImg);
      const contentHtml = item.contentEncoded || item.descriptionRaw;
      if (contentHtml) clientArticleHtmlCache.set(item.link, contentHtml);

      articles.push({
        id: `${source.id}-${hashId(item.link)}`,
        title: item.title,
        excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
        link: item.link,
        imageUrl,
        publishedAt: parseDateIso(item.pubDate),
        author: item.author || source.shortName,
        sourceId: source.id,
        sourceName: source.name,
        sourceShortName: source.shortName,
        apiType: 'RSS 2.0',
        language: 'vi',
        category: source.category,
        categoryLabel: source.categoryLabel,
        topic: source.topic,
        topicLabel: source.topicLabel,
        readTimeMinutes: estimateReadTime(encodedText || descText),
        hasInlineContent: Boolean(item.contentEncoded && item.contentEncoded.length > 240),
      });
    }
    return articles;
  } catch {
    return [];
  }
}

export async function fetchHandbookClientFallback(forceRefresh = false): Promise<HandbookApiResponse> {
  if (!forceRefresh && cachedClientHandbook && Date.now() - cachedClientHandbook.fetchedAt < NEWS_CACHE_TTL_MS * 2) {
    return cachedClientHandbook.payload;
  }

  const results = await Promise.all(HANDBOOK_SOURCES.map((src) => fetchHandbookSourceClient(src)));
  const seenLinks = new Set<string>(HANDBOOK_CURATED_GUIDES.map((g) => g.link));
  const liveItems: HandbookArticle[] = [];

  for (const group of results) {
    for (const item of group) {
      if (!seenLinks.has(item.link)) {
        seenLinks.add(item.link);
        liveItems.push(item);
      }
    }
  }

  liveItems.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  const combined = [...HANDBOOK_CURATED_GUIDES, ...liveItems];

  const payload: HandbookApiResponse = {
    fetchedAt: new Date().toISOString(),
    totalCount: combined.length,
    articles: combined,
  };

  cachedClientHandbook = { fetchedAt: Date.now(), payload };
  return payload;
}

function htmlToReaderBlocksClient(html: string): ReaderBlock[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc
    .querySelectorAll('script, style, iframe, nav, form, .article-comment, .details__social, .details__tags, .related-news')
    .forEach((el) => el.remove());

  const blocks: ReaderBlock[] = [];
  const seenText = new Set<string>();

  doc.querySelectorAll('h2, h3, p, blockquote, figure, img').forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'img') {
      const src = normalizeImageUrl(el.getAttribute('src') || el.getAttribute('data-src'));
      if (src && !blocks.some((b) => b.type === 'image' && b.src === src)) {
        blocks.push({ type: 'image', src, alt: el.getAttribute('alt') || '' });
      }
      return;
    }

    if (tag === 'figure') {
      const img = el.querySelector('img');
      const src = normalizeImageUrl(img?.getAttribute('src') || img?.getAttribute('data-src'));
      const caption = (el.querySelector('figcaption')?.textContent || '').replace(/\s+/g, ' ').trim();
      if (src && !blocks.some((b) => b.type === 'image' && b.src === src)) {
        blocks.push({ type: 'image', src, alt: caption || img?.getAttribute('alt') || '' });
      }
      return;
    }

    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text || text.length < 18 || seenText.has(text)) return;
    seenText.add(text);

    if (tag === 'h2' || tag === 'h3') {
      blocks.push({ type: 'heading', text });
    } else if (tag === 'blockquote') {
      blocks.push({ type: 'quote', text });
    } else if (tag === 'p') {
      blocks.push({ type: 'paragraph', text });
    }
  });

  return blocks.slice(0, 45);
}

export async function fetchArticleClientFallback(targetUrl: string): Promise<ArticleReaderResponse> {
  const cachedParsed = clientParsedArticleCache.get(targetUrl);
  if (cachedParsed) return cachedParsed;

  const cachedHtml = clientArticleHtmlCache.get(targetUrl);
  if (cachedHtml && cachedHtml.length > 350) {
    const inlineBlocks = htmlToReaderBlocksClient(cachedHtml);
    if (inlineBlocks.length >= 2) {
      const res: ArticleReaderResponse = { blocks: inlineBlocks };
      clientParsedArticleCache.set(targetUrl, res);
      return res;
    }
  }

  const parsedUrl = new URL(targetUrl);
  const isGiacNgo = parsedUrl.hostname.includes('giacngo.vn');
  const html = isGiacNgo
    ? await fetchTextWithTimeout(targetUrl, 9000)
    : await fetchTextWithTimeout(`https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`, 9500);

  const doc = new DOMParser().parseFromString(html, 'text/html');
  let blocks: ReaderBlock[] = [];
  let author = '';
  let leadImage = '';

  if (isGiacNgo) {
    const sapo = (doc.querySelector('.sapo, .cms-desc')?.textContent || '').replace(/\s+/g, ' ').trim();
    if (sapo) blocks.push({ type: 'quote', text: sapo });
    author = (doc.querySelector('.article__author')?.textContent || '').replace(/\s+/g, ' ').trim();
    leadImage = normalizeImageUrl(doc.querySelector('.details__img img')?.getAttribute('src')) || '';
    const bodyHtml = doc.querySelector('.cms-body, .details__content')?.innerHTML || '';
    blocks = blocks.concat(htmlToReaderBlocksClient(bodyHtml));
  } else {
    const contentNode = doc.querySelector('.entry-content, .post-content, article .content, main article');
    blocks = htmlToReaderBlocksClient(contentNode?.innerHTML || '');
  }

  const result: ArticleReaderResponse = {
    blocks,
    author: author || undefined,
    leadImage: leadImage || undefined,
  };
  if (blocks.length > 0) {
    clientParsedArticleCache.set(targetUrl, result);
  }
  return result;
}

function extractVideoIdFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const vParam = parsed.searchParams.get('v');
    if (vParam) return vParam;
    const shortsMatch = parsed.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{6,})/);
    if (shortsMatch) return shortsMatch[1];
    const liveMatch = parsed.pathname.match(/\/live\/([a-zA-Z0-9_-]{6,})/);
    if (liveMatch) return liveMatch[1];
  } catch {
    // Ignore malformed url
  }
  return '';
}

function stripDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

async function fetchChannelVideosClient(channel: ClientYoutubeChannel): Promise<BuddhistVideo[]> {
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.channelId}`;
  try {
    const bridged = await fetchRssViaBridge(feedUrl);
    if (bridged.kind === 'json') {
      const videos: BuddhistVideo[] = [];
      for (const item of (bridged.data.items || []).slice(0, 10)) {
        const videoId = extractVideoIdFromUrl(item.link || item.guid || '');
        const title = decodeText(item.title || '');
        if (!videoId || !title) continue;
        const description = decodeText(item.description || item.content || '');
        videos.push({
          id: `yt-${channel.id}-${videoId}`,
          videoId,
          title,
          description: description.slice(0, 320) + (description.length > 320 ? '…' : ''),
          thumbnailUrl: item.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          channelId: channel.channelId,
          channelName: channel.name,
          publishedAt: parseDateIso(item.pubDate),
          publishedLabel: '',
          language: channel.language,
          sourceType: 'YouTube Feed',
          watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        });
      }
      return videos;
    }

    const doc = new DOMParser().parseFromString(bridged.xml, 'text/xml');
    const entries = Array.from(doc.getElementsByTagName('entry'));
    const videos: BuddhistVideo[] = [];
    for (const entry of entries.slice(0, 10)) {
      const videoId =
        entry.getElementsByTagName('yt:videoId')[0]?.textContent?.trim() ||
        entry.getElementsByTagNameNS('*', 'videoId')[0]?.textContent?.trim() ||
        '';
      const title = decodeText(entry.getElementsByTagName('title')[0]?.textContent || '');
      const publishedRaw =
        entry.getElementsByTagName('published')[0]?.textContent?.trim() ||
        entry.getElementsByTagName('updated')[0]?.textContent?.trim() ||
        '';
      const description = decodeText(
        entry.getElementsByTagName('media:description')[0]?.textContent ||
          entry.getElementsByTagNameNS('*', 'description')[0]?.textContent ||
          ''
      );
      if (videoId && title) {
        videos.push({
          id: `yt-${channel.id}-${videoId}`,
          videoId,
          title,
          description: description.slice(0, 320) + (description.length > 320 ? '…' : ''),
          thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          channelId: channel.channelId,
          channelName: channel.name,
          publishedAt: parseDateIso(publishedRaw),
          publishedLabel: '',
          language: channel.language,
          sourceType: 'YouTube Feed',
          watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        });
      }
    }
    return videos;
  } catch {
    return [];
  }
}

export async function fetchVideosClientFallback(
  query = '',
  forceRefresh = false
): Promise<VideosApiResponse> {
  if (!forceRefresh && cachedClientVideos && Date.now() - cachedClientVideos.fetchedAt < VIDEO_CACHE_TTL_MS) {
    const trimmed = query.trim();
    const list = trimmed
      ? cachedClientVideos.videos.filter((v) => {
          const hay = stripDiacritics(`${v.title} ${v.channelName} ${v.description}`);
          const tokens = stripDiacritics(trimmed).split(/\s+/).filter(Boolean);
          return tokens.every((tk) => hay.includes(tk));
        })
      : cachedClientVideos.videos;

    return {
      fetchedAt: new Date(cachedClientVideos.fetchedAt).toISOString(),
      nextRefreshAt: new Date(cachedClientVideos.fetchedAt + VIDEO_CACHE_TTL_MS).toISOString(),
      mode: trimmed ? 'search' : 'channels',
      query: trimmed,
      totalCount: list.length,
      videos: list,
    };
  }

  // Stagger in batches of 2 to avoid rate-limiting public RSS bridge
  const allCollected: BuddhistVideo[] = [];
  for (let i = 0; i < VIDEO_CHANNELS.length; i += 2) {
    const batch = VIDEO_CHANNELS.slice(i, i + 2);
    const batchRes = await Promise.all(batch.map((ch) => fetchChannelVideosClient(ch)));
    for (const group of batchRes) {
      allCollected.push(...group);
    }
    if (i + 2 < VIDEO_CHANNELS.length) {
      await new Promise((r) => setTimeout(r, 250));
    }
  }

  const seen = new Set<string>();
  const deduped: BuddhistVideo[] = [];
  for (const v of allCollected) {
    if (!seen.has(v.videoId)) {
      seen.add(v.videoId);
      deduped.push(v);
    }
  }
  deduped.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const fetchedAt = Date.now();
  if (deduped.length > 0) {
    cachedClientVideos = { fetchedAt, videos: deduped };
  }

  const trimmed = query.trim();
  const filtered = trimmed
    ? deduped.filter((v) => {
        const hay = stripDiacritics(`${v.title} ${v.channelName} ${v.description}`);
        const tokens = stripDiacritics(trimmed).split(/\s+/).filter(Boolean);
        return tokens.every((tk) => hay.includes(tk));
      })
    : deduped;

  return {
    fetchedAt: new Date(fetchedAt).toISOString(),
    nextRefreshAt: new Date(fetchedAt + VIDEO_CACHE_TTL_MS).toISOString(),
    mode: trimmed ? 'search' : 'channels',
    query: trimmed,
    totalCount: filtered.length,
    videos: filtered,
  };
}
