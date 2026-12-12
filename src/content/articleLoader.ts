import type { Article } from "./types.ts";
import { ARTICLE_CHUNK_MAP, type ArticleChunkId } from "./articleSummaries.ts";
import { applyArticleEnrichment } from "./articleEnrichments.ts";

const articleCache = new Map<string, Article>();
const chunkPromiseCache = new Map<ArticleChunkId, Promise<void>>();

function normalizeArticleDates(art: Article): Article {
  return {
    ...art,
    datePublished: art.datePublished || "2025-01-15T08:00:00-05:00",
    dateModified: art.dateModified || "2026-11-05T09:00:00-05:00",
  };
}

function cacheGroup(items: Article[]): void {
  for (const item of items) {
    if (!item.heldForReview) {
      articleCache.set(item.slug, normalizeArticleDates(applyArticleEnrichment(item)));
    }
  }
}

async function loadChunk(chunkId: ArticleChunkId): Promise<void> {
  const existing = chunkPromiseCache.get(chunkId);
  if (existing) return existing;

  const promise = (async () => {
    switch (chunkId) {
      case "rdsp": {
        const mod = await import("./rdspArticle.ts");
        cacheGroup([mod.rdspArticle]);
        break;
      }
      case "fp": {
        const mod = await import("./financialPlanningAndHowToArticles.ts");
        cacheGroup(mod.financialPlanningAndHowToArticles);
        break;
      }
      case "dec2026": {
        const mod = await import("./december2026TrendingArticles.ts");
        cacheGroup(mod.december2026TrendingArticles);
        break;
      }
      case "provincial": {
        const mod = await import("./provincialInvestmentArticles.ts");
        cacheGroup(mod.provincialInvestmentArticles);
        break;
      }
      case "core1": {
        const mod = await import("./coreArticlesPart1.ts");
        cacheGroup(mod.coreArticlesPart1);
        break;
      }
      case "core2": {
        const mod = await import("./coreArticlesPart2.ts");
        cacheGroup(mod.coreArticlesPart2);
        break;
      }
      case "atlantic": {
        const mod = await import("./atlanticAndNicheArticles.ts");
        cacheGroup(mod.atlanticAndNicheArticles);
        break;
      }
    }
  })();

  chunkPromiseCache.set(chunkId, promise);
  return promise;
}

export function getCachedArticle(slug: string | undefined): Article | undefined {
  if (!slug) return undefined;
  return articleCache.get(slug);
}

export async function loadArticleBySlug(slug: string | undefined): Promise<Article | undefined> {
  if (!slug) return undefined;
  const cached = articleCache.get(slug);
  if (cached) return cached;

  const chunkId = ARTICLE_CHUNK_MAP[slug];
  if (!chunkId) return undefined;

  await loadChunk(chunkId);
  return articleCache.get(slug);
}
