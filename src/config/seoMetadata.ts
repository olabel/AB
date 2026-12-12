export const SITE_URL = "https://www.ahmedbello.com";
export const BRAND_NAME = "Ahmed Bello";
export const MAX_TITLE_LENGTH = 60;
export const MAX_DESCRIPTION_LENGTH = 155;

export interface RouteSeoEntry {
  path: string;
  basePath: string;
  lang: "en-CA" | "fr-CA";
  title: string;
  description: string;
  heading: string;
  summary: string;
  ogType?: "website" | "article";
  priority?: string;
  changefreq?: "weekly" | "monthly" | "yearly";
  noIndex?: boolean;
}

export interface ArticleFrSeoEntry {
  seoTitle: string;
  title: string;
  description: string;
}

/**
 * Formats page titles to strictly stay within 60 characters without truncation ellipses.
 */
export function formatStrictTitle(
  rawTitle: string,
  brand = BRAND_NAME,
  maxLen = MAX_TITLE_LENGTH
): string {
  const brandSuffix = ` | ${brand}`;
  const clean = rawTitle.replace(/\s+/g, " ").trim();

  if (clean.includes(brand) || clean.includes("|")) {
    if (clean.length <= maxLen) return clean;
    const slice = clean.slice(0, maxLen);
    const lastSpace = slice.lastIndexOf(" ");
    return (lastSpace > 20 ? slice.slice(0, lastSpace) : slice).trim();
  }

  const withBrand = `${clean}${brandSuffix}`;
  if (withBrand.length <= maxLen) return withBrand;

  const allowed = maxLen - brandSuffix.length;
  const slice = clean.slice(0, allowed);
  const lastSpace = slice.lastIndexOf(" ");
  const trimmed = (lastSpace > 15 ? slice.slice(0, lastSpace) : slice).trim();
  return `${trimmed}${brandSuffix}`;
}

export function normalizeRoutePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
}

export function getBasePath(pathname: string): string {
  const norm = normalizeRoutePath(pathname);
  if (norm === "/fr") return "/";
  if (norm.startsWith("/fr/")) return norm.slice(3);
  return norm;
}

export function getCanonicalUrl(pathname: string): string {
  const norm = normalizeRoutePath(pathname);
  return norm === "/" ? `${SITE_URL}/` : `${SITE_URL}${norm}`;
}

export function getLanguageUrls(pathname: string): {
  enUrl: string;
  frUrl: string;
  canonicalUrl: string;
} {
  const norm = normalizeRoutePath(pathname);
  const basePath = getBasePath(norm);
  const enUrl = basePath === "/" ? `${SITE_URL}/` : `${SITE_URL}${basePath}`;
  const frUrl = basePath === "/" ? `${SITE_URL}/fr` : `${SITE_URL}/fr${basePath}`;
  const canonicalUrl = getCanonicalUrl(norm);
  return { enUrl, frUrl, canonicalUrl };
}

