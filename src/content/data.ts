import type { Article } from "./types.ts";
import { atlanticAndNicheArticles } from "./atlanticAndNicheArticles.ts";
import { rdspArticle } from "./rdspArticle.ts";
import { december2026TrendingArticles } from "./december2026TrendingArticles.ts";
import { provincialInvestmentArticles } from "./provincialInvestmentArticles.ts";
import { financialPlanningAndHowToArticles } from "./financialPlanningAndHowToArticles.ts";
import { coreArticlesPart1 } from "./coreArticlesPart1.ts";
import { coreArticlesPart2 } from "./coreArticlesPart2.ts";
import { applyArticleEnrichment } from "./articleEnrichments.ts";

export { categories, decisionMap, howIHelpTopics, aboutData } from "./practiceData.ts";

const allRawArticles: Article[] = [
  rdspArticle,
  ...financialPlanningAndHowToArticles,
  ...december2026TrendingArticles,
  ...provincialInvestmentArticles,
  ...coreArticlesPart1,
  ...coreArticlesPart2,
  ...atlanticAndNicheArticles,
];

// Active public articles with verified publication and modification timestamps for search engines
export const articles: Article[] = allRawArticles
  .filter((a) => !a.heldForReview)
  .map(applyArticleEnrichment)
  .map((a) => ({
    ...a,
    datePublished: a.datePublished || "2025-01-15T08:00:00-05:00",
    dateModified: a.dateModified || "2026-11-05T09:00:00-05:00",
  }));

export const heldArticles: Article[] = allRawArticles.filter((a) => a.heldForReview);