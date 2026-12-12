import React, { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { articleSummaries as articles } from "../content/articleSummaries.ts";
import { categories } from "../content/practiceData.ts";
import { siteConfig, getCtaLabel, getSecondaryCtaLabel } from "../config/site.ts";
import { Search, X, ArrowRight, Calculator, Stethoscope, Briefcase, Users, Compass, ChevronDown, ChevronUp } from "lucide-react";
import { NewcomerPlanningCalculator } from "../components/NewcomerPlanningCalculator.tsx";
import { useLanguage } from "../context/LanguageContext.tsx";
import { SEO } from "../components/SEO.tsx";
import { ARTICLE_FR_SEO, isFrenchArticleTranslated } from "../config/seoMetadata.ts";
import { buildRouteJsonLd } from "../config/schema.ts";
import { trackCtaClick, trackBookingClick } from "../lib/track.ts";

const CATEGORY_LABELS_FR: Record<string, string> = {
  "registered-accounts": "Comptes enregistrés canadiens",
  investing: "Principes d'investissement",
  protection: "Protection financière",
  "debt-credit": "Dette et crédit",
  family: "Finances familiales",
  retirement: "Retraite",
  newcomers: "Nouveaux arrivants au Canada",
  "decision-making": "Prise de décision financière",
};

export const EducationLibraryPage: React.FC = () => {
  const { language } = useLanguage();
  const prefix = language === "fr" ? "/fr" : "";
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [isRunwayOpen, setIsRunwayOpen] = useState(false);

  const query = searchParams.get("q") || "";
  const selectedCategory = searchParams.get("category") || "all";

  useEffect(() => {
    if (location.hash === "#runway-calculator") {
      setIsRunwayOpen(true);
    }
  }, [location.hash]);

  const handleSearchChange = (newQ: string) => {
    const next = new URLSearchParams(searchParams);
    if (newQ.trim()) {
      next.set("q", newQ);
    } else {
      next.delete("q");
    }
    setSearchParams(next, { replace: true });
  };

  const handleCategorySelect = (catId: string) => {
    const next = new URLSearchParams(searchParams);
    if (catId === "all") {
      next.delete("category");
    } else {
      next.set("category", catId);
    }
    setSearchParams(next);
  };

  // Only guide kinds or all articles? The prompt states 10 finished articles (8 guides, 2 insights).
  // The education library features the guides and articles. Let's filter across all articles or guides.
  // In the attached markdown, it listed 8 articles under Education Library:
  // tfsa-vs-rrsp, investment-risk-vs-goal-risk, fhsa-explained, consumer-proposals-explained,
  // income-depends-on-you, resp-basics, cpp-oas-start-age, new-to-canada-money-basics.
  const isFr = language === "fr";

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      // Category filter
      if (selectedCategory !== "all" && art.category !== selectedCategory) {
        return false;
      }
      // Query filter
      if (query.trim()) {
        const q = query.toLowerCase();
        const frSeo = ARTICLE_FR_SEO[art.slug];
        const matchesTitle =
          art.title.toLowerCase().includes(q) ||
          (frSeo?.title.toLowerCase().includes(q) ?? false);
        const matchesDesc =
          art.description.toLowerCase().includes(q) ||
          (frSeo?.description.toLowerCase().includes(q) ?? false);
        const matchesQuestion = art.question.toLowerCase().includes(q);
        const matchesProblem = art.problem.toLowerCase().includes(q);
        const matchesTags = Array.isArray(art.tags)
          ? art.tags.some((tag) => tag.toLowerCase().includes(q))
          : false;
        return matchesTitle || matchesDesc || matchesQuestion || matchesProblem || matchesTags;
      }
      return true;
    });
  }, [selectedCategory, query]);

  // Counts by category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: articles.length };
    categories.forEach((cat) => {
      counts[cat.id] = articles.filter((a) => a.category === cat.id).length;
    });
    return counts;
  }, []);

  const guideCollectionItems = useMemo(
    () =>
      articles
        .filter((a) => a.kind === "guide")
        .map((a) => ({
          name: isFr ? ARTICLE_FR_SEO[a.slug]?.title || a.title : a.title,
          url: `${prefix}${a.url}`,
        })),
    [isFr, prefix]
  );

  const seoTitle = isFr
    ? "Bibliothèque d'Éducation Financière | Ahmed Bello"
    : "Canadian Financial Education Library | Ahmed Bello";
  const seoDesc = isFr
    ? "Guides pratiques sur les comptes enregistrés canadiens (CELI, REER, CELIAPP), l'assurance vie, le crédit et les finances familiales."
    : "Plain-language guides on Canadian registered accounts (TFSA, RRSP, FHSA), life insurance, credit building, and household money fundamentals.";

  return (
    <div>
      <SEO
        title={seoTitle}
        description={seoDesc}
        canonicalUrl={isFr ? "/fr/education" : "/education"}
        jsonLd={buildRouteJsonLd({
          pathname: `${prefix}/education`,
          title: seoTitle,
          description: seoDesc,
          isFr,
          collectionItems: guideCollectionItems,
        })}
      />

      {/* Header */}
      <section className="section pb-12 pt-4 border-b border-[#d6cebd]">
        <div className="wrap max-w-4xl space-y-5">
          <span className="eyebrow text-xs">
            {language === "fr" ? "Bibliothèque d'éducation financière" : "Financial education library"}
          </span>
          <h1 className="h1 text-[#1c1b18] leading-tight">
            {language === "fr"
              ? "Comprendre les règles avant de choisir le compte."
              : "Understand the rules before you choose the account."}
          </h1>
          <p className="lede text-lg md:text-xl text-[#46423a] leading-relaxed">
            {language === "fr"
              ? "Des explications claires et directes sur le fonctionnement réel des règles financières canadiennes, avec les arbitrages, les erreurs courantes et un lien officiel systématique."
              : "Plain-language explanations of how Canadian money rules actually work, with the trade-offs, the common misunderstandings and a link to the official source every time."}
          </p>

          <div className="p-4 bg-[#ece6da]/60 border border-[#d6cebd] rounded-[2px] text-xs text-[#46423a] leading-relaxed">
            <strong>{language === "fr" ? "Contenu éducatif, pas un conseil." : "Educational content, not advice."}</strong>{" "}
            {language === "fr"
              ? "Cette page propose une formation financière générale. Elle ne constitue pas un conseil financier, fiscal, juridique ou d'investissement personnalisé, ni une offre d'achat ou de vente d'un produit quelconque. Vos circonstances sont uniques, les règles et plafonds évoluent, et les exemples utilisent des chiffres hypothétiques. Vérifiez les informations actuelles auprès des sources officielles et d'un professionnel qualifié avant d'agir."
              : "This page offers general financial education. It is not personalized financial, tax, legal or investment advice, and it is not an offer or solicitation to buy or sell any product. Your circumstances are different, rules and limits change, and examples use hypothetical figures. Confirm current details with the sources listed and with a qualified professional before acting."}{" "}
            <Link to={`${prefix}/disclosures`} className="underline text-[#2e4a3b]">
              {language === "fr" ? "Lire les divulgations complètes →" : "Read the full disclosures →"}
            </Link>
          </div>
        </div>
      </section>

      {/* Targeted Topic Clusters: Specialized Situation & Profession Hubs */}
      <section className="section bg-[#fcfaf5] border-b border-[#d6cebd]">
        <div className="wrap max-w-6xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="eyebrow text-xs uppercase tracking-wider text-[#75581f]">
                {language === "fr" ? "Parcours Spécialisés" : "Targeted Topic Clusters"}
              </span>
              <h2 className="h2 text-[#1c1b18] mt-1 text-2xl md:text-3xl">
                {language === "fr" ? "Guides groupés par situation et profession" : "Guides Grouped by Situation & Profession"}
              </h2>
              <p className="text-sm text-[#46423a] mt-1.5 max-w-2xl leading-relaxed">
                {language === "fr"
                  ? "Accédez directement à nos synthèses statutaires, règles de comptes et outils d'analyse conçus pour votre réalité financière."
                  : "Explore curated statutory rules, registered account strategies, and simulators built for your specific stage of life or career."}
              </p>
            </div>
          </div>
          {/* Statutory Vigilance & Money Blindspots Feature Banner */}
          <div className="p-5 sm:p-6 bg-[#14211a] text-[#f7f3eb] border border-[#d6c298]/40 rounded-[2px] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#d6c298]/20 text-[#d6c298] text-[11px] font-semibold uppercase tracking-wider rounded-[2px]">
                  {language === "fr" ? "Vigilance Réglementaire" : "Statutory Intelligence"}
                </span>
                <span className="text-xs text-[#d6c298]/80 font-medium">
                  {language === "fr" ? "Règles, subventions & pièges fiscaux" : "Verified Rules, Grants & Tax Traps"}
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl text-white font-medium">
                {language === "fr"
                  ? "Pièges financiers canadiens découverts trop tard"
                  : "Costly Canadian Money Blindspots Discovered Too Late"}
              </h3>
              <p className="text-xs sm:text-sm text-[#ece6da]/90 leading-relaxed">
                {language === "fr"
                  ? "Du bon d'études sans dépôt au remboursement SCHL de 25 % et au décalage de déduction REER : les règles méconnues qui coûtent des milliers de dollars."
                  : "From $0 RESP Learning Bonds and 25% CMHC refunds to RRSP deduction deferrals and estate traps: verified statutory rules every Canadian should master."}
              </p>
            </div>
            <Link
              to={`${prefix}/costly-blindspots`}
              className="px-5 py-2.5 bg-[#d6c298] text-[#14211a] hover:bg-white text-xs font-semibold rounded-[2px] transition-colors shrink-0 flex items-center gap-1.5 shadow-xs"
            >
              <span>{language === "fr" ? "Consulter le guide →" : "Explore the Compendium →"}</span>
            </Link>
          </div>

          {/* Flagship Blueprint + Fresh 2026–2027 Practical How-Tos */}
          <div className="p-6 bg-[#f7f3eb] border border-[#d6cebd] rounded-[2px] space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#d6cebd] pb-5">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#75581f] font-semibold uppercase tracking-wider">
                  <span>{isFr ? "Guide Stratégique Phare" : "Flagship Strategic Blueprint"}</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{isFr ? "Fondation en 7 étapes" : "7-Layer Financial Foundation"}</span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl text-[#1c1b18] font-medium">
                  <Link
                    to={`${prefix}/education/canadian-financial-planning-prepare-for-and-against`}
                    className="hover:text-[#2e4a3b] transition-colors"
                  >
                    {isFr
                      ? "Planification financière au Canada : quoi prévoir et contre quoi se protéger"
                      : "Financial Planning in Canada: What to Prepare For and What to Prepare Against"}
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-[#46423a] leading-relaxed">
                  {isFr
                    ? "Bâtir, protéger, préserver et transmettre son patrimoine : les 12 risques majeurs, les outils canadiens (CELI, REER, CELIAPP, REEE, REEI) et l'ordre de priorité en 7 étapes."
                    : "Build wealth, protect wealth, preserve wealth, transfer wealth: the 12 household risks, matching insurance vs. savings, TFSA/RRSP/FHSA tools, and the 7-layer priority order."}
                </p>
              </div>
              <Link
                to={`${prefix}/education/canadian-financial-planning-prepare-for-and-against`}
                className="btn btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-1.5 shrink-0"
              >
                <span>{isFr ? "Lire le plan complet" : "Read Full Blueprint"}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to={`${prefix}/education/how-to-calculate-tfsa-contribution-room-avoid-cra-penalty`}
                className="p-4 bg-[#fcfaf5] border border-[#d6cebd] hover:border-[#2e4a3b] rounded-[2px] transition-colors flex flex-col justify-between gap-2 group"
              >
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#75581f]">
                    {isFr ? "Mode d'emploi · CELI 2026–2027" : "How-To · TFSA Limits"}
                  </span>
                  <h4 className="font-serif text-base text-[#1c1b18] group-hover:text-[#2e4a3b] leading-snug">
                    {isFr
                      ? "Calculer vos droits CELI exacts sans pénalité de 1 %"
                      : "How to Calculate Exact TFSA Room & Avoid 1% Penalties"}
                  </h4>
                </div>
                <span className="text-xs font-semibold text-[#2e4a3b] inline-flex items-center gap-1">
                  {isFr ? "Lire le guide" : "Read guide"} <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to={`${prefix}/education/how-to-solve-asset-rich-cash-poor-retirement-canada`}
                className="p-4 bg-[#fcfaf5] border border-[#d6cebd] hover:border-[#2e4a3b] rounded-[2px] transition-colors flex flex-col justify-between gap-2 group"
              >
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#75581f]">
                    {isFr ? "Mode d'emploi · Retraite & SV" : "How-To · Retirement Liquidity"}
                  </span>
                  <h4 className="font-serif text-base text-[#1c1b18] group-hover:text-[#2e4a3b] leading-snug">
                    {isFr
                      ? "Régler l'effet « riche en actifs, pauvre en liquidités »"
                      : "How to Solve the Asset-Rich, Cash-Poor Retirement Squeeze"}
                  </h4>
                </div>
                <span className="text-xs font-semibold text-[#2e4a3b] inline-flex items-center gap-1">
                  {isFr ? "Lire le guide" : "Read guide"} <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to={`${prefix}/education/how-to-audit-canadian-income-protection-before-investing`}
                className="p-4 bg-[#fcfaf5] border border-[#d6cebd] hover:border-[#2e4a3b] rounded-[2px] transition-colors flex flex-col justify-between gap-2 group"
              >
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#75581f]">
                    {isFr ? "Mode d'emploi · Protection 20 min" : "How-To · Protection Audit"}
                  </span>
                  <h4 className="font-serif text-base text-[#1c1b18] group-hover:text-[#2e4a3b] leading-snug">
                    {isFr
                      ? "Auditer protection du revenu et coussin avant d'investir"
                      : "How to Audit Income Protection & Emergency Buffers"}
                  </h4>
                </div>
                <span className="text-xs font-semibold text-[#2e4a3b] inline-flex items-center gap-1">
                  {isFr ? "Lire le guide" : "Read guide"} <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Islamic Investing Feature */}
            <Link
              to={`${prefix}/investing/islamic-equity`}
              className="p-5 bg-[#14211a] text-[#f7f3eb] border border-[#d6c298] hover:border-[#52b788] rounded-[2px] transition-all group flex flex-col justify-between hover:shadow-md"
            >
              <div>
                <div className="p-2 w-fit bg-[#d6c298]/20 rounded-[2px] text-[#d6c298] mb-3">
                  <span className="font-serif font-bold text-sm tracking-wider">HALAL</span>
                </div>
                <h3 className="font-serif text-lg font-medium text-white group-hover:text-[#d6c298] transition-colors leading-snug">
                  {language === "fr" ? "Investissement Islamique" : "Islamic Investing"}
                </h3>
                <p className="text-xs text-[#ece6da]/80 mt-2 leading-relaxed">
                  {language === "fr"
                    ? "Actions mondiales conformes à la charia (AAOIFI). Intégration CELI, REER et CELIAPP."
                    : "Shari'ah-compliant global equities under AAOIFI screening inside TFSA, RRSP & FHSA."}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#d6c298] pt-4 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                {language === "fr" ? "Cadre Éducatif →" : "Educational Guide →"}
              </span>
            </Link>

            {/* Healthcare & Doctors */}
            <Link
              to={`${prefix}/for/healthcare`}
              className="p-5 bg-[#f7f3eb] border border-[#d6cebd] hover:border-[#2e4a3b] rounded-[2px] transition-all group flex flex-col justify-between hover:shadow-xs"
            >
              <div>
                <div className="p-2 w-fit bg-[#2e4a3b]/10 rounded-[2px] text-[#2e4a3b] mb-3">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#1c1b18] group-hover:text-[#2e4a3b] transition-colors leading-snug">
                  {language === "fr" ? "Santé & Médecins" : "Healthcare & Doctors"}
                </h3>
                <p className="text-xs text-[#625d52] mt-2 leading-relaxed">
                  {language === "fr"
                    ? "Délai d'équivalence, trésorerie de transition et protection du revenu médical."
                    : "Licensing gap planning, credential verification fees, and income protection."}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#2e4a3b] pt-4 flex items-center gap-1">
                {language === "fr" ? "Explorer →" : "Explore hub →"}
              </span>
            </Link>

            {/* Business Owners & CCPCs */}
            <Link
              to={`${prefix}/for/business-owners`}
              className="p-5 bg-[#f7f3eb] border border-[#d6cebd] hover:border-[#2e4a3b] rounded-[2px] transition-all group flex flex-col justify-between hover:shadow-xs"
            >
              <div>
                <div className="p-2 w-fit bg-[#2e4a3b]/10 rounded-[2px] text-[#2e4a3b] mb-3">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#1c1b18] group-hover:text-[#2e4a3b] transition-colors leading-snug">
                  {language === "fr" ? "Entreprises & SPCC" : "Business Owners"}
                </h3>
                <p className="text-xs text-[#625d52] mt-2 leading-relaxed">
                  {language === "fr"
                    ? "Règles fiscales de gains en capital, extraction CDC et plafond de 50k$ de revenu passif."
                    : "Corporate capital gains rules, CDA extraction, and $50k passive income grind."}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#2e4a3b] pt-4 flex items-center gap-1">
                {language === "fr" ? "Explorer →" : "Explore hub →"}
              </span>
            </Link>

            {/* Canadian Families */}
            <Link
              to={`${prefix}/for/families`}
              className="p-5 bg-[#f7f3eb] border border-[#d6cebd] hover:border-[#2e4a3b] rounded-[2px] transition-all group flex flex-col justify-between hover:shadow-xs"
            >
              <div>
                <div className="p-2 w-fit bg-[#2e4a3b]/10 rounded-[2px] text-[#2e4a3b] mb-3">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#1c1b18] group-hover:text-[#2e4a3b] transition-colors leading-snug">
                  {language === "fr" ? "Familles canadiennes" : "Canadian Families"}
                </h3>
                <p className="text-xs text-[#625d52] mt-2 leading-relaxed">
                  {language === "fr"
                    ? "Choc hypothécaire, cumul CELIAPP + RAP (100k$ non taxé) et retraits REEE."
                    : "Mortgage renewal shock, FHSA + HBP stacking, and strategic RESP withdrawals."}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#2e4a3b] pt-4 flex items-center gap-1">
                {language === "fr" ? "Explorer →" : "Explore hub →"}
              </span>
            </Link>

            {/* Newcomers to Canada */}
            <Link
              to={`${prefix}/for/newcomers`}
              className="p-5 bg-[#f7f3eb] border border-[#d6cebd] hover:border-[#2e4a3b] rounded-[2px] transition-all group flex flex-col justify-between hover:shadow-xs"
            >
              <div>
                <div className="p-2 w-fit bg-[#2e4a3b]/10 rounded-[2px] text-[#2e4a3b] mb-3">
                  <Compass className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#1c1b18] group-hover:text-[#2e4a3b] transition-colors leading-snug">
                  {language === "fr" ? "Nouveaux arrivants" : "New to Canada"}
                </h3>
                <p className="text-xs text-[#625d52] mt-2 leading-relaxed">
                  {language === "fr"
                    ? "Bâtir son crédit de zéro, résidence fiscale et simulateur de survie financière."
                    : "Credit building from scratch, tax residency timing, and financial runway simulator."}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#2e4a3b] pt-4 flex items-center gap-1">
                {language === "fr" ? "Explorer →" : "Explore hub →"}
              </span>
            </Link>
          </div>

          {/* Interactive Calculators Quick Matrix */}
          <div className="p-5 bg-[#14211a] text-[#f7f3eb] rounded-[2px] border border-[#2e4a3b] flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <Calculator className="w-6 h-6 text-[#d6c298] shrink-0" />
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#d6c298] font-semibold block">
                  {language === "fr" ? "Outils de Décision Quantitatifs" : "Quantitative Decision Calculators"}
                </span>
                <p className="text-sm font-serif text-white mt-0.5">
                  {language === "fr"
                    ? "Modélisez vos chiffres en temps réel selon les règles officielles de l'ARC et de la Banque du Canada."
                    : "Stress-test your numbers in real time against Canada Revenue Agency and Bank of Canada formulas."}
                </p>
              </div>
            </div>
            <div className="md:shrink-0">
              <Link
                to={`${prefix}/calculators?tab=tfsa-rrsp#calculator-tool`}
                onClick={() => trackCtaClick("education_library_banner", "Compare registered versus taxable growth")}
                className="btn btn-primary text-xs px-5 py-2.5 inline-flex items-center justify-center gap-2 sm:whitespace-nowrap text-center max-w-full"
              >
                <span>
                  {language === "fr"
                    ? "Comparer la croissance enregistrée et imposable →"
                    : "Compare registered versus taxable growth →"}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="py-8 bg-[#fcfaf5] border-b border-[#d6cebd]">
        <div className="wrap max-w-5xl space-y-6">
          {/* Keyword Search Input */}
          <div className="relative max-w-xl">
            <label htmlFor="search-input" className="sr-only">
              Search guides by keyword
            </label>
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#625d52]">
              <Search className="w-4 h-4" aria-hidden="true" />
            </div>
            <input
              id="search-input"
              type="text"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={
                language === "fr"
                  ? "Rechercher par sujet, compte ou question (ex. CELI, REEI, dette, pension)..."
                  : "Search by topic, account, or question (e.g., TFSA, RDSP, debt, pension)..."
              }
              className="field pl-10 pr-9 text-base sm:text-sm w-full bg-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label={language === "fr" ? "Effacer la recherche" : "Clear search query"}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#625d52] hover:text-[#1c1b18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Buttons */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#75581f] mb-2.5">
              {language === "fr" ? "Filtrer par sujet :" : "Filter by topic:"}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label={language === "fr" ? "Filtrer les guides" : "Filter guides by topic"}>
              <button
                type="button"
                onClick={() => handleCategorySelect("all")}
                aria-pressed={selectedCategory === "all"}
                className={`px-3 py-1.5 text-xs font-medium rounded-[2px] border transition-colors cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-[#2e4a3b] text-[#f7f3eb] border-[#2e4a3b]"
                    : "bg-[#f7f3eb] text-[#1c1b18] border-[#d6cebd] hover:border-[#8d8677]"
                }`}
              >
                {language === "fr" ? "Tous les sujets" : "All topics"} ({categoryCounts.all})
              </button>
              {categories.map((cat) => {
                const count = categoryCounts[cat.id] || 0;
                if (count === 0) return null;
                const isSelected = selectedCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    aria-pressed={isSelected}
                    className={`px-3 py-1.5 text-xs font-medium rounded-[2px] border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#2e4a3b] text-[#f7f3eb] border-[#2e4a3b]"
                        : "bg-[#f7f3eb] text-[#1c1b18] border-[#d6cebd] hover:border-[#8d8677]"
                    }`}
                  >
                    {(isFr ? CATEGORY_LABELS_FR[cat.id] : cat.label) || cat.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results count */}
          <div className="flex items-center justify-between text-xs text-[#625d52] pt-2">
            <span>
              {language === "fr"
                ? `Affichage de ${filteredArticles.length} guide${filteredArticles.length > 1 ? "s" : ""}`
                : `Showing ${filteredArticles.length} ${filteredArticles.length === 1 ? "article" : "articles"}`}
              {query && (language === "fr" ? ` correspondant à « ${query} »` : ` matching “${query}”`)}
            </span>
            {(query || selectedCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchParams({});
                }}
                className="underline text-[#2e4a3b] hover:text-[#1c1b18] cursor-pointer"
              >
                {language === "fr" ? "Réinitialiser les filtres" : "Reset filters"}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Article Cards Grid or Empty State */}
      <section className="section">
        <div className="wrap max-w-5xl space-y-8">
          {filteredArticles.length === 0 ? (
            <div className="p-12 text-center bg-[#fcfaf5] border border-[#d6cebd] rounded-[2px] space-y-4">
              <h2 className="h3 text-[#1c1b18]">
                {language === "fr" ? "Aucun article trouvé" : "No articles found"}
              </h2>
              <p className="text-sm text-[#625d52] max-w-md mx-auto">
                {language === "fr"
                  ? "Aucun guide ne correspond à vos critères de recherche. Essayez un autre terme ou réinitialisez le filtre."
                  : "No guides matched your search criteria. Try a different search term or clear the filter."}
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="btn btn-primary text-xs py-2 px-4 cursor-pointer"
              >
                {language === "fr" ? "Afficher tous les articles" : "Show all articles"}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredArticles.map((art) => {
                  const cat = categories.find((c) => c.id === art.category);
                  const frSeo = isFr ? ARTICLE_FR_SEO[art.slug] : undefined;
                  const displayTitle = frSeo?.title || art.title;
                  const displayDescription = frSeo?.description || art.description;
                  const categoryLabel =
                    (isFr && cat ? CATEGORY_LABELS_FR[cat.id] : cat?.label) || art.category;
                  return (
                    <article
                      key={art.slug}
                      className="card-editorial p-6 sm:p-7 flex flex-col justify-between hover:border-[#2e4a3b] transition-colors group"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs text-[#625d52]">
                          <span className="font-semibold text-[#2e4a3b] uppercase tracking-wider text-[0.7rem]">
                            {categoryLabel}
                          </span>
                          <span>/</span>
                          <span>
                            {art.readingMinutes} {language === "fr" ? "min de lecture" : "min read"}
                          </span>
                        </div>

                        <h3 className="h3 text-[#1c1b18] group-hover:text-[#2e4a3b] transition-colors leading-snug">
                          <Link to={`${prefix}${art.url}`}>{displayTitle}</Link>
                        </h3>

                        <p className="text-sm text-[#46423a] leading-relaxed">
                          {displayDescription}
                        </p>

                        {!isFr && (
                          <p className="text-xs text-[#625d52] pt-2 border-t border-[#ece6da]">
                            <strong className="text-[#1c1b18]">The question:</strong>{" "}
                            {art.question}
                          </p>
                        )}
                        {isFr && !isFrenchArticleTranslated(art.slug) && (
                          <p className="text-[11px] font-medium text-[#75581f] pt-2 border-t border-[#ece6da]">
                            Texte complet en anglais
                          </p>
                        )}
                      </div>

                      <div className="pt-5 border-t border-[#ece6da] mt-5 flex items-center justify-between">
                        <Link
                          to={`${prefix}${art.url}`}
                          className="text-xs font-semibold text-[#2e4a3b] flex items-center gap-1 group-hover:underline"
                        >
                          <span>{language === "fr" ? "Lire l'article" : "Read the article"}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <span className="text-xs text-[#625d52]">
                          {art.sourcesCount} {language === "fr" ? "sources officielles" : "sources"}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Interactive Tool: Newcomer Financial Planning Runway Calculator (CSS-collapsible drawer to keep mobile compact while retaining HTML in DOM) */}
      <section id="runway-calculator" className="section bg-[#f7f3eb] border-t border-[#d6cebd]">
        <div className="wrap max-w-5xl space-y-6">
          <div className="card-editorial p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="eyebrow text-xs text-[#75581f] block">
                {language === "fr" ? "Outil de planification" : "Interactive Planning Tool"}
              </span>
              <h2 className="font-serif text-xl sm:text-2xl text-[#1c1b18]">
                {language === "fr"
                  ? "Simulateur de réserve financière de 1re année au Canada"
                  : "First-Year Canadian Financial Runway Calculator"}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsRunwayOpen((prev) => !prev)}
              aria-expanded={isRunwayOpen}
              className="btn btn-ghost text-xs px-4 py-2 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>
                {isRunwayOpen
                  ? language === "fr"
                    ? "Masquer le calculateur"
                    : "Hide calculator"
                  : language === "fr"
                  ? "Ouvrir le calculateur"
                  : "Open calculator"}
              </span>
              {isRunwayOpen ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <div className={isRunwayOpen ? "block" : "hidden"}>
            <NewcomerPlanningCalculator />
          </div>
        </div>
      </section>

      {/* How these guides are written */}
      <section className="section bg-[#fcfaf5] border-y border-[#d6cebd]">
        <div className="wrap max-w-4xl space-y-6">
          <h2 className="h2 text-[#1c1b18]">
            {language === "fr" ? "Comment ces guides sont rédigés" : "How these guides are written"}
          </h2>
          <ul className="space-y-3 prose-editorial text-sm md:text-base text-[#46423a]">
            <li>
              {language === "fr"
                ? "Chaque guide répond à une question unique, puis en détaille le cadre légal, un exemple chiffré réaliste, les erreurs courantes et les arbitrages."
                : "Each one answers a single question, then explains the concept, a hypothetical example, common misunderstandings and the trade-offs."}
            </li>
            <li>
              {language === "fr"
                ? "Tous les montants et plafonds proviennent de l'Agence du revenu du Canada et de sources officielles, sont datés et comportent des liens directs vérifiables."
                : "Figures come from the Canada Revenue Agency and other official sources, are dated, and are linked so you can check them."}
            </li>
            <li>
              {language === "fr"
                ? "Les exemples utilisent des chiffres hypothétiques à vocation purement pédagogique. Rien ici ne constitue une prévision ou une promesse de rendement."
                : "Examples use hypothetical numbers and are labelled as such. Nothing here is a prediction or a promise."}
            </li>
            <li>
              {language === "fr" ? (
                <>
                  Consultez nos{" "}
                  <Link to={`${prefix}/standards`} className="underline text-[#2e4a3b]">
                    normes éditoriales complètes
                  </Link>
                  , ou transmettez-moi votre question si un sujet manque à l'appel.
                </>
              ) : (
                <>
                  Read the full{" "}
                  <Link to={`${prefix}/standards`} className="underline text-[#2e4a3b]">
                    editorial standards
                  </Link>
                  , or tell me if a guide is missing the answer to your question. It may become the next one.
                </>
              )}
            </li>
          </ul>
        </div>
      </section>

      {/* Didn't find your question? CTA */}
      <section className="section text-center">
        <div className="wrap max-w-3xl space-y-6">
          <h2 className="h2 text-[#1c1b18]">
            {language === "fr" ? "Vous n'avez pas trouvé votre question ?" : "Didn’t find your question?"}
          </h2>
          <p className="lede text-base md:text-lg text-[#46423a] max-w-xl mx-auto">
            {language === "fr"
              ? "Dites-moi ce que vous essayez de comprendre. Votre question pourrait faire l'objet du prochain guide, et je pourrai vous orienter vers la bonne ressource statutaire."
              : "Tell me what you are trying to understand. Your question may become the next guide, and I can point you to the right source or professional."}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={siteConfig.schedulingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackBookingClick("education_library_bottom")}
              className="btn btn-primary text-base px-8 py-3"
            >
              {getCtaLabel(isFr)}
            </a>
            <Link to={`${prefix}/contact`} className="arrow-link text-sm font-medium text-[#2e4a3b]">
              {getSecondaryCtaLabel(isFr)} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="text-xs text-[#625d52]">
            {language === "fr" ? "Des explications claires, à votre rythme." : "Plain-language guidance, at your own pace."}
          </p>
        </div>
      </section>
    </div>
  );
};