export const CORE_ROUTES_SEO: RouteSeoEntry[] = [
  // =========================================================================
  // ENGLISH CORE ROUTES
  // =========================================================================
  {
    path: "/",
    basePath: "/",
    lang: "en-CA",
    title: "Ahmed Bello | Financial Planning in Dieppe, NB",
    description:
      "Tax-efficient wealth strategy, income protection, and registered account planning for Canadian families, CCPCs, healthcare pros, and newcomers.",
    heading: "Financial planning for families, business owners & healthcare professionals.",
    summary:
      "Plain-language Canadian financial education on registered accounts (TFSA, RRSP, FHSA), income protection, debt restructuring, and family money decisions.",
    priority: "1.0",
    changefreq: "weekly",
  },
  {
    path: "/how-i-help",
    basePath: "/how-i-help",
    lang: "en-CA",
    title: "How I Help: Structured Financial Guidance | Ahmed Bello",
    description:
      "Explore Ahmed Bello's educational framework: goal prioritization, registered tax shelters, family income protection, and debt strategies in Canada.",
    heading: "How I Help: Structured Financial Guidance",
    summary:
      "A transparent framework for organizing family finances: prioritizing immediate liquidity, sheltering capital, and protecting against income disruption.",
    priority: "0.9",
    changefreq: "monthly",
  },
  {
    path: "/education",
    basePath: "/education",
    lang: "en-CA",
    title: "Canadian Financial Education Library | Ahmed Bello",
    description:
      "Plain-language guides on Canadian registered accounts (TFSA, RRSP, FHSA), life insurance, credit building, and household money fundamentals.",
    heading: "Canadian Financial Education Library",
    summary:
      "Explore plain-language guides on TFSA vs RRSP, the FHSA, Home Buyers' Plan, newcomer credit building, and family income protection.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/what-changed",
    basePath: "/what-changed",
    lang: "en-CA",
    title: "Canada New Laws & 2027 Money Rules | Ahmed Bello",
    description:
      "Dec 2026 Canadian law updates: Bill C-43, Jan 1 CPP cut to 5.75%, $7,500 TFSA, Dec 31 cutoffs, Open Banking, IRCC 2027–2029 plan & CRTC fee ban.",
    heading: "2026–2027 Canadian New Laws & Money Rules",
    summary:
      "Verified December 2026 briefing covering Bill C-43, Jan 1 2027 5.75% CPP rate, $7,500 TFSA, Dec 31 cutoffs, Open Banking & 2027–2029 immigration targets.",
    priority: "0.95",
    changefreq: "weekly",
  },
  {
    path: "/costly-blindspots",
    basePath: "/costly-blindspots",
    lang: "en-CA",
    title: "Costly Canadian Money Blindspots | Ahmed Bello",
    description:
      "Verified Canadian financial blindspots, overlooked government grants, and tax traps that families and professionals discover too late.",
    heading: "Costly Canadian Money Blindspots",
    summary:
      "Critical statutory rules, government grants, and tax traps across family savings, home buying, retirement, and estate planning in Canada.",
    priority: "0.95",
    changefreq: "weekly",
  },
  {
    path: "/insights",
    basePath: "/insights",
    lang: "en-CA",
    title: "Financial Insights & Strategic Essays | Ahmed Bello",
    description:
      "Analytical essays on Canadian mortgage renewals, CCPC passive income limits, capital gains, and family financial planning.",
    heading: "Financial Insights & Strategic Essays",
    summary:
      "Comprehensive analytical essays examining Canadian mortgage renewals, statutory liquidity reserves, corporate tax rules, and estate planning.",
    priority: "0.85",
    changefreq: "weekly",
  },
  {
    path: "/for/healthcare",
    basePath: "/for/healthcare",
    lang: "en-CA",
    title: "Financial Planning for Healthcare | Ahmed Bello",
    description:
      "Financial education for Canadian doctors, nurses, and medical professionals managing licensing, incorporation, and income protection.",
    heading: "Financial Planning for Healthcare Workers & Physicians",
    summary:
      "Strategies for incorporated physicians, nurses, and internationally trained medical professionals handling Canadian taxes and income protection.",
    priority: "0.85",
    changefreq: "weekly",
  },
  {
    path: "/for/business-owners",
    basePath: "/for/business-owners",
    lang: "en-CA",
    title: "CCPC Tax Efficiency & SBD Strategy | Ahmed Bello",
    description:
      "Understand corporate tax integration, the $50,000 small business passive income threshold, CDA extraction, and succession planning.",
    heading: "Financial Strategy for Business Owners & CCPCs",
    summary:
      "Guidance on corporate holding companies, passive income thresholds, Capital Dividend Account (CDA) distributions, and succession liquidity.",
    priority: "0.85",
    changefreq: "weekly",
  },
  {
    path: "/for/families",
    basePath: "/for/families",
    lang: "en-CA",
    title: "Financial Guidance for Families | Ahmed Bello",
    description:
      "Practical financial education for Canadian families: RESP & RDSP grants, term life insurance, mortgage renewals, and estate planning basics.",
    heading: "Financial Decision-Making for Canadian Families",
    summary:
      "Maximizing the Canada Education Savings Grant (CESG), sizing term insurance, and balancing mortgage payoff with registered savings.",
    priority: "0.85",
    changefreq: "weekly",
  },
  {
    path: "/for/newcomers",
    basePath: "/for/newcomers",
    lang: "en-CA",
    title: "Newcomer Financial Guide Canada | Ahmed Bello",
    description:
      "Understand Canadian banking, credit building, cash reserves, and TFSA, RRSP, and FHSA rules with our first-year newcomer guide.",
    heading: "First-Year Financial Guide for Newcomers to Canada",
    summary:
      "Step-by-step guidance on building Canadian credit history, setting up liquid reserves, and opening registered tax-sheltered accounts.",
    priority: "0.85",
    changefreq: "weekly",
  },
  {
    path: "/calculators",
    basePath: "/calculators",
    lang: "en-CA",
    title: "Canadian Financial Planning Calculators | Ahmed Bello",
    description:
      "Compare TFSA vs. RRSP vs. FHSA growth, newcomer financial runway, mortgage renewals, and CCPC passive income in real time.",
    heading: "Stress-test your financial choices before taking action.",
    summary:
      "Model real Canadian financial scenarios using current CRA contribution limits, tax rules, and compound growth formulas.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/calculators/amt",
    basePath: "/calculators/amt",
    lang: "en-CA",
    title: "Alternative Minimum Tax Calculator Canada | Ahmed Bello",
    description:
      "Estimate whether Canada's alternative minimum tax applies to you. Free calculator for capital gains, dividends, donations and carry-forward.",
    heading: "Alternative Minimum Tax (AMT) Calculator Canada",
    summary:
      "Model how post-2024 federal AMT reforms (Bills C-59 and C-69) affect capital gains, dividends, donations, and 7-year recovery.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/calculators/newcomer-runway",
    basePath: "/calculators/newcomer-runway",
    lang: "en-CA",
    title: "Newcomer Cash Runway Calculator Canada | Ahmed Bello",
    description:
      "Calculate your first-year settlement cash buffer in Canada during credential verification, licensing exams, and household transition.",
    heading: "Newcomer First-Year Cash Runway Calculator",
    summary:
      "Plan emergency liquidity for internationally trained professionals and newcomers navigating Canadian settlement timelines.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/calculators/mortgage-renewal",
    basePath: "/calculators/mortgage-renewal",
    lang: "en-CA",
    title: "Mortgage Renewal Shock Calculator Canada | Ahmed Bello",
    description:
      "Measure your Canadian mortgage renewal payment shock at 2.75% BoC policy rate (4.95% prime) and compare prepaying vs keeping TFSA reserves.",
    heading: "Canadian Mortgage Renewal Shock & TFSA Trade-Off Analyzer",
    summary:
      "Calculate monthly mortgage payment changes on renewal and weigh prepaying principal against preserving tax-free TFSA compounding.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/calculators/tfsa-vs-rrsp",
    basePath: "/calculators/tfsa-vs-rrsp",
    lang: "en-CA",
    title: "TFSA vs RRSP Tax Arbitrage Calculator | Ahmed Bello",
    description:
      "Compare TFSA ($7,500 2027 cap) vs RRSP ($35,390) after-tax retirement wealth using your current and expected future marginal tax rates.",
    heading: "TFSA vs. RRSP Marginal Tax Rate Comparison Calculator",
    summary:
      "Model after-tax terminal wealth between TFSA and RRSP contributions with automatic refund reinvestment and OAS impact context.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/calculators/ccpc-passive-income",
    basePath: "/calculators/ccpc-passive-income",
    lang: "en-CA",
    title: "CCPC $50k Passive Income Grind Calculator | Ahmed Bello",
    description:
      "Calculate your federal 5:1 Small Business Deduction clawback above $50,000 AAII across Ontario, New Brunswick, and Nova Scotia.",
    heading: "CCPC $50,000 Passive Income & SBD Grind Calculator",
    summary:
      "Quantify Subsection 125(5.1) Small Business Deduction erosion and extra corporate tax across decoupled (ON, NB) and NS rules.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/investing/islamic-equity",
    basePath: "/investing/islamic-equity",
    lang: "en-CA",
    title: "Islamic Equity Investing in Canada | Ahmed Bello",
    description:
      "Educational guide on Shari'ah-compliant global equity investing under AAOIFI standards and Canadian TFSA, RRSP, FHSA, and RESP accounts.",
    heading: "Shari'ah-Compliant Global Equity Index Investing in Canada: Principles, Benchmarks & Tax Shelters.",
    summary:
      "Understand Shari'ah equity screening, benchmark index tracking (MSCI ACWI Islamic Index), and Canadian registered account options.",
    priority: "0.95",
    changefreq: "weekly",
  },
  {
    path: "/atlantic-canada",
    basePath: "/atlantic-canada",
    lang: "en-CA",
    title: "Financial Planning Dieppe, Moncton & NB | Ahmed Bello",
    description:
      "Financial planning in Dieppe, Moncton, NB and Atlantic Canada: 2.5% NB CCPC tax, transfer taxes, probate fees, AIP settlement, and TFSA/RRSP strategy.",
    heading: "Financial planning built around New Brunswick and Atlantic Canada rules.",
    summary:
      "Provincial corporate tax, 1.0% New Brunswick Real Property Transfer Tax, probate rules across NB/NS/PEI/NL, and Atlantic Immigration Program planning.",
    priority: "0.95",
    changefreq: "weekly",
  },
  {
    path: "/ontario",
    basePath: "/ontario",
    lang: "en-CA",
    title: "Ontario Wealth & Tax-Sheltered Investing | Ahmed Bello",
    description:
      "Ontario investing & tax planning: 53.53% surtax brackets, 1.5% Estate Administration Tax, 11.2% CCPC rate, LTT rebates, TFSA, RRSP & FHSA.",
    heading: "Tax-sheltered investing and estate clarity built around Ontario rules.",
    summary:
      "Ontario surtax brackets up to 53.53%, 1.5% Estate Administration Tax (probate), July 2026 11.2% CCPC rate vs. 50.17% passive tax, and LTT rebates.",
    priority: "0.95",
    changefreq: "weekly",
  },
  {
    path: "/about",
    basePath: "/about",
    lang: "en-CA",
    title: "About Ahmed Bello | Financial Solutions Canada",
    description:
      "Independent Canadian financial educator helping families understand registered accounts (TFSA, RRSP, FHSA), insurance, and money decisions.",
    heading: "I would rather you understand than agree.",
    summary:
      "Independent financial professional helping individuals and families across Canada make intentional, informed money decisions through education.",
    priority: "0.75",
    changefreq: "monthly",
  },
  {
    path: "/careers",
    basePath: "/careers",
    lang: "en-CA",
    title: "Practice Expansion & Careers | Ahmed Bello",
    description:
      "Canadian provincial LLQP licensing support, case co-planning, and independent financial practice mentorship with Ahmed Bello.",
    heading: "Independent Financial Practice Mentorship",
    summary:
      "Learn how candidates prepare for provincial LLQP licensing and build an independent financial solutions practice across Canada.",
    priority: "0.85",
    changefreq: "weekly",
  },
  {
    path: "/contact",
    basePath: "/contact",
    lang: "en-CA",
    title: "Start a Financial Conversation | Ahmed Bello",
    description:
      "Send a financial question directly to Ahmed Bello on TFSA, RRSP, FHSA, income protection, or mortgage renewals with clear, plain-language answers.",
    heading: "Start a Conversation with Ahmed Bello",
    summary:
      "Send your questions about Canadian registered accounts, income protection, debt repayment, or newcomer finances directly to Ahmed Bello.",
    priority: "0.8",
    changefreq: "monthly",
  },
  {
    path: "/disclosures",
    basePath: "/disclosures",
    lang: "en-CA",
    title: "Regulatory Disclosures & Scope | Ahmed Bello",
    description:
      "Canadian provincial licensing disclosures, regulatory oversight, compensation transparency, and practice scope boundaries for Ahmed Bello.",
    heading: "Regulatory Disclosures & Professional Scope",
    summary:
      "Full disclosure of provincial financial licensing across Canada, compensation transparency, and educational scope boundaries.",
    priority: "0.5",
    changefreq: "yearly",
  },
  {
    path: "/standards",
    basePath: "/standards",
    lang: "en-CA",
    title: "Editorial Standards & Sources | Ahmed Bello",
    description:
      "How financial guides on this website are researched, verified against official Canadian government sources, dated, and reviewed.",
    heading: "Editorial Standards & Verification Framework",
    summary:
      "Our commitment to factual accuracy, official regulatory citations, transparent arithmetic, and timely corrections.",
    priority: "0.5",
    changefreq: "yearly",
  },
  {
    path: "/privacy",
    basePath: "/privacy",
    lang: "en-CA",
    title: "Privacy Notice & Data Protection | Ahmed Bello",
    description:
      "How personal information from enquiries is handled, protected, and kept private under Canadian PIPEDA and CASL standards.",
    heading: "Privacy Notice & Client Confidentiality",
    summary:
      "PIPEDA-compliant privacy notice detailing how enquiry details are collected, safeguarded, and handled confidentially.",
    priority: "0.5",
    changefreq: "yearly",
  },
  {
    path: "/terms",
    basePath: "/terms",
    lang: "en-CA",
    title: "Website Terms of Use | Ahmed Bello",
    description:
      "Terms and ground rules for using this Canadian financial education website, intellectual property, and limitations of liability.",
    heading: "Website Terms of Use",
    summary:
      "Clear legal terms governing website access, educational copyright, and financial disclaimer boundaries.",
    priority: "0.5",
    changefreq: "yearly",
  },
  {
    path: "/confirm-subscription",
    basePath: "/confirm-subscription",
    lang: "en-CA",
    title: "Subscription Confirmed | Ahmed Bello",
    description: "Your educational newsletter subscription preference has been verified.",
    heading: "Subscription Preferences Confirmed",
    summary:
      "Your email address has been verified for Canadian financial education briefings.",
    noIndex: true,
  },
  {
    path: "/sign",
    basePath: "/sign",
    lang: "en-CA",
    title: "Client Hand-Signature & PDF Assembly Tool | Ahmed Bello",
    description:
      "Paperless client hand-signature workspace for touch and stylus PDF execution, optional advisor attestation, and client-side SHA-256 verification.",
    heading: "Client Hand-Signature & Document Assembly Tool",
    summary:
      "Client-side touch and stylus PDF signature capture tool with optional advisor attestation and SHA-256 output checksum.",
    noIndex: true,
  },
  {
    path: "/client-signature",
    basePath: "/client-signature",
    lang: "en-CA",
    title: "Client Hand-Signature & PDF Assembly Tool | Ahmed Bello",
    description:
      "Paperless client hand-signature workspace for touch and stylus PDF execution, optional advisor attestation, and client-side SHA-256 verification.",
    heading: "Client Hand-Signature & Document Assembly Tool",
    summary:
      "Client-side touch and stylus PDF signature capture tool with optional advisor attestation and SHA-256 output checksum.",
    noIndex: true,
  },

  // =========================================================================
  // FRENCH CORE ROUTES
  // =========================================================================
  {
    path: "/fr",
    basePath: "/",
    lang: "fr-CA",
    title: "Ahmed Bello | Planification financière à Dieppe, NB",
    description:
      "Stratégie patrimoniale fiscalement efficiente et protection du revenu pour familles canadiennes, SPCC, professionnels de santé et nouveaux arrivants.",
    heading: "Planification financière pour familles, entrepreneurs et soignants au Canada.",
    summary:
      "Éducation financière claire au Canada : régimes enregistrés (CELI, REER, CELIAPP), protection du revenu familial et décisions patrimoniales.",
    priority: "0.95",
    changefreq: "weekly",
  },
  {
    path: "/fr/how-i-help",
    basePath: "/how-i-help",
    lang: "fr-CA",
    title: "Comment J'Accompagne Vos Décisions | Ahmed Bello",
    description:
      "Approche d'Ahmed Bello : priorisation des objectifs, régimes enregistrés (CELI, REER), protection du revenu et stratégies de dette.",
    heading: "Comment J'Accompagne Vos Décisions Financières",
    summary:
      "Un cadre méthodique pour organiser vos finances personnelles, protéger votre foyer et optimiser vos comptes enregistrés.",
    priority: "0.86",
    changefreq: "monthly",
  },
  {
    path: "/fr/education",
    basePath: "/education",
    lang: "fr-CA",
    title: "Bibliothèque d'Éducation Financière | Ahmed Bello",
    description:
      "Guides pratiques sur les comptes enregistrés canadiens (CELI, REER, CELIAPP), l'assurance vie, le crédit et les finances familiales.",
    heading: "Bibliothèque d'Éducation Financière au Canada",
    summary:
      "Consultez nos guides sur le CELI, le REER, le CELIAPP, le crédit canadien et la protection financière.",
    priority: "0.86",
    changefreq: "weekly",
  },
  {
    path: "/fr/what-changed",
    basePath: "/what-changed",
    lang: "fr-CA",
    title: "Lois & règles financières Canada 2026 | Ahmed Bello",
    description:
      "Mises à jour déc. 2026 : projet C-43, baisse RPC à 5,75 %, CELI 7 500 $, échéances 31 déc., système bancaire ouvert, IRCC 2027-2029 et frais CRTC.",
    heading: "Nouvelles lois canadiennes et règles financières 2026–2027",
    summary:
      "Analyse de décembre 2026 sur le projet C-43, le taux RPC à 5,75 %, le CELI à 7 500 $, les échéances de fin d'année et le plan d'immigration 2027-2029.",
    priority: "0.90",
    changefreq: "weekly",
  },
  {
    path: "/fr/costly-blindspots",
    basePath: "/costly-blindspots",
    lang: "fr-CA",
    title: "Pièges Financiers Coûteux au Canada | Ahmed Bello",
    description:
      "Règles financières méconnues au Canada : subventions oubliées, délais légaux et pièges fiscaux découverts trop tard. Actions concrètes.",
    heading: "Pièges Financiers Coûteux au Canada",
    summary:
      "Règles statutaires, subventions fédérales et pièges fiscaux souvent découverts trop tard par les ménages canadiens.",
    priority: "0.90",
    changefreq: "weekly",
  },
  {
    path: "/fr/insights",
    basePath: "/insights",
    lang: "fr-CA",
    title: "Perspectives & Analyses Stratégiques | Ahmed Bello",
    description:
      "Essais analytiques sur le renouvellement hypothécaire canadien, les seuils de revenu passif des SPCC et la transmission patrimoniale.",
    heading: "Perspectives & Analyses Stratégiques",
    summary:
      "Analyses approfondies sur le renouvellement hypothécaire, les réserves de liquidité et la fiscalité des sociétés.",
    priority: "0.81",
    changefreq: "weekly",
  },
  {
    path: "/fr/for/healthcare",
    basePath: "/for/healthcare",
    lang: "fr-CA",
    title: "Orientation Financière Santé | Ahmed Bello",
    description:
      "Planification pour médecins, infirmières et diplômés internationaux en santé au Canada : équivalences, fiscalité et protection.",
    heading: "Planification Financière pour Professionnels de Santé",
    summary:
      "Stratégies pour médecins incorporés, personnel infirmier et diplômés internationaux en santé au Canada.",
    priority: "0.81",
    changefreq: "weekly",
  },
  {
    path: "/fr/for/business-owners",
    basePath: "/for/business-owners",
    lang: "fr-CA",
    title: "Efficience Fiscale SPCC & DPE | Ahmed Bello",
    description:
      "Optimisez la fiscalité de votre société au Canada : gérez le seuil de 50 000 $ de revenus passifs (DPE), structurez le CDC et planifiez la relève.",
    heading: "Stratégie Financière pour Propriétaires de SPCC",
    summary:
      "Gestion des revenus passifs de société, seuil de la DPE, compte de dividendes en capital (CDC) et relève.",
    priority: "0.81",
    changefreq: "weekly",
  },
  {
    path: "/fr/for/families",
    basePath: "/for/families",
    lang: "fr-CA",
    title: "Orientation Financière Familles | Ahmed Bello",
    description:
      "Planification familiale au Canada : subventions REEE et REEI, assurance temporaire, renouvellement hypothécaire et transfert successoral.",
    heading: "Décisions Financières pour les Familles au Canada",
    summary:
      "Maximisation des subventions REEE (SCEE et BEC), assurance vie temporaire et équilibre hypothèque-retraite.",
    priority: "0.81",
    changefreq: "weekly",
  },
  {
    path: "/fr/for/newcomers",
    basePath: "/for/newcomers",
    lang: "fr-CA",
    title: "Guide Financier Nouveaux Arrivants | Ahmed Bello",
    description:
      "Bâtissez votre crédit canadien, structurez vos réserves de liquidité et ouvrez vos comptes CELI, REER et CELIAPP dès la première année.",
    heading: "Guide Financier de 1re Année pour Nouveaux Arrivants",
    summary:
      "Guide pratique pour établir votre crédit canadien, sécuriser vos réserves et utiliser les régimes enregistrés.",
    priority: "0.81",
    changefreq: "weekly",
  },
  {
    path: "/fr/calculators",
    basePath: "/calculators",
    lang: "fr-CA",
    title: "Simulateurs Financiers Canadiens | Ahmed Bello",
    description:
      "Comparez CELI, REER et CELIAPP, calculez votre coussin d'arrivée, simulez votre hypothèque et évaluez la DPE en temps réel.",
    heading: "Modélisez vos décisions financières avec rigueur.",
    summary:
      "Modélisez vos décisions financières canadiennes selon les plafonds et taux fiscaux officiels de l'ARC.",
    priority: "0.86",
    changefreq: "weekly",
  },
  {
    path: "/fr/calculators/amt",
    basePath: "/calculators/amt",
    lang: "fr-CA",
    title: "Calculateur d'IMR au Canada | Ahmed Bello",
    description:
      "Estimez si l'impôt minimum de remplacement fédéral (IMR) s'applique à vos gains en capital, dividendes et dons de bienfaisance.",
    heading: "Calculateur d'Impôt Minimum de Remplacement (IMR)",
    summary:
      "Évaluez l'impact des règles fédérales de l'IMR (projets de loi C-59 et C-69) sur vos gains, dividendes et crédits de report.",
    priority: "0.86",
    changefreq: "weekly",
  },
  {
    path: "/fr/calculators/newcomer-runway",
    basePath: "/calculators/newcomer-runway",
    lang: "fr-CA",
    title: "Calculateur Coussin Nouveaux Arrivants | Ahmed Bello",
    description:
      "Estimez la réserve financière requise durant votre première année d'établissement et la reconnaissance de vos titres au Canada.",
    heading: "Simulateur de Trésorerie pour Nouveaux Arrivants",
    summary:
      "Calculez le coussin de liquidité requis pendant vos examens d'équivalence et votre intégration au Canada.",
    priority: "0.86",
    changefreq: "weekly",
  },
  {
    path: "/fr/calculators/mortgage-renewal",
    basePath: "/calculators/mortgage-renewal",
    lang: "fr-CA",
    title: "Calculateur Renouvellement Hypothécaire | Ahmed Bello",
    description:
      "Mesurez le choc de renouvellement hypothécaire au Canada (taux directeur BdC à 2,75 %) et comparez remboursement anticipé vs CELI.",
    heading: "Analyseur de Choc de Renouvellement Hypothécaire",
    summary:
      "Simulez la hausse des mensualités hypothécaires et le coût d'opportunité de liquider un CELI pour rembourser du capital.",
    priority: "0.86",
    changefreq: "weekly",
  },
  {
    path: "/fr/calculators/tfsa-vs-rrsp",
    basePath: "/calculators/tfsa-vs-rrsp",
    lang: "fr-CA",
    title: "Calculateur Fiscal CELI vs REER | Ahmed Bello",
    description:
      "Comparez CELI (7 500 $ en 2027) et REER (35 390 $) après impôt selon votre taux marginal actuel et celui anticipé à la retraite.",
    heading: "Comparateur Fiscal CELI vs REER",
    summary:
      "Comparez la valeur nette à la retraite entre CELI et REER avec réinvestissement du remboursement d'impôt.",
    priority: "0.86",
    changefreq: "weekly",
  },
  {
    path: "/fr/calculators/ccpc-passive-income",
    basePath: "/calculators/ccpc-passive-income",
    lang: "fr-CA",
    title: "Calculateur Revenus Passifs SPCC 50 k$ | Ahmed Bello",
    description:
      "Calculez l'érosion 5:1 de la DPE au-delà de 50 000 $ de revenus passifs au Nouveau-Brunswick, en Ontario et en Nouvelle-Écosse.",
    heading: "Calculateur du Plafond de Revenus Passifs SPCC (50 000 $)",
    summary:
      "Quantifiez la réduction fédérale 5:1 de la DPE et l'impôt corporatif additionnel au N.-B., en Ontario et en Nouvelle-Écosse.",
    priority: "0.86",
    changefreq: "weekly",
  },
  {
    path: "/fr/investing/islamic-equity",
    basePath: "/investing/islamic-equity",
    lang: "fr-CA",
    title: "Investissement Islamique Canada | Ahmed Bello",
    description:
      "Guide éducatif sur les actions mondiales conformes à la charia selon les normes AAOIFI dans vos comptes CELI, REER, CELIAPP et REEE.",
    heading: "Investissement en Actions Islamiques au Canada : Comprendre les Règles, Indices & Abris Fiscaux.",
    summary:
      "Comprendre le filtrage éthique islamique, les indices de référence et les comptes enregistrés canadiens.",
    priority: "0.90",
    changefreq: "weekly",
  },
  {
    path: "/fr/atlantic-canada",
    basePath: "/atlantic-canada",
    lang: "fr-CA",
    title: "Planification Financière Dieppe & N.-B. | Ahmed Bello",
    description:
      "Planification financière à Dieppe, Moncton et en Atlantique : impôt SPCC N.-B. (2,5 %), droits immobiliers, homologation, AIP et comptes CELI/REER.",
    heading: "Planification financière adaptée aux réalités du Nouveau-Brunswick et du Canada atlantique.",
    summary:
      "Impôt des sociétés en Atlantique, droit de transfert foncier au N.-B. (1,0 %), frais d'homologation et préparation financière PICA.",
    priority: "0.90",
    changefreq: "weekly",
  },
  {
    path: "/fr/ontario",
    basePath: "/ontario",
    lang: "fr-CA",
    title: "Investissement & Fiscalité Ontario | Ahmed Bello",
    description:
      "Stratégies pour l'Ontario : surtaxe (53,53 %), homologation (1,5 %), taux SPCC 11,2 %, rabais cession immobilière, CELI, REER et CELIAPP.",
    heading: "Stratégies d'investissement et de fiscalité conçues pour les règles de l'Ontario.",
    summary:
      "Surtaxes de l'Ontario jusqu'à 53,53 %, impôt successoral de 1,5 %, taux SPCC de 11,2 % contre 50,17 % passif et rabais immobiliers à Toronto.",
    priority: "0.90",
    changefreq: "weekly",
  },
  {
    path: "/fr/about",
    basePath: "/about",
    lang: "fr-CA",
    title: "À Propos d'Ahmed Bello | Solutions Canada",
    description:
      "Éducateur financier indépendant aidant les familles au Canada à comprendre les régimes enregistrés (CELI, REER) et la protection.",
    heading: "Je préfère que vous compreniez plutôt que vous approuviez d'emblée.",
    summary:
      "Pratique financière indépendante axée sur l'éducation et la transparence partout au Canada.",
    priority: "0.71",
    changefreq: "monthly",
  },
  {
    path: "/fr/careers",
    basePath: "/careers",
    lang: "fr-CA",
    title: "Expansion du Cabinet & Carrières | Ahmed Bello",
    description:
      "Accompagnement éducatif et préparation aux examens provinciaux du PQAP pour bâtir une pratique financière indépendante au Canada.",
    heading: "Expansion du Cabinet & Mentorat PQAP",
    summary:
      "Découvrez notre accompagnement pour réussir les examens du PQAP et développer une pratique financière indépendante.",
    priority: "0.81",
    changefreq: "weekly",
  },
  {
    path: "/fr/contact",
    basePath: "/contact",
    lang: "fr-CA",
    title: "Démarrer une Conversation | Ahmed Bello",
    description:
      "Échangez directement avec Ahmed Bello sur vos comptes CELI, REER, CELIAPP, votre protection ou votre hypothèque, avec des réponses claires.",
    heading: "Démarrer une Conversation avec Ahmed Bello",
    summary:
      "Posez vos questions sur les régimes enregistrés, la protection du revenu ou vos démarches financières au Canada.",
    priority: "0.76",
    changefreq: "monthly",
  },
  {
    path: "/fr/disclosures",
    basePath: "/disclosures",
    lang: "fr-CA",
    title: "Divulgations Réglementaires | Ahmed Bello",
    description:
      "Divulgations provinciales relatives aux permis d'exercice, portée éducative, modes de rémunération et transparence réglementaire.",
    heading: "Divulgations Réglementaires & Portée",
    summary:
      "Divulgations complètes relatives aux permis canadiens, aux modes de rémunération et à la portée éducative.",
    priority: "0.48",
    changefreq: "yearly",
  },
  {
    path: "/fr/standards",
    basePath: "/standards",
    lang: "fr-CA",
    title: "Normes Éditoriales & Sources | Ahmed Bello",
    description:
      "Comment nos guides financiers sont documentés, vérifiés auprès des sources officielles canadiennes, datés et révisés régulièrement.",
    heading: "Normes Éditoriales & Sources Officielles",
    summary:
      "Notre engagement envers l'exactitude factuelle, les citations officielles canadiennes et la neutralité pédagogique.",
    priority: "0.48",
    changefreq: "yearly",
  },
  {
    path: "/fr/privacy",
    basePath: "/privacy",
    lang: "fr-CA",
    title: "Avis de Confidentialité & LPRPDE | Ahmed Bello",
    description:
      "Comment vos renseignements personnels sont recueillis, protégés et gérés selon les lois canadiennes LPRPDE et LCAP sur ce site éducatif.",
    heading: "Avis de Confidentialité & Protection des Données",
    summary:
      "Politique conforme à la LPRPDE encadrant la collecte et la protection des renseignements personnels.",
    priority: "0.48",
    changefreq: "yearly",
  },
  {
    path: "/fr/terms",
    basePath: "/terms",
    lang: "fr-CA",
    title: "Conditions d'Utilisation | Ahmed Bello",
    description:
      "Règles, propriété intellectuelle et limites de responsabilité applicables à cette ressource canadienne d'éducation financière.",
    heading: "Conditions d'Utilisation du Site Web",
    summary:
      "Conditions juridiques régissant l'accès au site et les limites du contenu éducatif.",
    priority: "0.48",
    changefreq: "yearly",
  },
  {
    path: "/fr/confirm-subscription",
    basePath: "/confirm-subscription",
    lang: "fr-CA",
    title: "Abonnement Confirmé | Ahmed Bello",
    description:
      "Votre confirmation d'abonnement aux résumés éducatifs canadiens est enregistrée.",
    heading: "Préférences d'Abonnement Confirmées",
    summary:
      "Votre adresse courriel a été confirmée pour recevoir les analyses éducatives canadiennes.",
    noIndex: true,
  },
  {
    path: "/fr/sign",
    basePath: "/sign",
    lang: "fr-CA",
    title: "Outil de signature manuscrite client | Ahmed Bello",
    description:
      "Outil client sans papier pour signature tactile ou au stylet sur PDF avec empreinte SHA-256 et attestation facultative du conseiller.",
    heading: "Outil de signature manuscrite et d'assemblage PDF",
    summary:
      "Capture tactile et stylet de signature client sur PDF avec attestation facultative et somme de contrôle SHA-256 côté navigateur.",
    noIndex: true,
  },
  {
    path: "/fr/client-signature",
    basePath: "/client-signature",
    lang: "fr-CA",
    title: "Outil de signature manuscrite client | Ahmed Bello",
    description:
      "Outil client sans papier pour signature tactile ou au stylet sur PDF avec empreinte SHA-256 et attestation facultative du conseiller.",
    heading: "Outil de signature manuscrite et d'assemblage PDF",
    summary:
      "Capture tactile et stylet de signature client sur PDF avec attestation facultative et somme de contrôle SHA-256 côté navigateur.",
    noIndex: true,
  },
];

