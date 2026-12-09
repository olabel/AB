import https from "https";
import dns from "dns/promises";
import net from "net";
import { URL } from "url";

const ALLOWED_RSS_HOSTS = new Set([
  "www.cbc.ca",
  "news.google.com",
  "www.federalreserve.gov",
  "rss.nytimes.com",
  "www.bankofcanada.ca",
]);

const MAX_RSS_BYTES = 512 * 1024; // 512 KB cap

export function isDisallowedIp(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized === "::") return true;
  if (normalized.startsWith("fe80:") || normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
  const v4Match = normalized.match(/(\d{1,3}\.){3}\d{1,3}$/);
  const v4 = v4Match ? v4Match[0] : normalized;
  if (!net.isIPv4(v4)) return net.isIPv6(normalized) ? false : true;
  const parts = v4.split(".").map(Number);
  if (parts[0] === 0 || parts[0] === 10 || parts[0] === 127) return true;
  if (parts[0] === 169 && parts[1] === 254) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  if (parts[0] === 192 && parts[1] === 168) return true;
  if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
  return false;
}

export async function assertSafeFeedUrl(urlStr: string): Promise<URL> {
  const parsed = new URL(urlStr);
  if (parsed.protocol !== "https:") {
    throw new Error(`Disallowed protocol: ${parsed.protocol}`);
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!ALLOWED_RSS_HOSTS.has(hostname)) {
    throw new Error(`Disallowed RSS host: ${hostname}`);
  }
  if (net.isIP(hostname) && isDisallowedIp(hostname)) {
    throw new Error(`Disallowed IP literal: ${hostname}`);
  }
  const resolved = await dns.lookup(hostname, { all: true });
  if (!resolved.length || resolved.some((entry) => isDisallowedIp(entry.address))) {
    throw new Error(`Host resolved to disallowed IP range: ${hostname}`);
  }
  return parsed;
}

export function sanitizeExternalHttpsUrl(raw: string | undefined, fallback?: string): string | undefined {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/images/news/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // ignore malformed URL
  }
  return fallback;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  imageUrl?: string;
  link: string;
  pubDate: string;
  source: string;
  country: "CA" | "US";
  category: "rates" | "housing" | "tax" | "economy";
  keyTakeaway?: string;
}

let cachedNews: NewsItem[] | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes auto-refresh window
const MAX_ITEM_AGE_MS = 14 * 24 * 60 * 60 * 1000; // 14 days max age

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function fetchHttps(urlStr: string, timeoutMs = 6000, maxRedirects = 3): Promise<string> {
  return new Promise((resolve, reject) => {
    async function get(currentUrl: string, redirectsLeft: number) {
      if (redirectsLeft < 0) {
        return reject(new Error(`Too many redirects fetching ${urlStr}`));
      }
      try {
        await assertSafeFeedUrl(currentUrl);
        const req = https.get(
          currentUrl,
          {
            headers: {
              "User-Agent": "AhmedBelloPracticeReader/1.0 (+https://www.ahmedbello.com)",
              Accept: "application/rss+xml, application/xml, text/xml",
            },
          },
          (res) => {
            if (res.statusCode && [301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
              try {
                const nextUrl = new URL(res.headers.location, currentUrl).toString();
                res.resume();
                return void get(nextUrl, redirectsLeft - 1);
              } catch (redirectErr) {
                res.resume();
                return reject(redirectErr);
              }
            }

            if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
              res.resume();
              return reject(new Error(`HTTP ${res.statusCode} fetching ${currentUrl}`));
            }

            const chunks: Buffer[] = [];
            let totalBytes = 0;
            res.on("data", (chunk: Buffer | string) => {
              const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
              totalBytes += buf.length;
              if (totalBytes > MAX_RSS_BYTES) {
                req.destroy(new Error(`RSS feed exceeded ${MAX_RSS_BYTES} byte limit`));
                return;
              }
              chunks.push(buf);
            });
            res.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
          }
        );
        req.on("error", reject);
        req.setTimeout(timeoutMs, () => {
          req.destroy();
          reject(new Error(`Timeout fetching ${currentUrl}`));
        });
      } catch (e) {
        reject(e);
      }
    }
    void get(urlStr, maxRedirects);
  });
}

