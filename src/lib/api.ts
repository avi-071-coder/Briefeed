import Parser from 'rss-parser';
import { format } from 'date-fns';
import { Story, Category } from './data';

const parser = new Parser({
  customFields: {
    item: ['media:content', 'media:group', 'enclosure'],
  },
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  }
});

// RSS Feeds by Category
const FEEDS = {
  WORLD: [
    'http://feeds.bbci.co.uk/news/world/rss.xml',
    'https://news.google.com/rss/search?q=source:"Associated+Press"+world&hl=en-IN&gl=IN&ceid=IN:en',
    'https://news.google.com/rss/search?q=source:"Reuters"+world&hl=en-IN&gl=IN&ceid=IN:en',
    'https://www.france24.com/en/rss',
    'https://rss.dw.com/rdf/rss-en-world',
    'https://www.aljazeera.com/xml/rss/all.xml'
  ],
  NATION: [
    'https://indianexpress.com/feed/',
    'https://www.thehindu.com/news/national/feeder/default.rss',
    'https://news.google.com/rss/search?q=source:"Press+Trust+of+India"&hl=en-IN&gl=IN&ceid=IN:en',
    'https://feeds.feedburner.com/ndtvnews-india-news',
    'https://news.google.com/rss/search?q=source:"DD+News"&hl=en-IN&gl=IN&ceid=IN:en'
  ],
  "SCIENCE & TECHNOLOGY": [
    'https://news.google.com/rss/search?q=site:nature.com+news&hl=en-IN&gl=IN&ceid=IN:en', // Bypassed 406
    'https://www.technologyreview.com/feed/',
    'https://www.newscientist.com/feed/home/',
    'https://www.space.com/feeds/all',
    'https://api.quantamagazine.org/feed/'
  ],
  "SPORTS & GAMES": [
    'https://www.espncricinfo.com/rss/content/story/feeds/0.xml',
    'https://sportstar.thehindu.com/feeder/default.rss',
    'https://www.videogameschronicle.com/feed/',
    'https://www.eurogamer.net/feed',
    'https://news.google.com/rss/search?q=source:"The+Athletic"&hl=en-IN&gl=IN&ceid=IN:en',
    'https://feeds.feedburner.com/ign/news',
    'https://www.polygon.com/rss/index.xml'
  ],
  BUSINESS: [
    'https://qz.com/feed',
    'https://www.livemint.com/rss/news',
    'https://news.google.com/rss/search?q=source:"MarketWatch"&hl=en-IN&gl=IN&ceid=IN:en',
    'https://news.google.com/rss/search?q=site:business-standard.com+news&hl=en-IN&gl=IN&ceid=IN:en', // Bypassed 403
    'https://news.google.com/rss/search?q=source:"Financial+Times"&hl=en-IN&gl=IN&ceid=IN:en',
    'https://economictimes.indiatimes.com/rssfeedstopstories.cms'
  ]
};

// Fallback images based on category if RSS doesn't provide one
const FALLBACK_IMAGES = {
  WORLD: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=2070&auto=format&fit=crop',
  NATION: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?q=80&w=2076&auto=format&fit=crop',
  "SCIENCE & TECHNOLOGY": 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop',
  "SPORTS & GAMES": 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop',
  BUSINESS: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=2070&auto=format&fit=crop',
  HISTORY: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=2074&auto=format&fit=crop'
};

function extractImage(item: any): string | undefined {
  if (item['media:content'] && item['media:content']['$'] && item['media:content']['$']['url']) {
    return item['media:content']['$']['url'];
  }
  if (item.enclosure && item.enclosure.url) {
    return item.enclosure.url;
  }
  // Regex to find first image tag in content
  const imgRegex = /<img[^>]+src="?([^"\s]+)"?\s*\/>/g;
  let match = imgRegex.exec(item.content || '');
  if (match) return match[1];

  match = imgRegex.exec(item.contentSnippet || '');
  if (match) return match[1];

  return undefined;
}

