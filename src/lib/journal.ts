import fs from 'node:fs';
import path from 'node:path';

export type JournalCategory = 'gift-guides' | 'city-stories';

export interface JournalPost {
  slug: string;
  /** Display title (front-matter title). */
  title: string;
  /** SEO <title>. */
  metaTitle: string;
  /** Meta description, also used as the one-line summary in the index. */
  description: string;
  category: JournalCategory;
  city: string;
  readingTime: number;
  lastUpdated: string;
  html: string;
}

const CONTENT_DIR = path.join(process.cwd(), 'content', 'journal');

const CATEGORY_LABELS: Record<JournalCategory, string> = {
  'gift-guides': 'Gift Guides',
  'city-stories': 'City Stories',
};

export const categoryLabel = (category: JournalCategory) => CATEGORY_LABELS[category];

interface FrontMatter {
  [key: string]: string;
}

const parseFrontMatter = (raw: string): { data: FrontMatter; body: string } => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!match) return { data: {}, body: raw };

  const data: FrontMatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    // Only top-level scalar keys; nested lists (keywords, outlines) are not needed.
    const kv = /^([A-Za-z_]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const value = kv[2].trim().replace(/^"(.*)"$/, '$1');
    data[kv[1]] = value;
  }

  return { data, body: raw.slice(match[0].length) };
};

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const cityLabelFromPath = (href: string) => {
  const last = href.split('/').filter(Boolean).pop();
  if (!last) return 'Explore the collection';
  const label = last
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return `Explore ${label} gifts`;
};

/** Inline markdown: links, bold, italics. Input is already HTML-escaped. */
const renderInline = (text: string) => {
  let out = text;

  // Editorial placeholders such as "[Link to /cities/paris]" become working links.
  out = out.replace(/\[Link to (\/[^\]\s]+)\]/g, (_match, href: string) => {
    return `<a href="${href}">${cityLabelFromPath(href)}</a>`;
  });

  // Standard markdown links.
  out = out.replace(/\[([^\]]+)\]\((\/[^)\s]*|https?:\/\/[^)\s]+)\)/g, (_match, label: string, href: string) => {
    const external = href.startsWith('http');
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${href}"${attrs}>${label}</a>`;
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');

  return out;
};

/** Minimal, dependency-free markdown renderer for the journal's static content. */
export const renderMarkdown = (markdown: string) => {
  const lines = markdown.split(/\r?\n/);
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(`<p>${renderInline(escapeHtml(paragraph.join(' ')))}</p>`);
      paragraph = [];
    }
  };

  const flushList = () => {
    if (list) {
      const items = list.items
        .map((item) => `<li>${renderInline(escapeHtml(item))}</li>`)
        .join('');
      blocks.push(`<${list.type}>${items}</${list.type}>`);
      list = null;
    }
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushAll();
      // The page renders the H1 itself; keep body headings at h2 and below.
      const level = Math.min(Math.max(heading[1].length, 2), 4);
      blocks.push(`<h${level}>${renderInline(escapeHtml(heading[2]))}</h${level}>`);
      continue;
    }

    const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
    if (bullet) {
      flushParagraph();
      if (!list || list.type !== 'ul') {
        flushList();
        list = { type: 'ul', items: [] };
      }
      list.items.push(bullet[1]);
      continue;
    }

    const numbered = /^\d+\.\s+(.*)$/.exec(trimmed);
    if (numbered) {
      flushParagraph();
      if (!list || list.type !== 'ol') {
        flushList();
        list = { type: 'ol', items: [] };
      }
      list.items.push(numbered[1]);
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushAll();
      blocks.push('<hr />');
      continue;
    }

    flushList();
    paragraph.push(trimmed);
  }

  flushAll();
  return blocks.join('\n');
};

const readingTimeFor = (body: string) => {
  const words = body.replace(/[#*_>`\-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

const parsePost = (raw: string): JournalPost => {
  const { data, body } = parseFrontMatter(raw);
  const bodyWithoutTitle = body.replace(/^#\s+.*(\r?\n)+/, '');

  return {
    slug: data.slug,
    title: data.title,
    metaTitle: data.meta_title || data.title,
    description: data.meta_description || '',
    category: data.type === 'city-story' ? 'city-stories' : 'gift-guides',
    city: data.city || '',
    readingTime: readingTimeFor(bodyWithoutTitle),
    lastUpdated: data.last_updated || '',
    html: renderMarkdown(bodyWithoutTitle),
  };
};

let cache: JournalPost[] | null = null;

export const getJournalPosts = (): JournalPost[] => {
  if (cache) return cache;

  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith('.md'))
    .sort();

  cache = files.map((file) => parsePost(fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8')));
  return cache;
};

export const getJournalPost = (slug: string): JournalPost | undefined =>
  getJournalPosts().find((post) => post.slug === slug);

export const getJournalPostsByCategory = (category: JournalCategory): JournalPost[] =>
  getJournalPosts().filter((post) => post.category === category);
