import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLParser } from 'fast-xml-parser';
import * as cheerio from 'cheerio';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface FeedSourceConfig {
  id: string;
  name: string;
  shortName: string;
  url: string;
  apiType: 'RSS 2.0' | 'WP REST JSON';
  language: 'vi';
  category: 'thoi-su' | 'phat-hoc' | 'van-hoa' | 'tu-thien';
  categoryLabel: string;
  homepage: string;
  description: string;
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
  category: 'thoi-su' | 'phat-hoc' | 'van-hoa' | 'tu-thien';
  categoryLabel: string;
  readTimeMinutes: number;
  contentHtml?: string;
  hasInlineContent?: boolean;
}

export interface SourceStatus {
  id: string;
  name: string;
  shortName: string;
  url: string;
  apiType: 'RSS 2.0' | 'WP REST JSON';
  language: 'vi';
  categoryLabel: string;
  homepage: string;
  description: string;
  status: 'ok' | 'error';
  itemCount: number;
  latencyMs: number;
  errorMessage?: string;
}

export interface ReaderBlock {
  type: 'paragraph' | 'heading' | 'quote' | 'image';
  text?: string;
  src?: string;
  alt?: string;
}

const FEED_SOURCES: FeedSourceConfig[] = [
  {
    id: 'giacngo-thoisu',
    name: 'Giác Ngộ Online — Thời sự',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/thoisu-110.rss',
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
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
    apiType: 'RSS 2.0',
    language: 'vi',
    category: 'tu-thien',
    categoryLabel: 'Từ thiện',
    homepage: 'https://giacngo.vn',
    description: 'Hoạt động an sinh xã hội, cứu trợ và phụng sự cộng đồng của Tăng Ni, Phật tử.',
  },
];

const ALLOWED_ARTICLE_HOSTS = new Set([
  'giacngo.vn',
  'www.giacngo.vn',
  'thuvienphatviet.com',
  'www.thuvienphatviet.com',
  'phatgiao.vn',
  'www.phatgiao.vn',
  'phongthuythanglong.vn',
  'www.phongthuythanglong.vn',
]);

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  trimValues: true,
});

interface CacheEntry {
  fetchedAt: number;
  articles: NewsArticle[];
  sources: SourceStatus[];
}

const CACHE_TTL_MS = 5 * 60 * 1000;
let newsCache: CacheEntry | null = null;
const articleCache = new Map<string, { fetchedAt: number; blocks: ReaderBlock[]; fullTitle?: string; author?: string; leadImage?: string }>();

function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  const $ = cheerio.load(`<div>${input}</div>`);
  return $('div').text().replace(/\s+/g, ' ').trim();
}

function stripRelatedLinksAndText(html: string): { text: string; firstImg: string | null } {
  if (!html) return { text: '', firstImg: null };
  const $ = cheerio.load(html);
  const firstImg = $('img').first().attr('src') || null;
  $('ul').remove();
  $('script, style').remove();
  const text = $.text().replace(/\s+/g, ' ').trim();
  return { text, firstImg };
}

function estimateReadTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.min(12, Math.ceil(words / 45)));
}

function normalizeImageUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const cleaned = url.trim();
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) return null;
  if (cleaned.includes('favicon') || cleaned.includes('150x150')) return null;
  return cleaned;
}

