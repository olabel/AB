import type { Article } from "./types.ts";
import {
  ARTICLE_FR_TRANSLATIONS_PART_1,
  type ArticleFrTranslation,
} from "./articleFrTranslationsPart1.ts";
import { ARTICLE_FR_TRANSLATIONS_PART_2 } from "./articleFrTranslationsPart2.ts";

export type { ArticleFrTranslation };

export const ARTICLE_FR_TRANSLATIONS: Record<string, ArticleFrTranslation> = {
  ...ARTICLE_FR_TRANSLATIONS_PART_1,
  ...ARTICLE_FR_TRANSLATIONS_PART_2,
};

export function localizeArticle(article: Article, isFr: boolean): Article {
  if (!isFr) return article;
  const translation = ARTICLE_FR_TRANSLATIONS[article.slug];
  if (!translation) return article;

  const { sourceNotes, ...fields } = translation;
  return {
    ...article,
    ...fields,
    sources: sourceNotes
      ? article.sources.map((src, idx) => ({
          ...src,
          note: sourceNotes[idx] || src.note,
        }))
      : article.sources,
  };
}