/**
 * Localized French SEO titles (max 46 chars before " | Ahmed Bello") and
 * descriptions (max 155 chars) for every active article slug.
 */
export const ARTICLE_FR_SEO: Record<string, ArticleFrSeoEntry> = {
  "tfsa-vs-rrsp": {
    seoTitle: "CELI vs REER : comparer les deux comptes",
    title: "CELI vs REER : une décision au-delà de la déduction fiscale",
    description:
      "Les deux régimes protègent vos placements de l'impôt à des moments opposés. Voici comment taux marginal et flexibilité guident le choix.",
  },
  "investment-risk-vs-goal-risk": {
    seoTitle: "Risque boursier vs risque d'échec",
    title: "Risque de marché ou risque de manquer votre objectif ?",
    description:
      "La volatilité se remarque vite, mais manquer la cible financière détermine le résultat. Comment équilibrer les deux risques au Canada.",
  },
  "fhsa-explained": {
    seoTitle: "CELIAPP 2026 : plafonds, règles et RAP",
    title: "Le CELIAPP expliqué : plafonds, règles 2026 et retrait sans impôt",
    description:
      "Guide CELIAPP 2026 : 8 000 $/an (40 000 $ à vie), horloge d'ouverture, cumul 60 000 $ du RAP et remboursement TPS jusqu'à 50 000 $.",
  },
  "consumer-proposals-explained": {
    seoTitle: "Proposition de consommateur au Canada",
    title: "Proposition de consommateur : ce qui change et ce qui reste",
    description:
      "Une offre légale et encadrée pour rembourser vos créanciers sans faillite. Ce qu'elle protège et le rôle du syndic autorisé.",
  },
  "income-depends-on-you": {
    seoTitle: "Protection du revenu familial au Canada",
    title: "Quelle part du revenu familial dépend de votre travail ?",
    description:
      "Vos projets et dettes reposent sur votre capacité de travailler. Comment mesurer l'écart et quelles protections répondent.",
  },
  "resp-basics": {
    seoTitle: "REEE et subvention d'études de 20 %",
    title: "Fondamentaux du REEE : comment fonctionne la SCEE",
    description:
      "Le REEE bonifie votre épargne-études avec les subventions canadiennes. Plafonds de 20 %, rattrapage et options si l'enfant n'étudie pas.",
  },
  "cpp-oas-start-age": {
    seoTitle: "RPC et SV : quel âge de début choisir ?",
    title: "RPC et Sécurité de la vieillesse : âge de début",
    description:
      "Le RPC débute entre 60 et 70 ans et la SV entre 65 et 70 ans. Écart mathématique mensuel et critères réels pour décider.",
  },
  "new-to-canada-money-basics": {
    seoTitle: "Finances des nouveaux arrivants Canada",
    title: "Nouveau au Canada : les bases financières de la 1re année",
    description:
      "Historique de crédit, comptes enregistrés et impôts fonctionnent autrement ici. Par où commencer dès votre première année au Canada.",
  },
  "savings-or-debt-first": {
    seoTitle: "Rembourser ses dettes ou épargner ?",
    title: "Rembourser une dette ou épargner : la vraie comparaison",
    description:
      "Le choix dépend du taux d'intérêt après impôt, de vos droits enregistrés et de votre coussin de liquidités. Cadre de calcul clair.",
  },
  "questions-before-any-financial-product": {
    seoTitle: "8 questions avant un produit financier",
    title: "Huit questions à poser avant tout produit financier",
    description:
      "Mode de rémunération, permis provinciaux et limites du contrat : huit vérifications essentielles avant de signer avec un conseiller.",
  },
  "canadian-mortgage-renewal-shock-liquidity-trap": {
    seoTitle: "Renouvellement hypothécaire & CELI/REER",
    title: "Choc hypothécaire : éviter de liquider votre CELI ou REER",
    description:
      "Face à la hausse des mensualités au renouvellement, liquider un REER ou CELI coûte souvent plus cher qu'il n'y paraît. Analyse chiffrée.",
  },
  "canadian-ccpc-passive-income-grind-sbd-tax-trap": {
    seoTitle: "Revenu passif de SPCC : seuil de 50 k$",
    title: "Seuil de 50 000 $ en SPCC : réduction de la DPE",
    description:
      "Au-delà de 50 000 $ de revenus passifs, la déduction pour petite entreprise diminue à raison de 5 $ pour 1 $. Mécanisme et options.",
  },
  "term-vs-permanent-life-insurance": {
    seoTitle: "Assurance vie temporaire vs permanente",
    title: "Assurance vie temporaire ou permanente : comment choisir",
    description:
      "L'assurance temporaire couvre l'hypothèque et les charges familiales ; la permanente répond aux besoins successoraux et fiscaux viagers.",
  },
  "internationally-trained-doctors-nurses-first-year": {
    seoTitle: "Médecins et infirmières formés à l'étranger",
    title: "Santé au Canada : gérer la 1re année d'équivalence",
    description:
      "Pendant la reconnaissance des titres médicaux, gérez impôts, crédit canadien, allocations et réserves de liquidités sans erreur.",
  },
  "fhsa-vs-hbp-first-time-home-buyer-stacking": {
    seoTitle: "Cumuler CELIAPP et RAP (100 000 $)",
    title: "Jusqu'à 100 000 $ pour une maison : cumuler CELIAPP et RAP",
    description:
      "Comment combiner les 40 000 $ du CELIAPP et les 60 000 $ du RAP REER pour une première maison, avec leurs règles de remboursement.",
  },
  "cpp-timing-age-60-vs-65-vs-70-mathematical-breakeven": {
    seoTitle: "RPC à 60, 65 ou 70 ans : point mort",
    title: "Prendre le RPC à 60, 65 ou 70 ans : calcul du seuil",
    description:
      "Analyse actuarielle du RPC anticipé à 60 ans (-36 %) contre le report à 70 ans (+42 %), indexation et décaissement REER.",
  },
  "canadian-alternative-minimum-tax-amt-high-earners-guide": {
    seoTitle: "Guide de l'IMR au Canada (taux 20,5 %)",
    title: "Impôt minimum de remplacement (IMR) : réformes post-2024",
    description:
      "Taux fédéral de 20,5 %, inclusion à 100 % des gains, crédit de don à 80 % et report sur 7 ans : comprendre l'IMR sous C-59 et C-69.",
  },
  "resp-withdrawal-strategy-eap-pse-grant-clawback": {
    seoTitle: "Retraits REEE : PAE vs capital et SCEE",
    title: "Stratégie de retrait REEE : PAE, capital et subventions",
    description:
      "Maîtrisez le plafond de 8 000 $ des 13 premières semaines pour les PAE, l'extraction du capital sans impôt et la protection de la SCEE.",
  },
  "prescribed-rate-loans-spousal-income-splitting": {
    seoTitle: "Prêt au taux prescrit entre conjoints",
    title: "Prêts au taux prescrit de l'ARC : fractionnement familial",
    description:
      "Règles d'attribution (art. 74.1), prêts entre conjoints (par. 74.5(2)) et échéance stricte du 30 janvier pour le paiement des intérêts.",
  },
  "oas-clawback-mitigation-threshold-canadian-retirees": {
    seoTitle: "Récupération de la SV : éviter le seuil",
    title: "Impôt de récupération de la Sécurité de la vieillesse",
    description:
      "Mécanique de l'art. 180.2 sur le revenu net mondial, report jusqu'à 70 ans, CELI et fractionnement de pension pour protéger votre SV.",
  },
  "credit-cards-loans-lines-of-credit-repayment-strategies": {
    seoTitle: "Rembourser cartes de crédit et marges",
    title: "Remboursement des dettes : cartes, prêts et marges de crédit",
    description:
      "Méthode avalanche vs boule de neige, utilisation prudente des marges et taux effectifs pour réduire le coût total de vos dettes.",
  },
  "mortgages-home-buying-fixed-vs-variable-amortization-stress-test": {
    seoTitle: "Guide hypothèque Canada : taux et B-20",
    title: "Hypothèque au Canada : fixe, variable et test de résistance",
    description:
      "Qualification selon la ligne directrice B-20 du BSIF, taux fixe ou variable et impact réel d'un amortissement sur 25 ou 30 ans.",
  },
  "personal-line-of-credit-vs-heloc-canada": {
    seoTitle: "Marge personnelle vs marge hypothécaire",
    title: "Marge de crédit personnelle vs HELOC au Canada",
    description:
      "Comparaison des marges non garanties et hypothécaires : limite RPV de 65 %, risques sur la propriété et déductibilité sous l'art. 20(1)c).",
  },
  "how-much-tax-do-i-save-with-a-10000-rrsp-contribution": {
    seoTitle: "Économie d'impôt sur 10 000 $ en REER",
    title: "Combien d'impôt économise une cotisation REER de 10 000 $ ?",
    description:
      "Calcul des remboursements fédéraux et provinciaux pour 10 000 $ cotisés au REER et effet sur l'Allocation canadienne pour enfants.",
  },
  "tfsa-vs-rrsp-vs-fhsa-which-to-maximize-first": {
    seoTitle: "CELI, REER ou CELIAPP : ordre de priorité",
    title: "CELI vs REER vs CELIAPP : quel compte prioriser d'abord ?",
    description:
      "Guide de décision classant CELI, REER et CELIAPP selon le revenu imposable, l'achat immobilier et la contrepartie d'employeur.",
  },
  "accidental-fhsa-over-contributions-non-resident-freezes": {
    seoTitle: "Surcotisation CELIAPP et formulaire RC727",
    title: "Surcotisations accidentelles au CELIAPP et départ du Canada",
    description:
      "Évitez la pénalité mensuelle de 1 % (art. 207.02), corrigez un excédent avec le formulaire RC727 et gérez le statut de non-résident.",
  },
  "irs-foreign-trust-nightmare-moving-to-us-with-tfsa": {
    seoTitle: "CELI et départ aux É.-U. : formulaires IRS",
    title: "Le piège fiscal américain du CELI (3520, 3520-A et PFIC)",
    description:
      "Conserver un CELI après un déménagement aux États-Unis entraîne les déclarations 3520/3520-A, PFIC (8621) et de lourdes pénalités.",
  },
  "corporate-passive-income-trap-50000-clawback-rule": {
    seoTitle: "Revenus passifs de SPCC & annexe 7 T2",
    title: "Piège du seuil de 50 000 $ en SPCC et annexe 7",
    description:
      "Comprenez la réduction 5 pour 1 de la DPE sous l'art. 125(5.1) entre 50 000 $ et 150 000 $ de revenu de placement total ajusté.",
  },
  "66-percent-capital-gains-tax-family-cottage-trap": {
    seoTitle: "Chalet familial, art. 70(5) et T2091",
    title: "Chalet familial : art. 70(5) et formulaire T2091",
    description:
      "Avec le taux d'inclusion maintenu à 50 %, l'art. 70(5) au décès et les choix T2091 créent d'importantes factures sur les chalets.",
  },
  "switching-uninsured-mortgages-without-osfi-stress-test": {
    seoTitle: "Transfert hypothécaire sans stress test",
    title: "Transférer un prêt non assuré sans test de résistance B-20",
    description:
      "Comment l'exemption du BSIF permet un transfert direct d'hypothèque non assurée au renouvellement sans repasser le test de résistance.",
  },
  "canada-federal-budget-capital-gains-cei-amt-analysis": {
    seoTitle: "Gains à 50 %, ICE et réforme de l'IMR",
    title: "Gains en capital à 50 %, ECGC à 1,275 M$ et réforme IMR",
    description:
      "Bilan fiscal canadien à jour : maintien à 50 % des gains en capital, ECGC indexée à 1,275 M$, Incitatif aux entrepreneurs et réforme IMR.",
  },
  "prescribed-rate-spousal-loans-tax-arbitrage-guide": {
    seoTitle: "Prêts au taux prescrit et date du 30 janv.",
    title: "Prêts au taux prescrit de l'ARC : règles et échéances",
    description:
      "Fonctionnement détaillé du prêt à demande entre conjoints (par. 74.5(2)) et obligation stricte de paiement annuel avant le 30 janvier.",
  },
  "pension-commuted-value-transfer-par-tax-planning": {
    seoTitle: "Valeur de rachat d'un régime de pension",
    title: "Valeur de rachat de pension et FER au Canada",
    description:
      "Comment est calculée la valeur de rachat d'un régime à prestations déterminées, l'effet des taux et les plafonds de transfert fiscal.",
  },
  "atlantic-canada-newcomer-aip-money-guide": {
    seoTitle: "Guide PICA Nouveaux Arrivants Moncton & NB",
    title: "Finances des nouveaux arrivants à Dieppe, Moncton et en Atlantique",
    description:
      "Fonds PICA face au coût réel à Dieppe et Moncton : Assurance-maladie du N.-B., lettres d'assurance auto, crédit et règles CELI/REER.",
  },
  "new-brunswick-ccpc-corporate-tax-small-business-strategy": {
    seoTitle: "Impôt SPCC Nouveau-Brunswick & seuil 50 k$",
    title: "SPCC au Nouveau-Brunswick : taux de 11,5 %, seuil de 50 000 $ et CDC",
    description:
      "Protégez le taux PME de 11,5 % au Nouveau-Brunswick contre la réduction passive de 50 000 $ et réduisez l'homologation grâce au CDC.",
  },
  "halal-tfsa-rrsp-fhsa-investing-canada": {
    seoTitle: "Investir Halal Canada : CELI, REER, Zakat",
    title: "Investir conforme à la charia au Canada : CELI, REER, CELIAPP et Zakat",
    description:
      "Comment bâtir un patrimoine sans intérêt (Riba) au Canada : critères AAOIFI, purification des dividendes et Zakat sur CELI, REER et CELIAPP.",
  },
  "dieppe-moncton-first-time-homebuyer-fhsa-nb-rebates": {
    seoTitle: "Premier achat maison Dieppe, Moncton & N.-B.",
    title: "Acheter une première maison à Dieppe, Moncton et au Nouveau-Brunswick",
    description:
      "Mise de fonds réelle à Dieppe et Moncton : taxe de transfert foncier de 1,0 % au N.-B. sans rabais 1er acheteur, cumul CELIAPP/RAP et SCHL Éco.",
  },
  "rdsp-canada-disability-savings-grants-bonds-guide": {
    seoTitle: "REEI Canada : subventions, bons et règles",
    title: "Le REEI au Canada : jusqu'à 90 000 $ en subventions, bons et règles clés",
    description:
      "Comment le REEI canadien transforme 1 500 $ en 5 000 $, évite la reprise 3 pour 1 sur 10 ans et réinitialise le seuil à 19 ans.",
  },
  "warren-buffett-legacy-timeless-investing-lessons": {
    seoTitle: "Warren Buffett (1930–2026) : 4 leçons clés",
    title: "Warren Buffett (1930–2026) : quatre leçons durables que la plupart oublient",
    description:
      "Après le décès de Warren Buffett le 1er déc. 2026, quatre leçons clés sur les intérêts composés, la liquidité, les indices et la relève au Canada.",
  },
  "canada-new-laws-december-2026-january-2027-guide": {
    seoTitle: "Nouvelles lois Canada : déc. 2026–janv. 2027",
    title: "Nouvelles lois au Canada (déc. 2026 – janv. 2027) : ce qui change pour votre budget",
    description:
      "Ce qui change au Canada en déc. 2026 et janv. 2027 : projet C-43, baisse RPC à 5,75 %, CELI à 7 500 $, système bancaire ouvert et frais CRTC.",
  },
  "bank-of-canada-rate-decision-mortgage-renewal-playbook": {
    seoTitle: "BdC à 2,75 % : acheteurs & propriétaires",
    title: "Taux directeur à 2,75 % (préf. 4,95 %) : impact pour acheteurs et propriétaires",
    description:
      "Hausse BdC à 2,75 % (préf. 4,95 %) du 9 déc. 2026 : impact sur prêts variables, marges HELOC, renouvellements 2027 et test de résistance des acheteurs.",
  },
  "2027-ccpc-salary-vs-dividends-lower-cpp-rate": {
    seoTitle: "SPCC 2027 : salaire vs dividendes (5,75 %)",
    title: "Rémunération SPCC en 2027 : salaire vs dividendes avec un RPC réduit à 5,75 %",
    description:
      "Comment la baisse du taux de base RPC à 5,75 % (MGA 76 700 $) et le plafond AE à 70 800 $ au 1er janv. 2027 guident salaire et dividendes en SPCC.",
  },
  "2027-2029-immigration-plan-pr-transition-money-checklist": {
    seoTitle: "Plan d'immigration 2027–2029 : finances",
    title: "Plan d'immigration 2027–2029 : guide financier pour travailleurs et nouveaux arrivants",
    description:
      "Liste financière pour le plan d'immigration 2027–2029 (380 000 RP/an, travailleurs au Canada) : résidence fiscale, CELI/REER, crédit et T1135.",
  },
  "after-tax-investing-tfsa-rrsp-vs-taxable-gic-yield": {
    seoTitle: "Placements après impôt : CELI vs CPG",
    title: "Placements après impôt au Canada : pourquoi les CPG imposables perdent la moitié du rendement",
    description:
      "Pourquoi l'impôt réduit de moitié le rendement des CPG en Ontario et en Nouvelle-Écosse, et comment CELI, REER et CELIAPP protègent vos gains.",
  },
  "probate-free-investing-named-beneficiaries-canada": {
    seoTitle: "Investir sans homologation : bénéficiaires",
    title: "Investir sans homologation : réduire les frais et délais grâce aux bénéficiaires",
    description:
      "Comment l'impôt successoral de 1,5 % en Ontario et ~1,695 % en Nouvelle-Écosse affecte vos comptes, et le rôle des bénéficiaires désignés.",
  },
  "corporate-surplus-investing-50000-passive-income-rules": {
    seoTitle: "Surplus SPCC : impôt passif et liquidité",
    title: "Surplus en société SPCC : équilibrer croissance, impôt passif et liquidité",
    description:
      "Stratégies SPCC pour l'Ontario (11,2 % / 50,17 %) et la Nouvelle-Écosse (plafond 700 k$ / 52,67 %) face au seuil passif de 50 000 $.",
  },
  "canadian-financial-planning-prepare-for-and-against": {
    seoTitle: "Plan financier : prévoir et se protéger",
    title: "Planification financière au Canada : quoi prévoir et contre quoi se protéger",
    description:
      "Stratégie financière complète au Canada : objectifs de vie, 12 risques majeurs, outils CELI/REER/CELIAPP et fondation en 7 étapes.",
  },
  "how-to-calculate-tfsa-contribution-room-avoid-cra-penalty": {
    seoTitle: "Calculer ses droits CELI sans pénalité 1 %",
    title: "Comment calculer vos droits de cotisation CELI exacts (et éviter la pénalité de 1 %)",
    description:
      "Méthode étape par étape pour vérifier vos droits CELI exacts (7 000 $ en 2026 ; 7 500 $ en 2027) et éviter la pénalité mensuelle de 1 %.",
  },
  "how-to-solve-asset-rich-cash-poor-retirement-canada": {
    seoTitle: "Retraite riche en actifs, pauvre en liquidités",
    title: "Comment régler le manque de liquidités à la retraite malgré un actif immobilier important",
    description:
      "Comparer la vente de propriété, la marge hypothécaire, le prêt inversé et le décaissement CELI/REER sans déclencher la récupération SV.",
  },
  "how-to-audit-canadian-income-protection-before-investing": {
    seoTitle: "Audit protection du revenu & réserve d'urgence",
    title: "Comment auditer votre protection du revenu et votre coussin d'urgence avant d'investir",
    description:
      "Audit pratique : réserve de 3 à 6 mois, pièges fiscaux de l'assurance invalidité collective et assurance vie temporaire vs prêt hypothécaire.",
  },
};