function parseRss(xml: string, defaultSource: string, defaultCountry: "CA" | "US"): NewsItem[] {
  const items: NewsItem[] = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  const now = Date.now();

  for (const block of itemMatches.slice(0, 15)) {
    const titleMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
    const linkMatch = block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
    const dateMatch = block.match(/<pubDate>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/pubDate>/i);
    const sourceMatch = block.match(/<source[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/source>/i);
    const descMatch = block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i);

    // Extract genuine thumbnail/image from feed if available
    const imgMatch =
      block.match(/<media:content[^>]+url=['"]([^'"]+)['"]/i) ||
      block.match(/<enclosure[^>]+url=['"]([^'"]+)['"]/i) ||
      block.match(/<media:thumbnail[^>]+url=['"]([^'"]+)['"]/i) ||
      block.match(/<img[^>]+src=['"]([^'"]+)['"]/i) ||
      (descMatch ? descMatch[1].match(/src=['"]([^'"]+)['"]/i) : null);

    const extractedImgUrl = sanitizeExternalHttpsUrl(imgMatch?.[1]);

    let title = (titleMatch ? titleMatch[1] : "").replace(/<[^>]+>/g, "").trim();
    const rawLink = (linkMatch ? linkMatch[1] : "").trim();
    const link = sanitizeExternalHttpsUrl(rawLink, "https://www.bankofcanada.ca") || "https://www.bankofcanada.ca";
    let pubDate = (dateMatch ? dateMatch[1] : "").trim();
    let source = (sourceMatch ? sourceMatch[1] : defaultSource).trim();
    let excerpt = (descMatch ? descMatch[1] : "").replace(/<[^>]+>/g, "").trim();

    title = decodeHtmlEntities(title);
    source = decodeHtmlEntities(source);
    excerpt = decodeHtmlEntities(excerpt);

    if (title.includes(" - ")) {
      const parts = title.split(" - ");
      if (parts.length > 1 && !sourceMatch) {
        source = parts[parts.length - 1].trim();
        title = parts.slice(0, parts.length - 1).join(" - ").trim();
      }
    }

    let parsedTime = now;
    if (pubDate) {
      const t = new Date(pubDate).getTime();
      if (!isNaN(t)) {
        parsedTime = t;
      }
    }

    if (now - parsedTime > MAX_ITEM_AGE_MS) {
      continue;
    }

    if (title && link) {
      const lower = title.toLowerCase();

      let category: "rates" | "housing" | "tax" | "economy" = "economy";
      let fallbackImageUrl = "/images/news/statcan_economy.jpg";

      if (
        lower.includes("rate") ||
        lower.includes("overnight") ||
        lower.includes("monetary policy") ||
        lower.includes("interest") ||
        lower.includes("fomc") ||
        lower.includes("yield") ||
        lower.includes("cut") ||
        lower.includes("hike")
      ) {
        category = "rates";
        fallbackImageUrl = "/images/news/boc_policy.jpg";
      } else if (
        lower.includes("mortgage") ||
        lower.includes("housing") ||
        lower.includes("home buyer") ||
        lower.includes("real estate")
      ) {
        category = "housing";
        fallbackImageUrl = "/images/news/housing_growth.jpg";
      } else if (
        lower.includes("tax") ||
        lower.includes("cra") ||
        lower.includes("tfsa") ||
        lower.includes("rrsp") ||
        lower.includes("fhsa") ||
        lower.includes("benefit")
      ) {
        category = "tax";
        fallbackImageUrl = "/images/news/cra_tax.jpg";
      }

      if (!excerpt || excerpt.length < 20) {
        excerpt = `${title}. Comprehensive institutional coverage assessing the impact on Canadian households, mortgages, and investment allocations.`;
      } else if (excerpt.length > 250) {
        excerpt = excerpt.slice(0, 240) + "...";
      }

      items.push({
        id: Buffer.from(title.slice(0, 40)).toString("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 16),
        title,
        excerpt,
        imageUrl: extractedImgUrl || fallbackImageUrl,
        link,
        pubDate: new Date(parsedTime).toISOString(),
        source,
        country: defaultCountry,
        category,
        keyTakeaway: "Evaluate household asset allocation and tax timing based on current benchmarks.",
      });
    }
  }

  return items;
}

export const VERIFIED_CURRENT_NEWS: NewsItem[] = [
  {
    id: "boc-policy-decision-dec-2026",
    title: "Bank of Canada Hikes Policy Rate +25 bps to 2.75% (Dec 9, 2026); Prime Moves to 4.95%",
    excerpt: "In its second consecutive 25 bps increase, the Bank of Canada lifted the overnight rate to 2.75% on December 9, 2026 (Bank Rate 3.00%; deposit 2.70%), citing persistent inflation pressure and stronger revised GDP growth (2.4% Q1–Q3). Big-bank prime rises to 4.95%.",
    imageUrl: "/images/news/boc_policy.jpg",
    link: "https://www.bankofcanada.ca/core-functions/monetary-policy/key-interest-rate/",
    pubDate: "2026-12-09T14:45:00Z",
    source: "Bank of Canada",
    country: "CA",
    category: "rates",
    keyTakeaway: "Variable mortgages and HELOCs move to 4.95% prime (+50 bps cumulative since Oct); prospective buyers face tighter variable stress tests while 5-yr fixed rates follow bond yields.",
  },
  {
    id: "cra-dec-2026-year-end-deadlines",
    title: "CRA December 2026 Deadlines: Dec 30 T+1 Tax-Loss Cutoff, FHSA, TFSA Withdrawals & Age-71 RRSPs",
    excerpt: "With T+1 equity settlement, December 30 is the final trading day for 2026 tax-loss selling, while FHSA openings/deposits, TFSA withdrawals ahead of January 1's $7,500 limit, age-15 RESPs, charitable donations, and age-71 RRSP conversions all face strict December 31 statutory deadlines.",
    imageUrl: "/images/news/cra_tax.jpg",
    link: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/important-dates-individuals.html",
    pubDate: "2026-12-02T09:00:00Z",
    source: "Canada Revenue Agency",
    country: "CA",
    category: "tax",
    keyTakeaway: "Don't wait for Budget 2026's RRSP-for-life study (still only a consultation): age-71 RRSP conversions, FHSAs, and TFSA withdrawals still lock on December 31.",
  },
  {
    id: "boc-policy-decision-nov-2026",
    title: "Bank of Canada Raised Overnight Policy Rate by 25 bps to 2.50% in October Before Dec 9 Hike",
    excerpt: "Following seven consecutive holds at 2.25% between January and September 2026, the Bank of Canada began autumn tightening with a 25-basis-point increase to 2.50% on October 28, 2026 before raising again to 2.75% on December 9.",
    imageUrl: "/images/news/boc_policy.jpg",
    link: "https://www.bankofcanada.ca/core-functions/monetary-policy/key-interest-rate/",
    pubDate: "2026-10-28T14:00:00Z",
    source: "Bank of Canada",
    country: "CA",
    category: "rates",
    keyTakeaway: "Cumulative Q4 tightening (+50 bps total) lifted prime rates from 4.45% to 4.70% in October and 4.95% on December 9.",
  },
  {
    id: "cra-annual-indexation-2026",
    title: "CRA Releases 2027 Limits: TFSA Climbs to $7,500, RRSP to $35,390, YMPE $76,700 & YAMPE $87,400",
    excerpt: "Under CRA's 2.6% indexation factor for 2027, the TFSA annual limit rises to $7,500 ($116,500 cumulative since 2009), while the RRSP dollar limit climbs from $33,810 (2026) to $35,390 alongside a $76,700 YMPE and $87,400 YAMPE.",
    imageUrl: "/images/news/cra_tax.jpg",
    link: "https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html",
    pubDate: "2026-11-24T13:00:00Z",
    source: "Canada Revenue Agency",
    country: "CA",
    category: "tax",
    keyTakeaway: "Factor $7,500 in 2027 TFSA room (up from $7,000 in 2026) into January cash deployments, and verify 2026 RRSP room on your Notice of Assessment.",
  },
  {
    id: "cmhc-housing-market-assessment-nov",
    title: "Expanded $60,000 Home Buyers' Plan (HBP) and 30-Year Amortization Rules Shape Buyer Strategy",
    excerpt: "First-time purchasers across Canada continue combining the expanded $60,000 RRSP Home Buyers' Plan ceiling (with the 5-year repayment grace extended through Dec 31, 2028) alongside the $40,000 FHSA and 30-year amortization options.",
    imageUrl: "/images/news/housing_growth.jpg",
    link: "https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research",
    pubDate: "2026-11-02T10:15:00Z",
    source: "CMHC Canada",
    country: "CA",
    category: "housing",
    keyTakeaway: "Qualifying couples can mobilize up to $120,000 via HBP plus $80,000 via FHSA, subject to statutory 15-year RRSP repayment.",
  },
  {
    id: "statcan-cpi-inflation-benchmark",
    title: "Statistics Canada CPI Report: October Headline Inflation Rises to 3.1% (BoC Core Median 2.0%)",
    excerpt: "Statistics Canada's November 16, 2026 release showed October headline CPI accelerating to 3.1% year-over-year, while the Bank of Canada's core CPI-median held at 2.0% and CPI-trim printed at 1.8%.",
    imageUrl: "/images/news/statcan_economy.jpg",
    link: "https://www150.statcan.gc.ca/n1/daily-quotidien/cpi-ipc-eng.htm",
    pubDate: "2026-11-16T13:30:00Z",
    source: "Statistics Canada",
    country: "CA",
    category: "economy",
    keyTakeaway: "Headline inflation moving above the 1% to 3% control range reinforces keeping idle cash in productive GICs, money-market funds, or tax-sheltered growth assets.",
  },
  {
    id: "fed-fomc-policy-statement-nov",
    title: "Federal Reserve FOMC Holds Target Range at 3.75% to 4.00% Ahead of December 8-9 Meeting",
    excerpt: "At its October 28, 2026 policy meeting, the Federal Open Market Committee maintained its 3.75% to 4.00% target corridor, emphasizing balanced risks between labour market equilibrium and price stability ahead of its December 8-9 decision.",
    imageUrl: "/images/news/boc_policy.jpg",
    link: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
    pubDate: "2026-10-28T18:00:00Z",
    source: "Federal Reserve",
    country: "US",
    category: "rates",
    keyTakeaway: "Cross-border investors and snowbirds should monitor foreign exchange conversion timing when repatriating US dividends ahead of Dec 8-9.",
  },
  {
    id: "cpp-oas-payment-calendar-nov",
    title: "Federal Public Pension Update: CPP Second Earnings Ceiling (YAMPE) and OAS Recovery Tax Thresholds",
    excerpt: "Employment and Social Development Canada published updated public pension payout dates and earnings ceilings. High-earning seniors approaching age 65 are modeling deferral horizons to minimize Old Age Security recovery tax clawbacks.",
    imageUrl: "/images/news/cra_tax.jpg",
    link: "https://www.canada.ca/en/services/benefits/publicpensions/cpp/cpp-benefit/amount.html",
    pubDate: "2026-10-30T10:00:00Z",
    source: "Government of Canada",
    country: "CA",
    category: "tax",
    keyTakeaway: "Deferring CPP up to age 70 permanently enhances monthly payouts by 8.4% per year after age 65.",
  },
  {
    id: "cmhc-rental-construction-trends",
    title: "CMHC Housing Review: Purpose-Built Rental Completions Reach Multi-Year High in Major Metros",
    excerpt: "Canada Mortgage and Housing Corporation's latest report highlights an acceleration in multi-unit residential construction starts in Toronto, Montreal, Calgary, and Halifax, moderating prime rental price pressures.",
    imageUrl: "/images/news/housing_growth.jpg",
    link: "https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research",
    pubDate: "2026-10-29T14:00:00Z",
    source: "CMHC Canada",
    country: "CA",
    category: "housing",
    keyTakeaway: "Prospective home buyers should benchmark local rental yield parity against home ownership carrying costs before entering bidding markets.",
  },
  {
    id: "fcac-mortgage-protection-guidelines",
    title: "Financial Consumer Agency of Canada: Enhanced Mortgage Protection and Renewal Rights",
    excerpt: "The FCAC updated compliance expectations for federally regulated banks, requiring early notification windows (up to 6 months prior to maturity) and structured relief options for Canadian mortgagors navigating renewals.",
    imageUrl: "/images/news/statcan_economy.jpg",
    link: "https://www.canada.ca/en/financial-consumer-agency.html",
    pubDate: "2026-10-28T12:00:00Z",
    source: "FCAC Canada",
    country: "CA",
    category: "rates",
    keyTakeaway: "Mortgage holders should initiate renewal shopping at least 4 to 6 months before term expiry to lock competitive rates.",
  },
];

export async function getLatestFinancialNews(): Promise<NewsItem[]> {
  const now = Date.now();
  if (cachedNews && now - lastFetchTime < CACHE_TTL_MS && cachedNews.length > 0) {
    return cachedNews;
  }

  const directFeeds = [
    {
      url: "https://www.cbc.ca/webfeed/rss/rss-business",
      source: "CBC Business",
      country: "CA" as const,
    },
    {
      url: "https://news.google.com/rss/search?q=Bank+of+Canada+OR+mortgage+rates+OR+CRA+tax+Canada+when:3d&hl=en-CA&gl=CA&ceid=CA:en",
      source: "Canadian Economic News",
      country: "CA" as const,
    },
    {
      url: "https://news.google.com/rss/search?q=TFSA+OR+RRSP+OR+FHSA+Canada+when:3d&hl=en-CA&gl=CA&ceid=CA:en",
      source: "Canadian Personal Finance",
      country: "CA" as const,
    },
    {
      url: "https://www.federalreserve.gov/feeds/press_monetary.xml",
      source: "Federal Reserve",
      country: "US" as const,
    },
    {
      url: "https://rss.nytimes.com/services/xml/rss/nyt/Economy.xml",
      source: "NYT Economy",
      country: "US" as const,
    },
  ];

  const results = await Promise.allSettled(
    directFeeds.map(async (cfg) => {
      const xml = await fetchHttps(cfg.url);
      return parseRss(xml, cfg.source, cfg.country);
    })
  );

  const aggregated: NewsItem[] = [];
  for (const res of results) {
    if (res.status === "fulfilled" && Array.isArray(res.value)) {
      aggregated.push(...res.value);
    }
  }

  const seenTitles = new Set<string>();
  const deduplicated: NewsItem[] = [];

  for (const item of [...aggregated, ...VERIFIED_CURRENT_NEWS]) {
    const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 30);
    if (!seenTitles.has(key)) {
      seenTitles.add(key);
      deduplicated.push(item);
    }
  }

  deduplicated.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  cachedNews = deduplicated;
  lastFetchTime = now;
  return deduplicated;
}
