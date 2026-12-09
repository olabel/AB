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

export interface MacroIndicator {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  authority: string;
  lastUpdated: string;
}

export const MACRO_INDICATORS: MacroIndicator[] = [
  {
    label: "Bank of Canada Policy Rate",
    value: "2.75%",
    change: "+25 bps (Dec 9, 2026)",
    trend: "up",
    authority: "Bank of Canada",
    lastUpdated: "Prime 4.95% (Up +50 bps in Q4)",
  },
  {
    label: "US Fed Funds Target Range",
    value: "3.75% - 4.00%",
    change: "FOMC Policy Corridor",
    trend: "neutral",
    authority: "Federal Reserve",
    lastUpdated: "Dec 9, 2026 FOMC Meeting",
  },
  {
    label: "Canada CPI Inflation",
    value: "3.1%",
    change: "Oct 2026 YoY (Median 2.0%)",
    trend: "up",
    authority: "Statistics Canada",
    lastUpdated: "Nov 16, 2026 Release",
  },
  {
    label: "5-Yr Fixed Mortgage Benchmark",
    value: "4.39% - 4.59%",
    change: "Insured (Uninsured ~4.95%+)",
    trend: "neutral",
    authority: "Major Canadian Lenders",
    lastUpdated: "Government Bond Linked",
  },
];

export const STATIC_NEWS: NewsItem[] = [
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
    excerpt: "The FCAC updated compliance expectations for federally regulated banks, requiring early notification windows (up to 6 months prior to maturity) and structured relief options for Canadian mortgagors preparing for mortgage renewals.",
    imageUrl: "/images/news/statcan_economy.jpg",
    link: "https://www.canada.ca/en/financial-consumer-agency.html",
    pubDate: "2026-10-28T12:00:00Z",
    source: "FCAC Canada",
    country: "CA",
    category: "rates",
    keyTakeaway: "Mortgage holders should initiate renewal shopping at least 4 to 6 months before term expiry to lock competitive rates.",
  },
];