export const TRANSLATED_FR_ARTICLE_SLUGS = new Set<string>([
  "dieppe-moncton-first-time-homebuyer-fhsa-nb-rebates",
  "new-brunswick-ccpc-corporate-tax-small-business-strategy",
  "atlantic-canada-newcomer-aip-money-guide",
  "bank-of-canada-rate-decision-mortgage-renewal-playbook",
  "tfsa-vs-rrsp",
  "fhsa-explained",
  "canadian-financial-planning-prepare-for-and-against",
  "how-to-calculate-tfsa-contribution-room-avoid-cra-penalty",
  "resp-basics",
  "halal-tfsa-rrsp-fhsa-investing-canada",
]);

export function isFrenchArticleTranslated(slug: string): boolean {
  return TRANSLATED_FR_ARTICLE_SLUGS.has(slug);
}

export function hasTranslatedFrenchAlternate(pathname: string): boolean {
  const norm = normalizeRoutePath(pathname.split("?")[0].split("#")[0] || "/");
  const match = norm.match(/^\/(?:fr\/)?(?:education|insights)\/([^/]+)$/);
  if (match) {
    return isFrenchArticleTranslated(match[1]);
  }
  return true;
}

export function getCoreRouteSeo(pathname: string): RouteSeoEntry | undefined {
  const norm = normalizeRoutePath(pathname);
  return CORE_ROUTES_SEO.find((r) => r.path === norm);
}

export function getAllIndexableCoreRoutes(): RouteSeoEntry[] {
  return CORE_ROUTES_SEO.filter((r) => !r.noIndex);
}

/**
 * Returns the branded 1200x630 OpenGraph image URL for a given route path and page type.
 */
export function getOgImageForPath(pathname: string, siteUrl = SITE_URL): string {
  const basePath = getBasePath(pathname);
  if (basePath.startsWith("/calculators")) {
    return `${siteUrl}/brand/og-calculator.png`;
  }
  if (
    basePath.startsWith("/education") ||
    basePath.startsWith("/insights") ||
    basePath.startsWith("/costly-blindspots") ||
    basePath.startsWith("/what-changed") ||
    basePath.startsWith("/investing/")
  ) {
    return `${siteUrl}/brand/og-article.png`;
  }
  return `${siteUrl}/brand/og-home.png`;
}