function extractTextField(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && '#text' in val) {
    const inner = (val as { '#text'?: unknown })['#text'];
    return typeof inner === 'string' ? inner : '';
  }
  return '';
}

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LienHoaNewsAggregator/1.0)',
        Accept: 'application/rss+xml, application/xml, application/json, text/html, */*',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSingleSource(source: FeedSourceConfig): Promise<{ articles: NewsArticle[]; status: SourceStatus }> {
  const start = Date.now();
  try {
    const res = await fetchWithTimeout(source.url, 8500);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const articles: NewsArticle[] = [];

    if (source.apiType === 'WP REST JSON') {
      const posts = (await res.json()) as Array<Record<string, unknown>>;
      if (Array.isArray(posts)) {
        for (const post of posts.slice(0, 10)) {
          const titleObj = post.title as { rendered?: string } | undefined;
          const excerptObj = post.excerpt as { rendered?: string } | undefined;
          const contentObj = post.content as { rendered?: string } | undefined;
          const embedded = post._embedded as {
            author?: Array<{ name?: string }>;
            'wp:featuredmedia'?: Array<{ source_url?: string }>;
          } | undefined;

          const title = decodeHtmlEntities(titleObj?.rendered || '');
          const { text: excerptText, firstImg: contentImg } = stripRelatedLinksAndText(excerptObj?.rendered || '');
          const { text: fullBodyText, firstImg: bodyImg } = stripRelatedLinksAndText(contentObj?.rendered || '');
          const featuredImg = embedded?.['wp:featuredmedia']?.[0]?.source_url || null;
          const imageUrl = normalizeImageUrl(featuredImg || bodyImg || contentImg);
          const link = typeof post.link === 'string' ? post.link : source.homepage;
          const author = embedded?.author?.[0]?.name || source.shortName;
          const publishedAt =
            typeof post.date_gmt === 'string'
              ? new Date(`${post.date_gmt}Z`).toISOString()
              : typeof post.date === 'string'
                ? new Date(post.date).toISOString()
                : new Date().toISOString();

          if (title && link) {
            articles.push({
              id: `${source.id}-${String(post.id || link)}`,
              title,
              excerpt: excerptText.slice(0, 260) + (excerptText.length > 260 ? '…' : ''),
              link,
              imageUrl,
              publishedAt,
              author,
              sourceId: source.id,
              sourceName: source.name,
              sourceShortName: source.shortName,
              apiType: source.apiType,
              language: source.language,
              category: source.category,
              categoryLabel: source.categoryLabel,
              readTimeMinutes: estimateReadTime(fullBodyText || excerptText),
              contentHtml: contentObj?.rendered || '',
            });
          }
        }
      }
    } else {
      const xmlText = await res.text();
      const parsed = xmlParser.parse(xmlText) as {
        rss?: { channel?: { item?: unknown } };
      };
      const rawItems = parsed?.rss?.channel?.item;
      const items = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];

      for (const item of items.slice(0, 12)) {
        const record = item as Record<string, unknown>;
        const title = decodeHtmlEntities(extractTextField(record.title));
        const link = extractTextField(record.link);
        const descriptionRaw = extractTextField(record.description);
        const contentEncoded = extractTextField(record['content:encoded']);
        const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(descriptionRaw);
        const { text: encodedText, firstImg: encodedImg } = stripRelatedLinksAndText(contentEncoded);

        const enclosure = record.enclosure as { '@_url'?: string } | undefined;
        const mediaContent = record['media:content'] as { '@_url'?: string } | undefined;
        const explicitImage =
          extractTextField(record.image) ||
          extractTextField(record.thumb) ||
          enclosure?.['@_url'] ||
          mediaContent?.['@_url'] ||
          descImg ||
          encodedImg;

        const imageUrl = normalizeImageUrl(explicitImage);
        const pubDateRaw = extractTextField(record.pubDate) || extractTextField(record.updated);
        const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
        const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();
        const author = decodeHtmlEntities(extractTextField(record['dc:creator'])) || source.shortName;

        const summarySource = descText || encodedText;
        if (title && link) {
          const linkHash = createHash('sha256').update(link).digest('base64url').slice(0, 16);
          articles.push({
            id: `${source.id}-${linkHash}`,
            title,
            excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
            link,
            imageUrl,
            publishedAt,
            author,
            sourceId: source.id,
            sourceName: source.name,
            sourceShortName: source.shortName,
            apiType: source.apiType,
            language: source.language,
            category: source.category,
            categoryLabel: source.categoryLabel,
            readTimeMinutes: estimateReadTime(encodedText || descText),
            contentHtml: contentEncoded || descriptionRaw,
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
        apiType: source.apiType,
        language: source.language,
        categoryLabel: source.categoryLabel,
        homepage: source.homepage,
        description: source.description,
        status: 'ok',
        itemCount: articles.length,
        latencyMs: Date.now() - start,
      },
    };
  } catch (error) {
    return {
      articles: [],
      status: {
        id: source.id,
        name: source.name,
        shortName: source.shortName,
        url: source.url,
        apiType: source.apiType,
        language: source.language,
        categoryLabel: source.categoryLabel,
        homepage: source.homepage,
        description: source.description,
        status: 'error',
        itemCount: 0,
        latencyMs: Date.now() - start,
        errorMessage: error instanceof Error ? error.message : 'Không thể kết nối nguồn tin',
      },
    };
  }
}

async function aggregateAllNews(forceRefresh = false): Promise<CacheEntry> {
  if (!forceRefresh && newsCache && Date.now() - newsCache.fetchedAt < CACHE_TTL_MS) {
    return newsCache;
  }

  const results = await Promise.all(FEED_SOURCES.map((source) => fetchSingleSource(source)));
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

  const entry: CacheEntry = {
    fetchedAt: Date.now(),
    articles: allArticles,
    sources: results.map((r) => r.status),
  };

  if (allArticles.length > 0) {
    newsCache = entry;
  }

  return entry;
}

export type HandbookTopic = 'phong-thuy' | 'nghi-le' | 'song-dao' | 'am-thuc-chay';

export interface HandbookFeedConfig {
  id: string;
  name: string;
  shortName: string;
  url: string;
  category: 'phat-hoc' | 'van-hoa';
  categoryLabel: string;
  topic: HandbookTopic;
  topicLabel: string;
  homepage: string;
}

export interface HandbookArticle extends NewsArticle {
  topic: HandbookTopic;
  topicLabel: string;
  inlineBlocks?: ReaderBlock[];
}

const HANDBOOK_FEED_SOURCES: HandbookFeedConfig[] = [
  {
    id: 'giacngo-songdao',
    name: 'Giác Ngộ — Sống đạo',
    shortName: 'Giác Ngộ',
    url: 'https://giacngo.vn/rss/tuvantamlinh/songdao-2905.rss',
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
    category: 'van-hoa',
    categoryLabel: 'Phong thủy',
    topic: 'phong-thuy',
    topicLabel: 'Phong thủy & Không gian',
    homepage: 'https://phongthuythanglong.vn',
  },
];

const HANDBOOK_CURATED_GUIDES: HandbookArticle[] = [
  {
    id: 'guide-ban-tho-phat-tai-gia',
    title: 'Cách bài trí bàn thờ Phật tại gia trang nghiêm, đúng tinh thần Thiền môn',
    excerpt:
      'Nguyên tắc chọn vị trí thanh tịnh, hướng đặt bàn thờ, sắp xếp tôn tượng, bát hương, bình hoa và đèn nến sao cho hài hòa giữa nghi lễ Phật giáo truyền thống và không gian sống hiện đại.',
    link: '#guide-ban-tho-phat-tai-gia',
    imageUrl: '/src/assets/images/lotus_temple_dawn_1796379409577.jpg',
    publishedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    author: 'Ban Biên Tập Liên Hoa',
    sourceId: 'cam-nang-lien-hoa',
    sourceName: 'Cẩm Nang Liên Hoa',
    sourceShortName: 'Cẩm Nang',
    apiType: 'RSS 2.0',
    language: 'vi',
    category: 'phat-hoc',
    categoryLabel: 'Phong thủy & Bàn thờ',
    topic: 'phong-thuy',
    topicLabel: 'Phong thủy & Không gian',
    readTimeMinutes: 5,
    hasInlineContent: true,
    inlineBlocks: [
      {
        type: 'quote',
        text: 'Thờ Phật tại gia trước hết là để nhắc nhở tự tâm quay về nương tựa Tam Bảo, giữ gìn nếp sống tỉnh thức, hiếu hạnh và hòa thuận trong gia đình.',
      },
      {
        type: 'heading',
        text: '1. Chọn vị trí và hướng đặt bàn thờ thanh tịnh',
      },
      {
        type: 'paragraph',
        text: 'Trong nhà ở truyền thống lẫn căn hộ chung cư hiện đại, bàn thờ Phật nên đặt ở tầng cao nhất hoặc gian chính trang trọng, thông thoáng, tránh đối diện trực tiếp với phòng vệ sinh, nhà bếp hay khu vực phơi phóng. Lưng bàn thờ cần tựa vào bức tường vững chãi, không tựa vào vách kính hoặc khoảng trống cầu thang.',
      },
      {
        type: 'paragraph',
        text: 'Theo tinh thần Phật giáo, chư Phật hiện diện khắp mười phương nên điều cốt yếu nhất vẫn là sự thanh sạch và lòng thành kính. Nếu kết hợp cân nhắc phong thủy Á Đông, gia chủ thường ưu tiên quay mặt bàn thờ ra hướng đón ánh sáng tự nhiên dịu nhẹ, tránh gió lùa trực tiếp làm tắt nến hoặc bay tàn hương.',
      },
      {
        type: 'heading',
        text: '2. Phân biệt bàn thờ Phật và bàn thờ gia tiên',
      },
      {
        type: 'paragraph',
        text: 'Khi thiết lập không gian thờ tự chung một phòng, bàn thờ Phật luôn đặt ở vị trí cao hơn bàn thờ gia tiên (bằng kệ nhị cấp hoặc hai bàn thờ tách biệt). Không đặt chung tượng Phật ngang hàng với di ảnh tổ tiên hay các linh vật phong thủy khác.',
      },
      {
        type: 'heading',
        text: '3. Các vật phẩm cúng dường tối giản mà trang nghiêm',
      },
      {
        type: 'paragraph',
        text: 'Trên bàn thờ Phật chỉ cần đủ bộ cơ bản: tôn tượng hoặc tranh Phật chính giữa, một bát hương sạch (không cần nhiều bát hương), một bình hoa tươi bên phải, đĩa trái cây sạch bên trái, một hoặc ba chén nước tịnh thủy và đôi đèn dầu hoặc đèn nến ánh sáng ấm.',
      },
      {
        type: 'paragraph',
        text: 'Hoa dâng Phật nên chọn hoa sen, hoa huệ, hoa cúc vàng hoặc hoa mẫu đơn còn tươi tắn; lễ vật cúng dường tuyệt đối chỉ dùng hương đăng trà quả chay tịnh, không bày đồ mặn hay vàng mã lên bàn thờ Phật.',
      },
    ],
  },
  {
    id: 'guide-phong-thuy-khong-gian-thien',
    title: 'Phong thủy phòng thiền và sự cân bằng Ngũ hành trong ngôi nhà Việt',
    excerpt:
      'Ứng dụng nguyên lý tàng phong tụ khí, ánh sáng tự nhiên, vật liệu gỗ - đá - gốm và thanh âm tĩnh tại để kiến tạo góc tu tập an lành giúp giảm căng thẳng trong sinh hoạt hằng ngày.',
    link: '#guide-phong-thuy-khong-gian-thien',
    imageUrl: '/src/assets/images/zen_moss_garden_1796379411095.jpg',
    publishedAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    author: 'Ban Biên Tập Liên Hoa',
    sourceId: 'cam-nang-lien-hoa',
    sourceName: 'Cẩm Nang Liên Hoa',
    sourceShortName: 'Cẩm Nang',
    apiType: 'RSS 2.0',
    language: 'vi',
    category: 'van-hoa',
    categoryLabel: 'Phong thủy',
    topic: 'phong-thuy',
    topicLabel: 'Phong thủy & Không gian',
    readTimeMinutes: 5,
    hasInlineContent: true,
    inlineBlocks: [
      {
        type: 'quote',
        text: 'Một không gian sống hài hòa không nằm ở việc trưng bày nhiều vật phẩm cầu kỳ, mà ở luồng khí lưu thông êm dịu, ánh sáng vừa đủ và tâm thế an trú của người ở.',
      },
      {
        type: 'heading',
        text: '1. Nguyên tắc lưu thông khí và ánh sáng dịu',
      },
      {
        type: 'paragraph',
        text: 'Góc thiền định hoặc phòng đọc kinh nên tránh luồng gió thổi thẳng vào lưng và tránh ánh nắng gắt chiếu trực tiếp gây chói mắt. Ánh sáng lý tưởng là nguồn sáng gián tiếp qua rèm vải thô, kết hợp đèn bàn ánh vàng ấm khoảng 2700K–3000K vào buổi tối.',
      },
      {
        type: 'heading',
        text: '2. Điều hòa Ngũ hành qua vật liệu tự nhiên',
      },
      {
        type: 'paragraph',
        text: 'Trong phong thủy học cổ truyền, sự cân bằng giữa Mộc (gỗ, cây xanh nhỏ), Hỏa (ánh đèn ấm, nến sáp ong), Thổ (gốm sứ, đá tự nhiên), Kim (chuông đồng, khánh nhỏ) và Thủy (bình nước sạch hoặc tiểu cảnh nước tĩnh) giúp tổng thể căn phòng mang sắc thái quân bình và thư thái.',
      },
      {
        type: 'paragraph',
        text: 'Hạn chế đặt thiết bị điện tử phát sóng mạnh, gương lớn soi thẳng vào chỗ ngồi tọa thiền hoặc vật dụng bừa bộn trong tầm mắt. Sự gọn gàng bên ngoài chính là trợ duyên thiết thực cho sự lắng đọng bên trong.',
      },
    ],
  },
  {
    id: 'guide-xem-ngay-tot-theo-tinh-than-phat-giao',
    title: 'Hiểu đúng về xem ngày tốt, giờ Hoàng Đạo và hướng nhà trong đạo Phật',
    excerpt:
      'Làm sao dung hòa nét đẹp văn hóa lịch pháp truyền thống của người Việt với chánh kiến nhân quả, không rơi vào mê tín hay lo âu thái quá khi chọn ngày khởi sự?',
    link: '#guide-xem-ngay-tot-theo-tinh-than-phat-giao',
    imageUrl: '/src/assets/images/ancient_sutra_manuscript_1796379409227.jpg',
    publishedAt: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
    author: 'Ban Biên Tập Liên Hoa',
    sourceId: 'cam-nang-lien-hoa',
    sourceName: 'Cẩm Nang Liên Hoa',
    sourceShortName: 'Cẩm Nang',
    apiType: 'RSS 2.0',
    language: 'vi',
    category: 'phat-hoc',
    categoryLabel: 'Phong thủy & Lịch pháp',
    topic: 'phong-thuy',
    topicLabel: 'Phong thủy & Không gian',
    readTimeMinutes: 6,
    hasInlineContent: true,
    inlineBlocks: [
      {
        type: 'quote',
        text: 'Ngày lành tháng tốt thực sự bắt nguồn từ tâm lành, lời nói hòa ái và sự chuẩn bị chu đáo cho việc thiện lành sắp khởi sự.',
      },
      {
        type: 'heading',
        text: '1. Ý nghĩa văn hóa của Âm lịch, Can Chi và Trực Kiến Trừ',
      },
      {
        type: 'paragraph',
        text: 'Lịch Âm - Dương truyền thống của người Việt phản ánh chu kỳ vận hành của Mặt Trăng, Mặt Trời và hai mươi bốn Tiết Khí trong năm, vốn gắn liền với đời sống nông nghiệp và nếp sinh hoạt cộng đồng. Việc tra cứu ngày Hoàng Đạo hay các Trực tốt giúp gia đình chọn được thời điểm thuận tiện, tâm lý an ổn và mọi thành viên dễ đồng thuận sum họp.',
      },
      {
        type: 'heading',
        text: '2. Quan điểm Phật giáo về "Nhật nhật thị hảo nhật"',
      },
      {
        type: 'paragraph',
        text: 'Trong Kinh Tương Ưng Bộ và truyền thống Thiền tông có câu "Ngày nào cũng là ngày tốt" nếu con người biết sống chánh niệm, giữ giới và hành thiện. Vì vậy, người Phật tử xem ngày lành không để sợ hãi ngày xấu hay lệ thuộc vào bói toán, mà để nhắc mình sắp xếp công việc chu toàn, tránh hấp tấp và khởi tâm thanh tịnh trước các sự kiện trọng đại như nhập trạch, cưới hỏi hay cầu an.',
      },
    ],
  },
  {
    id: 'guide-y-nghia-ngay-trai-ram-mung-mot',
    title: 'Ý nghĩa các ngày Thập Trai, Rằm, Mùng 1 và ngày Vía chư Phật trong năm',
    excerpt:
      'Tổng hợp ý nghĩa tu tập của lịch ăn chay kỳ (Nhị trai, Tứ trai, Thập trai) và những mốc lễ vía quan trọng như Phật Đản, Vu Lan, Thành Đạo và các ngày vía Bồ-tát Quán Thế Âm.',
    link: '#guide-y-nghia-ngay-trai-ram-mung-mot',
    imageUrl: '/src/assets/images/bronze_temple_bell_1796379410787.jpg',
    publishedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    author: 'Ban Biên Tập Liên Hoa',
    sourceId: 'cam-nang-lien-hoa',
    sourceName: 'Cẩm Nang Liên Hoa',
    sourceShortName: 'Cẩm Nang',
    apiType: 'RSS 2.0',
    language: 'vi',
    category: 'phat-hoc',
    categoryLabel: 'Nghi lễ',
    topic: 'nghi-le',
    topicLabel: 'Nghi lễ & Tu tập',
    readTimeMinutes: 5,
    hasInlineContent: true,
    inlineBlocks: [
      {
        type: 'quote',
        text: 'Ăn chay và giữ giới vào ngày Sóc (Mùng 1), ngày Vọng (Rằm) là dịp tạm dừng nhịp sống vội vã để nuôi dưỡng lòng từ bi và sự tỉnh thức.',
      },
      {
        type: 'heading',
        text: '1. Lịch ăn chay kỳ phổ biến của Phật tử tại gia',
      },
      {
        type: 'paragraph',
        text: 'Tùy điều kiện gia đình và sức khỏe, người tại gia thường phát nguyện theo lịch Nhị trai (Mùng 1 và 15 Âm lịch), Tứ trai (Mùng 1, 14, 15, 30 hoặc 29 tháng thiếu), Lục trai (thêm Mùng 8, 23) hoặc Thập trai (Mùng 1, 8, 14, 15, 18, 23, 24, 28, 29, 30 Âm lịch).',
      },
      {
        type: 'heading',
        text: '2. Những ngày lễ lớn và ngày Vía tiêu biểu',
      },
      {
        type: 'paragraph',
        text: 'Trong năm Âm lịch Việt Nam có ba đại lễ trọng đại: Rằm tháng Tư kỷ niệm Đức Phật đản sanh (Vesak), Rằm tháng Bảy mùa Vu Lan báo hiếu, và mùng 8 tháng Chạp kỷ niệm Đức Phật thành đạo. Bên cạnh đó còn có ba ngày vía Bồ-tát Quán Thế Âm (19/2, 19/6, 19/9), vía Phật A Di Đà (17/11) và vía Phật Di Lặc (Mùng 1 Tết).',
      },
    ],
  },
  {
    id: 'guide-nghi-thuc-tung-kinh-sam-hoi-tai-gia',
    title: 'Nghi thức tụng kinh, niệm Phật và sám hối tại gia cho người mới bắt đầu',
    excerpt:
      'Hướng dẫn trình tự hành trì ngắn gọn mỗi sáng hoặc tối khoảng 15–20 phút giúp người bận rộn duy trì nếp tu tập đều đặn, trang nghiêm và nhẹ nhàng.',
    link: '#guide-nghi-thuc-tung-kinh-sam-hoi-tai-gia',
    imageUrl: '/src/assets/images/lotus_temple_dawn_1796379409577.jpg',
    publishedAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    author: 'Ban Biên Tập Liên Hoa',
    sourceId: 'cam-nang-lien-hoa',
    sourceName: 'Cẩm Nang Liên Hoa',
    sourceShortName: 'Cẩm Nang',
    apiType: 'RSS 2.0',
    language: 'vi',
    category: 'phat-hoc',
    categoryLabel: 'Nghi lễ',
    topic: 'nghi-le',
    topicLabel: 'Nghi lễ & Tu tập',
    readTimeMinutes: 4,
    hasInlineContent: true,
    inlineBlocks: [
      {
        type: 'heading',
        text: '1. Chuẩn bị thân tâm và thời khóa cố định',
      },
      {
        type: 'paragraph',
        text: 'Trước giờ tụng kinh, hãy rửa tay sạch sẽ, mặc áo tràng hoặc trang phục kín đáo, gọn gàng. Thắp một nén hương thơm dịu (hoặc dùng hương trầm tự nhiên), giữ không gian yên tĩnh để tâm lắng xuống trước khi bắt đầu.',
      },
      {
        type: 'heading',
        text: '2. Trình tự hành trì cơ bản',
      },
      {
        type: 'paragraph',
        text: 'Thời khóa tại gia có thể thực hiện theo bốn bước giản dị: Niệm hương đảnh lễ Tam Bảo — Tụng một thời kinh ngắn hoặc trì danh hiệu Phật với âm lượng vừa đủ nghe — Ngồi tĩnh lặng quán hơi thở từ 5 đến 10 phút — Hồi hướng công đức và phát nguyện làm việc thiện trong ngày.',
      },
    ],
  },
];

interface HandbookCacheEntry {
  fetchedAt: number;
  articles: HandbookArticle[];
}

let handbookCache: HandbookCacheEntry | null = null;

function cleanYoastBoilerplate(text: string): string {
  return text
    .replace(/Bài viết\s+.*?\s+đã xuất hiện đầu tiên vào ngày\s+.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchHandbookSource(source: HandbookFeedConfig): Promise<HandbookArticle[]> {
  try {
    const res = await fetchWithTimeout(source.url, 8500);
    if (!res.ok) return [];
    const xmlText = await res.text();
    const parsed = xmlParser.parse(xmlText) as {
      rss?: { channel?: { item?: unknown } };
    };
    const rawItems = parsed?.rss?.channel?.item;
    const items = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];
    const articles: HandbookArticle[] = [];

    for (const item of items.slice(0, 12)) {
      const record = item as Record<string, unknown>;
      const title = decodeHtmlEntities(extractTextField(record.title));
      const link = extractTextField(record.link);
      if (!title || !link) continue;
      if (title.includes('pttl.vn') || title.includes('Ra mắt phần mềm')) continue;

      const descriptionRaw = extractTextField(record.description);
      const contentEncoded = extractTextField(record['content:encoded']);
      const { text: descText, firstImg: descImg } = stripRelatedLinksAndText(descriptionRaw);
      const { text: encodedText, firstImg: encodedImg } = stripRelatedLinksAndText(contentEncoded);

      const enclosure = record.enclosure as { '@_url'?: string } | undefined;
      const mediaContent = record['media:content'] as { '@_url'?: string } | undefined;
      const explicitImage =
        extractTextField(record.image) ||
        extractTextField(record.thumb) ||
        enclosure?.['@_url'] ||
        mediaContent?.['@_url'] ||
        descImg ||
        encodedImg;

      const imageUrl = normalizeImageUrl(explicitImage);
      const pubDateRaw = extractTextField(record.pubDate) || extractTextField(record.updated);
      const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();
      const author = decodeHtmlEntities(extractTextField(record['dc:creator'])) || source.shortName;
      const summarySource = cleanYoastBoilerplate(descText || encodedText);

      const linkHash = createHash('sha256').update(link).digest('base64url').slice(0, 16);
      articles.push({
        id: `${source.id}-${linkHash}`,
        title,
        excerpt: summarySource.slice(0, 260) + (summarySource.length > 260 ? '…' : ''),
        link,
        imageUrl,
        publishedAt,
        author,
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
        hasInlineContent: Boolean(contentEncoded && contentEncoded.length > 240),
        contentHtml: contentEncoded || descriptionRaw,
      });
    }

    return articles;
  } catch {
    return [];
  }
}

async function aggregateHandbook(forceRefresh = false): Promise<HandbookCacheEntry> {
  if (!forceRefresh && handbookCache && Date.now() - handbookCache.fetchedAt < CACHE_TTL_MS * 2) {
    return handbookCache;
  }

  const results = await Promise.all(HANDBOOK_FEED_SOURCES.map((src) => fetchHandbookSource(src)));
  const seenLinks = new Set<string>();
  const combined: HandbookArticle[] = [...HANDBOOK_CURATED_GUIDES];
  for (const g of HANDBOOK_CURATED_GUIDES) {
    seenLinks.add(g.link);
  }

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

  // Interleave curated guides & live articles cleanly so Phong thủy and Nghi lễ stay visible upfront
  const entry: HandbookCacheEntry = {
    fetchedAt: Date.now(),
    articles: [...combined, ...liveItems],
  };

  handbookCache = entry;
  return entry;
}

function htmlToReaderBlocks(html: string): ReaderBlock[] {
  const $ = cheerio.load(html);
  $('script, style, iframe, nav, form, .article-comment, .details__social, .details__tags, .related-news').remove();

  const blocks: ReaderBlock[] = [];
  const seenText = new Set<string>();

  $('h2, h3, p, blockquote, figure, img').each((_, el) => {
    const tag = el.tagName?.toLowerCase();
    if (tag === 'img') {
      const src = normalizeImageUrl($(el).attr('src') || $(el).attr('data-src'));
      if (src && !blocks.some((b) => b.type === 'image' && b.src === src)) {
        blocks.push({
          type: 'image',
          src,
          alt: $(el).attr('alt') || '',
        });
      }
      return;
    }

    if (tag === 'figure') {
      const img = $(el).find('img').first();
      const src = normalizeImageUrl(img.attr('src') || img.attr('data-src'));
      const caption = $(el).find('figcaption').text().replace(/\s+/g, ' ').trim();
      if (src && !blocks.some((b) => b.type === 'image' && b.src === src)) {
        blocks.push({
          type: 'image',
          src,
          alt: caption || img.attr('alt') || '',
        });
      }
      return;
    }

    const text = $(el).text().replace(/\s+/g, ' ').trim();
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

async function fetchFullArticleContent(targetUrl: string) {
  const cached = articleCache.get(targetUrl);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS * 3) {
    return cached;
  }

  const parsedUrl = new URL(targetUrl);
  if (!ALLOWED_ARTICLE_HOSTS.has(parsedUrl.hostname)) {
    throw new Error('Nguồn bài viết không nằm trong danh sách cho phép');
  }

  const res = await fetchWithTimeout(targetUrl, 8500);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  let blocks: ReaderBlock[] = [];
  let author = '';
  let leadImage = '';

  if (parsedUrl.hostname.includes('giacngo.vn')) {
    const sapo = $('.sapo, .cms-desc').first().text().replace(/\s+/g, ' ').trim();
    if (sapo) {
      blocks.push({ type: 'quote', text: sapo });
    }
    author = $('.article__author').first().text().replace(/\s+/g, ' ').trim();
    leadImage = normalizeImageUrl($('.details__img img').first().attr('src')) || '';
    const bodyHtml = $('.cms-body, .details__content').first().html() || '';
    blocks = blocks.concat(htmlToReaderBlocks(bodyHtml));
  } else {
    const contentNode =
      $('.entry-content, .post-content, article .content, main article').first();
    const bodyHtml = contentNode.html() || '';
    blocks = htmlToReaderBlocks(bodyHtml);
  }

  const result = {
    fetchedAt: Date.now(),
    blocks,
    author: author || undefined,
    leadImage: leadImage || undefined,
  };
  articleCache.set(targetUrl, result);
  return result;
}

export interface YoutubeChannelConfig {
  id: string;
  channelId: string;
  name: string;
  language: 'vi' | 'en';
  categoryLabel: string;
  description: string;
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

const YOUTUBE_CHANNELS: YoutubeChannelConfig[] = [
  {
    id: 'giacngo-tv',
    channelId: 'UCmwB_rvPVR3lXte0-IGg9Xw',
    name: 'Giác Ngộ TV',
    language: 'vi',
    categoryLabel: 'Tin tức & Pháp thoại',
    description: 'Kênh truyền hình chính thức của Báo Giác Ngộ — thời sự Phật giáo và pháp thoại chư tôn đức.',
  },
  {
    id: 'langmai-official',
    channelId: 'UCeKl33GYMxa8FDILxCR3g3Q',
    name: 'Làng Mai Official',
    language: 'vi',
    categoryLabel: 'Thiền & Chánh niệm',
    description: 'Pháp thoại của Thiền sư Thích Nhất Hạnh và sinh hoạt thực tập chánh niệm Tăng thân Làng Mai.',
  },
  {
    id: 'thich-phap-hoa',
    channelId: 'UC-UJXify0Aoq77r9ueS2ZkA',
    name: 'Thích Pháp Hòa',
    language: 'vi',
    categoryLabel: 'Pháp thoại & Vấn đáp',
    description: 'Các bài giảng Phật pháp ứng dụng đời sống và giải đáp thắc mắc tu học.',
  },
  {
    id: 'chua-hoang-phap',
    channelId: 'UC3rfznsgZx8qmv9PH-hNTeg',
    name: 'Chùa Hoằng Pháp',
    language: 'vi',
    categoryLabel: 'Khóa tu & Hoằng pháp',
    description: 'Chương trình Ánh sáng Phật pháp, Khóa tu Phật thất và văn nghệ Phật giáo.',
  },
  {
    id: 'phatsuonline-tv',
    channelId: 'UC2ITbYbelBw5uIZLgtyyCyw',
    name: 'Phật Sự Online TV',
    language: 'vi',
    categoryLabel: 'Phật sự GHPGVN',
    description: 'Tin tức Phật sự các tỉnh thành, lễ hội và sự kiện Giáo hội Phật giáo Việt Nam.',
  },
];

const VIDEO_CACHE_TTL_MS = 60 * 60 * 1000;

const SUPPLEMENT_YOUTUBE_QUERIES: Array<{ query: string; language: 'vi' }> = [
  { query: 'pháp thoại phật giáo mới nhất', language: 'vi' },
  { query: 'kinh tụng thiền định phật giáo', language: 'vi' },
  { query: 'thời sự phật giáo việt nam', language: 'vi' },
];

interface VideoCacheEntry {
  fetchedAt: number;
  videos: BuddhistVideo[];
  channels: VideoChannelStatus[];
}

let videoCache: VideoCacheEntry | null = null;
const videoSearchCache = new Map<string, { fetchedAt: number; videos: BuddhistVideo[] }>();

function formatViewCount(viewsRaw: unknown): string | undefined {
  const num = Number(viewsRaw);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace('.0', '')}M lượt xem`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace('.0', '')}N lượt xem`;
  return `${num} lượt xem`;
}

async function fetchYoutubeChannelFeed(
  channel: YoutubeChannelConfig
): Promise<{ videos: BuddhistVideo[]; status: VideoChannelStatus }> {
  const start = Date.now();
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.channelId}`;
  try {
    const res = await fetchWithTimeout(feedUrl, 8000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const xmlText = await res.text();
    const parsed = xmlParser.parse(xmlText) as {
      feed?: { entry?: unknown };
    };
    const rawEntries = parsed?.feed?.entry;
    const entries = Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : [];
    const videos: BuddhistVideo[] = [];

    for (const entry of entries.slice(0, 10)) {
      const rec = entry as Record<string, unknown>;
      const videoId = extractTextField(rec['yt:videoId']);
      const title = decodeHtmlEntities(extractTextField(rec.title));
      const publishedRaw = extractTextField(rec.published) || extractTextField(rec.updated);
      const publishedDate = publishedRaw ? new Date(publishedRaw) : new Date();
      const publishedAt = Number.isNaN(publishedDate.getTime())
        ? new Date().toISOString()
        : publishedDate.toISOString();

      const mediaGroup = rec['media:group'] as Record<string, unknown> | undefined;
      const mediaThumb = mediaGroup?.['media:thumbnail'] as { '@_url'?: string } | undefined;
      const mediaCommunity = mediaGroup?.['media:community'] as Record<string, unknown> | undefined;
      const mediaStats = mediaCommunity?.['media:statistics'] as { '@_views'?: string } | undefined;
      const description = decodeHtmlEntities(extractTextField(mediaGroup?.['media:description']));

      if (videoId && title) {
        videos.push({
          id: `yt-${channel.id}-${videoId}`,
          videoId,
          title,
          description: description.slice(0, 320) + (description.length > 320 ? '…' : ''),
          thumbnailUrl: mediaThumb?.['@_url'] || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          channelId: channel.channelId,
          channelName: channel.name,
          publishedAt,
          publishedLabel: '',
          viewCount: formatViewCount(mediaStats?.['@_views']),
          language: channel.language,
          sourceType: 'YouTube Feed',
          watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        });
      }
    }

    return {
      videos,
      status: {
        id: channel.id,
        channelId: channel.channelId,
        name: channel.name,
        language: channel.language,
        categoryLabel: channel.categoryLabel,
        feedUrl,
        status: 'ok',
        itemCount: videos.length,
        latencyMs: Date.now() - start,
      },
    };
  } catch {
    return {
      videos: [],
      status: {
        id: channel.id,
        channelId: channel.channelId,
        name: channel.name,
        language: channel.language,
        categoryLabel: channel.categoryLabel,
        feedUrl,
        status: 'error',
        itemCount: 0,
        latencyMs: Date.now() - start,
      },
    };
  }
}

async function aggregateYoutubeChannels(forceRefresh = false): Promise<VideoCacheEntry> {
  if (!forceRefresh && videoCache && Date.now() - videoCache.fetchedAt < VIDEO_CACHE_TTL_MS) {
    return videoCache;
  }

  const [channelResults, supplementResults] = await Promise.all([
    Promise.all(YOUTUBE_CHANNELS.map((ch) => fetchYoutubeChannelFeed(ch))),
    Promise.all(
      SUPPLEMENT_YOUTUBE_QUERIES.map(async (item) => {
        try {
          const found = await searchYoutubeVideos(item.query, item.language);
          return found;
        } catch {
          return [] as BuddhistVideo[];
        }
      })
    ),
  ]);

  const seenIds = new Set<string>();
  const channelVideos: BuddhistVideo[] = [];

  for (const res of channelResults) {
    for (const video of res.videos) {
      if (!seenIds.has(video.videoId)) {
        seenIds.add(video.videoId);
        channelVideos.push(video);
      }
    }
  }

  channelVideos.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const extraVideos: BuddhistVideo[] = [];
  for (const group of supplementResults) {
    for (const video of group) {
      if (!seenIds.has(video.videoId)) {
        seenIds.add(video.videoId);
        extraVideos.push(video);
      }
    }
  }

  const allVideos = [...channelVideos, ...extraVideos];

  const entry: VideoCacheEntry = {
    fetchedAt: Date.now(),
    videos: allVideos,
    channels: channelResults.map((r) => r.status),
  };

  if (allVideos.length > 0) {
    videoCache = entry;
  }

  return entry;
}

async function searchYoutubeVideos(query: string, defaultLanguage: 'vi' | 'en' = 'vi'): Promise<BuddhistVideo[]> {
  const normalized = query.trim().toLowerCase();
  const cached = videoSearchCache.get(normalized);
  if (cached && Date.now() - cached.fetchedAt < VIDEO_CACHE_TTL_MS) {
    return cached.videos;
  }

  const searchTerm = normalized.includes('phật') || normalized.includes('phat') || normalized.includes('buddh') || normalized.includes('thiền') || normalized.includes('thien') || normalized.includes('kinh') || normalized.includes('chùa') || normalized.includes('chua') || normalized.includes('pháp') || normalized.includes('phap')
    ? query.trim()
    : `${query.trim()} phật giáo`;

  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchTerm)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    if (!res.ok) throw new Error(`YouTube HTTP ${res.status}`);
    const html = await res.text();
    const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/);
    if (!match) return [];

    const data = JSON.parse(match[1]) as {
      contents?: {
        twoColumnSearchResultsRenderer?: {
          primaryContents?: {
            sectionListRenderer?: {
              contents?: Array<{
                itemSectionRenderer?: {
                  contents?: Array<{
                    videoRenderer?: Record<string, unknown>;
                  }>;
                };
              }>;
            };
          };
        };
      };
    };

    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];
    const videos: BuddhistVideo[] = [];
    const seen = new Set<string>();

    for (const sec of sections) {
      const items = sec?.itemSectionRenderer?.contents || [];
      for (const item of items) {
        const v = item.videoRenderer as
          | {
              videoId?: string;
              title?: { runs?: Array<{ text?: string }> };
              ownerText?: { runs?: Array<{ text?: string }> };
              lengthText?: { simpleText?: string };
              viewCountText?: { simpleText?: string };
              publishedTimeText?: { simpleText?: string };
              detailedMetadataSnippets?: Array<{ snippetText?: { runs?: Array<{ text?: string }> } }>;
              thumbnail?: { thumbnails?: Array<{ url?: string }> };
            }
          | undefined;

        if (!v?.videoId || seen.has(v.videoId)) continue;
        seen.add(v.videoId);

        const title = v.title?.runs?.map((r) => r.text || '').join('') || '';
        const channelName = v.ownerText?.runs?.[0]?.text || 'YouTube';
        const durationText = v.lengthText?.simpleText;
        const viewCount = v.viewCountText?.simpleText;
        const publishedLabel = v.publishedTimeText?.simpleText || '';
        const snippet =
          v.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((r) => r.text || '').join('') || '';
        const thumbList = v.thumbnail?.thumbnails || [];
        const bestThumb = thumbList[thumbList.length - 1]?.url || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`;

        if (title) {
          videos.push({
            id: `yt-search-${v.videoId}`,
            videoId: v.videoId,
            title,
            description: snippet,
            thumbnailUrl: bestThumb,
            channelId: '',
            channelName,
            publishedAt: new Date().toISOString(),
            publishedLabel,
            durationText,
            viewCount,
            language: defaultLanguage,
            sourceType: 'YouTube Search',
            watchUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
          });
        }

        if (videos.length >= 24) break;
      }
      if (videos.length >= 24) break;
    }

    videoSearchCache.set(normalized, { fetchedAt: Date.now(), videos });
    return videos;
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.get('/api/videos', async (req: Request, res: Response) => {
    try {
      const refresh = req.query.refresh === 'true';
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const channel = typeof req.query.channel === 'string' ? req.query.channel : 'all';
      const lang = typeof req.query.lang === 'string' ? req.query.lang : 'all';

      const channelData = await aggregateYoutubeChannels(refresh);

      if (q) {
        const searchResults = await searchYoutubeVideos(q);
        res.json({
          fetchedAt: new Date().toISOString(),
          nextRefreshAt: new Date(Date.now() + VIDEO_CACHE_TTL_MS).toISOString(),
          mode: 'search',
          query: q,
          totalCount: searchResults.length,
          videos: searchResults,
        });
        return;
      }

      const filtered = channelData.videos.filter((video) => {
        if (channel !== 'all' && video.channelId !== channel) return false;
        if (lang !== 'all' && video.language !== lang) return false;
        return true;
      });

      res.json({
        fetchedAt: new Date(channelData.fetchedAt).toISOString(),
        nextRefreshAt: new Date(channelData.fetchedAt + VIDEO_CACHE_TTL_MS).toISOString(),
        mode: 'channels',
        query: '',
        totalCount: filtered.length,
        videos: filtered,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Không thể tải hoặc tìm kiếm video Phật giáo từ YouTube lúc này.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.get('/api/news', async (req: Request, res: Response) => {
    try {
      const refresh = req.query.refresh === 'true';
      const data = await aggregateAllNews(refresh);

      const category = typeof req.query.category === 'string' ? req.query.category : 'all';
      const source = typeof req.query.source === 'string' ? req.query.source : 'all';
      const lang = typeof req.query.lang === 'string' ? req.query.lang : 'all';
      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

      const filtered = data.articles.filter((article) => {
        if (category !== 'all' && article.category !== category) return false;
        if (source !== 'all' && article.sourceId !== source) return false;
        if (lang !== 'all' && article.language !== lang) return false;
        if (q) {
          const hay = `${article.title} ${article.excerpt} ${article.sourceName} ${article.author}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const lightArticles = filtered.map((item) => ({
        id: item.id,
        title: item.title,
        excerpt: item.excerpt,
        link: item.link,
        imageUrl: item.imageUrl,
        publishedAt: item.publishedAt,
        author: item.author,
        sourceId: item.sourceId,
        sourceName: item.sourceName,
        sourceShortName: item.sourceShortName,
        apiType: item.apiType,
        language: item.language,
        category: item.category,
        categoryLabel: item.categoryLabel,
        readTimeMinutes: item.readTimeMinutes,
        hasInlineContent: Boolean(item.contentHtml && item.contentHtml.length > 240),
      }));

      res.json({
        fetchedAt: new Date(data.fetchedAt).toISOString(),
        totalCount: lightArticles.length,
        articles: lightArticles,
        sources: data.sources,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Không thể tổng hợp tin tức từ các nguồn API lúc này.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.get('/api/article', async (req: Request, res: Response) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url : '';
    if (!targetUrl) {
      res.status(400).json({ error: 'Thiếu đường dẫn bài viết' });
      return;
    }

    try {
      const [newsData, handbookData] = await Promise.all([
        aggregateAllNews(false),
        aggregateHandbook(false),
      ]);
      const matched =
        newsData.articles.find((a) => a.link === targetUrl) ||
        handbookData.articles.find((a) => a.link === targetUrl);

      if (matched && 'inlineBlocks' in matched && Array.isArray(matched.inlineBlocks) && matched.inlineBlocks.length > 0) {
        res.json({
          blocks: matched.inlineBlocks,
          author: matched.author,
          leadImage: matched.imageUrl,
        });
        return;
      }

      if (matched?.contentHtml && matched.contentHtml.length > 350) {
        const inlineBlocks = htmlToReaderBlocks(matched.contentHtml);
        if (inlineBlocks.length >= 2) {
          res.json({
            blocks: inlineBlocks,
            author: matched.author,
            leadImage: matched.imageUrl,
          });
          return;
        }
      }

      const fetched = await fetchFullArticleContent(targetUrl);
      res.json(fetched);
    } catch (error) {
      const [newsData, handbookData] = await Promise.all([
        aggregateAllNews(false),
        aggregateHandbook(false),
      ]);
      const matched =
        newsData.articles.find((a) => a.link === targetUrl) ||
        handbookData.articles.find((a) => a.link === targetUrl);
      if (matched) {
        const fallbackBlocks: ReaderBlock[] = [];
        if (matched.excerpt) {
          fallbackBlocks.push({ type: 'paragraph', text: matched.excerpt });
        }
        res.json({
          blocks: fallbackBlocks,
          author: matched.author,
          leadImage: matched.imageUrl,
          partial: true,
          error: error instanceof Error ? error.message : 'Fallback summary',
        });
        return;
      }
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Không thể tải nội dung bài viết',
      });
    }
  });

  app.get('/api/handbook', async (req: Request, res: Response) => {
    try {
      const refresh = req.query.refresh === 'true';
      const topic = typeof req.query.topic === 'string' ? req.query.topic : 'all';
      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

      const data = await aggregateHandbook(refresh);
      const filtered = data.articles.filter((article) => {
        if (topic !== 'all' && article.topic !== topic) return false;
        if (q) {
          const hay = `${article.title} ${article.excerpt} ${article.sourceName} ${article.author} ${article.topicLabel}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const lightArticles = filtered.map((item) => ({
        id: item.id,
        title: item.title,
        excerpt: item.excerpt,
        link: item.link,
        imageUrl: item.imageUrl,
        publishedAt: item.publishedAt,
        author: item.author,
        sourceId: item.sourceId,
        sourceName: item.sourceName,
        sourceShortName: item.sourceShortName,
        apiType: item.apiType,
        language: item.language,
        category: item.category,
        categoryLabel: item.categoryLabel,
        topic: item.topic,
        topicLabel: item.topicLabel,
        readTimeMinutes: item.readTimeMinutes,
        hasInlineContent: Boolean((item.inlineBlocks && item.inlineBlocks.length > 0) || (item.contentHtml && item.contentHtml.length > 240)),
        inlineBlocks: item.inlineBlocks,
      }));

      res.json({
        fetchedAt: new Date(data.fetchedAt).toISOString(),
        totalCount: lightArticles.length,
        articles: lightArticles,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Không thể tải dữ liệu cẩm nang Phật giáo và phong thủy lúc này.',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint không tồn tại.' });
  });

  const distPath = path.resolve(__dirname, 'dist');
  const distIndexPath = path.join(distPath, 'index.html');
  const shouldServeStatic =
    fs.existsSync(distIndexPath) &&
    (process.env.NODE_ENV === 'production' ||
      process.argv.includes('--production') ||
      process.env.npm_lifecycle_event === 'start');

  if (!shouldServeStatic) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(distIndexPath);
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Lien Hoa Buddhist News server running at http://0.0.0.0:${port}`);
    setInterval(() => {
      videoSearchCache.clear();
      aggregateYoutubeChannels(true).catch(() => {});
    }, VIDEO_CACHE_TTL_MS);
  });
}

startServer();