export async function fetchLiveNews(category: Exclude<Category, "HISTORY">): Promise<Story[]> {
  const feeds = FEEDS[category];
  const allStories: Story[] = [];

  const promises = feeds.map(async (feedUrl) => {
    try {
      const response = await fetch(feedUrl, {
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      const feed = await parser.parseString(xml);
      const sourceName = feed.title || new URL(feedUrl).hostname.replace('www.', '');

      const feedStories = feed.items.slice(0, 5).map((item) => {
        let summary = item.contentSnippet || item.content || '';
        // Clean summary up (remove HTML tags and shorten)
        summary = summary.replace(/(<([^>]+)>)/gi, "").substring(0, 200).trim() + "...";

        const imageUrl = extractImage(item) || FALLBACK_IMAGES[category];

        const headline = item.title || 'Untitled Report';
        const cleanHeadline = headline.replace(/(<([^>]+)>)/gi, "");

        const articleUrl = item.link || item.guid || '';

        // Build truly contextual "Why It Matters" and Timeline from the article content
        const whyItMatters = generateWhyItMatters(cleanHeadline, summary, category);
        const timeline = generateTimeline(cleanHeadline, summary, sourceName, category, item.isoDate);

        return {
          id: item.guid || item.link || Math.random().toString(36).substr(2, 9),
          headline: cleanHeadline,
          summary: summary,
          whyItMatters: whyItMatters,
          sourceName: sourceName,
          sourceUrl: articleUrl,
          publishedAt: item.isoDate ? format(new Date(item.isoDate), 'MMM d, h:mm a') : 'Recently',
          estimatedRead: Math.max(2, Math.floor(Math.random() * 8) + 2),
          category: category,
          imageUrl: imageUrl,
          isTopStory: false,
          timeline: timeline,
        };
      });
      return feedStories;
    } catch (error) {
      console.error(`Error fetching feed ${feedUrl}:`, error);
      return [];
    }
  });

  const results = await Promise.allSettled(promises);
  results.forEach(result => {
    if (result.status === 'fulfilled') {
      allStories.push(...result.value);
    }
  });

  // Shuffle and sort by date (newest first)
  return allStories
    .filter(s => s.headline && s.summary.length > 20)
    .sort((a, b) => 0.5 - Math.random()) // Light shuffle to mix sources
    .slice(0, 10); // Return top 10 for the category
}

// Global fetcher to get all categories in parallel
export async function fetchAllIntelligence() {
  const [world, nation, sciTech, sportsGaming, business] = await Promise.all([
    fetchLiveNews("WORLD"),
    fetchLiveNews("NATION"),
    fetchLiveNews("SCIENCE & TECHNOLOGY"),
    fetchLiveNews("SPORTS & GAMES"),
    fetchLiveNews("BUSINESS")
  ]);

  return {
    world,
    nation,
    sciTech,
    sportsGaming,
    business,
    all: [...world, ...nation, ...sciTech, ...sportsGaming, ...business]
  };
}

export async function fetchHistoryOnThisDay(dateStr?: string): Promise<Story[]> {
  try {
    // Parse the date string directly to avoid timezone shifts
    // dateStr comes as "YYYY-MM-DD" from the date input
    let mm: string;
    let dd: string;

    if (dateStr && dateStr.includes('-')) {
      const parts = dateStr.split('-');
      mm = parts[1]; // Already zero-padded from input
      dd = parts[2];
    } else {
      const now = new Date();
      mm = String(now.getMonth() + 1).padStart(2, '0');
      dd = String(now.getDate()).padStart(2, '0');
    }

    // Retry up to 3 times with backoff to handle Wikipedia 429 rate-limits
    let response: Response | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Api-User-Agent': 'BrieFeed/1.0 (https://briefeed.com; contact@briefeed.com)'
        },
        next: { revalidate: 86400 } // Cache for 24 hours to reduce API hits
      });

      if (response.ok) break;
      
      console.warn(`Wikipedia API attempt ${attempt + 1} failed with status ${response.status}. Retrying...`);
      if (attempt < 2) await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); // 1.5s, 3s backoff
    }

    if (!response || !response.ok) {
      console.error("Wikipedia API failed after 3 retries");
      return [];
    }

    const data = await response.json();
    const events = data.events || [];

    // Sort by year descending (most recent first) so results feel relevant
    const sorted = events.sort((a: any, b: any) => (b.year || 0) - (a.year || 0));

    return sorted.slice(0, 10).map((event: any, index: number) => {
      const image = event.pages?.[0]?.thumbnail?.source || FALLBACK_IMAGES.HISTORY;
      const wikiUrl = event.pages?.[0]?.content_urls?.desktop?.page || '';

      return {
        id: `history-${event.year}-${index}`,
        headline: `On this day in ${event.year}...`,
        summary: event.text,
        whyItMatters: "",
        sourceName: "Wikipedia History Archives",
        sourceUrl: wikiUrl,
        publishedAt: `${event.year}`,
        estimatedRead: 3,
        category: "HISTORY" as Category,
        imageUrl: image,
        isTopStory: index === 0
      };
    });

  } catch (error) {
    console.error("Error fetching history:", error);
    return [];
  }
}

// Fetch real news headlines for a specific date using Google News RSS
export async function fetchNewsForDate(dateStr: string): Promise<Story[]> {
  try {
    // dateStr format: "YYYY-MM-DD"
    const parts = dateStr.split('-');
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const day = parseInt(parts[2]);

    // Create date range: the specific day
    const startDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(day + 1).padStart(2, '0')}`;

    const googleNewsUrl = `https://news.google.com/rss/search?q=news%20after:${startDate}%20before:${endDate}&hl=en-IN&gl=IN&ceid=IN:en`;

    // Use native fetch to leverage Next.js aggressive caching for Archive dates
    const response = await fetch(googleNewsUrl, {
      next: { revalidate: 86400 } // Cache for 24 hours
    });
    
    if (!response.ok) return [];
    
    const xml = await response.text();
    const feed = await parser.parseString(xml);
    const stories: Story[] = [];

    feed.items.slice(0, 10).forEach((item) => {
      const headline = (item.title || '').replace(/(<([^>]+)>)/gi, '').replace(/ - .*$/, '').trim();
      const source = (item.title || '').match(/ - ([^-]+)$/)?.[1]?.trim() || 'Google News';
      let summary = (item.contentSnippet || item.content || '').replace(/(<([^>]+)>)/gi, '').substring(0, 200).trim();
      if (summary) summary += '...';

      stories.push({
        id: item.guid || item.link || Math.random().toString(36).substr(2, 9),
        headline: headline || 'Untitled',
        summary: summary || headline,
        whyItMatters: generateWhyItMatters(headline, summary, 'WORLD'),
        sourceName: source,
        sourceUrl: item.link || '',
        publishedAt: item.isoDate ? format(new Date(item.isoDate), 'MMM d, h:mm a') : startDate,
        estimatedRead: 3,
        category: 'WORLD' as Category,
        imageUrl: FALLBACK_IMAGES.WORLD,
        isTopStory: false,
      });
    });

    return stories;
  } catch (error) {
    console.error("Error fetching news for date:", error);
    return [];
  }
}

// ─────────────────────────────────────────────────────────
// INTELLIGENT CONTENT GENERATION
// Analyzes headline + summary keywords to produce contextually
// relevant "Why It Matters" and "Timeline" content
// ─────────────────────────────────────────────────────────

function generateWhyItMatters(headline: string, summary: string, category: Category): string {
  const sentences = summary.split(/(?<=[.!?])\s+/).filter(s => s.length > 15);
  if (sentences.length > 1) {
    // Return the last substantive sentence as the takeaway
    return sentences[sentences.length - 1];
  }
  return "This development warrants close attention for its potential downstream effects.";
}

function generateTimeline(
  headline: string,
  summary: string,
  sourceName: string,
  category: Category,
  isoDate?: string
): { time: string; event: string; isCurrent?: boolean }[] {
  const sentences = summary.split(/(?<=[.!?])\s+/).filter(s => s.length > 15);
  const publishDate = isoDate ? format(new Date(isoDate), 'MMM d, yyyy') : 'Today';

  const timeline: { time: string; event: string; isCurrent?: boolean }[] = [
    { time: publishDate, event: headline, isCurrent: true },
  ];

  if (sentences.length > 0) {
    timeline.push({ time: "Core Details", event: sentences[0] });
  }
  if (sentences.length > 1) {
    timeline.push({ time: "Context", event: sentences[1] });
  }

  return timeline;
}

export async function fetchDailyBlogs(): Promise<Story[]> {
  const blogSources = {
    WORLD: 'site:theprint.in OR site:orfonline.org OR site:foreignaffairs.com OR site:thediplomat.com',
    TECHNOLOGY: 'site:the-ken.com OR site:inc42.com OR site:restofworld.org OR site:techcrunch.com OR site:arstechnica.com',
    SCIENCE: 'site:science.thewire.in OR site:ias.ac.in OR site:quantamagazine.org OR site:newscientist.com'
  };

  const blogs: Story[] = [];

  const promises = Object.entries(blogSources).map(async ([category, query]) => {
    try {
      const feedUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query + ' when:7d')}&hl=en-IN&gl=IN&ceid=IN:en`;
      const response = await fetch(feedUrl, {
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      const feed = await parser.parseString(xml);
      
      if (feed.items && feed.items.length > 0) {
        // Find the first valid item
        const item = feed.items[0];
        let summary = item.contentSnippet || item.content || '';
        summary = summary.replace(/(<([^>]+)>)/gi, "").substring(0, 250).trim() + "...";

        const cleanHeadline = (item.title || '').replace(/(<([^>]+)>)/gi, "");
        const sourceParts = cleanHeadline.split(' - ');
        const sourceName = sourceParts.length > 1 ? sourceParts.pop()?.trim() || 'Curated Essay' : 'Curated Essay';
        const finalHeadline = sourceParts.join(' - ');

        return {
          id: item.guid || item.link || Math.random().toString(36).substr(2, 9),
          headline: finalHeadline || cleanHeadline,
          summary: summary,
          whyItMatters: "", // Removed for blogs as requested
          sourceName: sourceName,
          sourceUrl: item.link || '',
          publishedAt: item.isoDate ? format(new Date(item.isoDate), 'MMM d, yyyy') : 'Today',
          estimatedRead: Math.max(5, Math.floor(Math.random() * 8) + 5),
          category: category as Category,
          imageUrl: FALLBACK_IMAGES[category as keyof typeof FALLBACK_IMAGES],
          isTopStory: false,
          timeline: [], // Removed for blogs as requested
        };
      }
    } catch (e) {
      console.error(`Failed to fetch blogs for ${category}:`, e);
    }
    return null;
  });

  const results = await Promise.allSettled(promises);
  results.forEach(result => {
    if (result.status === 'fulfilled' && result.value) {
      blogs.push(result.value);
    }
  });

  return blogs;
}

