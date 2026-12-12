import type { Article } from "./types.ts";

export type ArticleEnrichment = Partial<
  Pick<
    Article,
    | "seoTitle"
    | "title"
    | "description"
    | "readingMinutes"
    | "dateModified"
    | "sections"
    | "checklist"
    | "faqs"
    | "tags"
    | "related"
  >
>;

const ENRICHED_DATE = "2026-12-11T09:00:00-05:00";

export const ARTICLE_ENRICHMENTS: Record<string, ArticleEnrichment> = {
  "resp-basics": {
    seoTitle: "RESP Canada: CESG Grants, CLB & $50k Rules",
    readingMinutes: 6,
    dateModified: ENRICHED_DATE,
    tags: ["RESP & CESG", "Canada Learning Bond", "Education Savings", "Family Planning"],
    sections: [
      {
        id: "cesg-clb-mechanics",
        h2: "How CESG Matching, Catch-Up Room, and the Canada Learning Bond Work Together",
        paragraphs: [
          "The Registered Education Savings Plan (RESP) pairs tax-deferred compounding with guaranteed federal matching—an immediate 20% return on the first $2,500 contributed each year ($500 basic CESG), up to $7,200 per child over the life of the plan, within a $50,000 total per-beneficiary contribution ceiling.",
          "Lower- and middle-income families also unlock Additional CESG (an extra 10% or 20% match on the first $500 contributed annually) plus the Canada Learning Bond (CLB): up to $2,000 per eligible child ($500 first year + $100 per eligible year to age 15) requiring zero personal contributions at all—simply opening an RESP claims the bond automatically."
        ],
        table: {
          head: ["RESP Program / Rule", "Annual / Lifetime Limit", "Key Eligibility Rule to Remember"],
          rows: [
            ["Basic CESG (20% match)", "$500/yr ($1,000 w/ catch-up) · $7,200 life", "Applies on $2,500/yr ($5,000/yr if catching up missed yrs)"],
            ["Canada Learning Bond (CLB)", "$500 Year 1 + $100/yr · $2,000 lifetime", "Based on AFNI & children; $0 personal deposit required"],
            ["Lifetime Contribution Cap", "$50,000 per child (across all plans)", "Contributions >$50k face 1%/mo penalty; excess >$2.5k gets 0% grant"],
            ["Ages 16 & 17 Grant Cutoff", "Applies to grants in ages 16–17 yrs", "Must hit $2,000 total OR $100/yr for 4 yrs before end of age 15 yr"],
          ],
        },
        callout: {
          label: "Group Plan Warning",
          quote: "Compare self-directed Family or Individual RESPs at low-cost brokerages against restrictive Group Scholarship Plans before signing multi-year contracts.",
          note: "Many group RESP plans charge high upfront sales fees and enforce rigid contribution schedules or forfeiture penalties if you miss deposits.",
        },
      },
      {
        id: "family-vs-individual-age-15",
        h2: "Avoiding the Age-15 Cutoff and Choosing Family vs. Individual Plans",
        paragraphs: [
          "Parents starting late often miss the age-15 RESP deadline: a child cannot earn CESG at ages 16 or 17 unless at least $2,000 was contributed before December 31 of the year the child turned 15 (or at least $100 in any four previous years). Opening an RESP before December 31 of age 15 prevents losing up to $1,000 in late-teen grants.",
          "If you have more than one child (or plan to), a Family RESP typically offers far more flexibility than an Individual RESP because grant room (up to the $7,200 per-child cap) and investment earnings can be shared smoothly among siblings if one child skips post-secondary studies."
        ],
      },
    ],
    checklist: {
      title: "RESP Opening & Funding Checklist",
      items: [
        "Obtain your child's Social Insurance Number (SIN) as soon as possible after birth—an RESP cannot be registered without it.",
        "Open a no-fee Family or Individual RESP (avoid high-fee locked-in group plans unless terms are completely understood).",
        "Deposit $2,500/year ($208.33/mo) per child to collect the full $500 annual 20% CESG.",
        "Verify Additional CESG & Canada Learning Bond eligibility so no free federal grants are left unclaimed.",
        "Confirm $2,000+ cumulative deposits before December 31 of the year your child turns 15 to protect age 16–17 CESG eligibility.",
      ],
    },
  },

  // =========================================================================
  // PART 1: 7 LEGACY THIN GUIDES EXPANDED TO 1,000+ WORDS + CHECKLISTS + FAQS
  // =========================================================================
  "questions-before-any-financial-product": {
    seoTitle: "8 Questions Before Any Financial Product",
    readingMinutes: 8,
    dateModified: ENRICHED_DATE,
    tags: ["Due Diligence", "Licensing & Fees", "Canadian Regulators", "Consumer Protection"],
    sections: [
      {
        id: "licensing-verification",
        h2: "Step 1: Verify the Provincial Regulator and Licence Class Before Talking Strategy",
        paragraphs: [
          "In Canada, financial advice is regulated separately by activity and province rather than under one single federal umbrella. An individual who holds an insurance licence can discuss life insurance, disability protection, critical illness policies, and segregated funds, whereas mutual funds, ETFs, and listed securities require securities registration with CIRO (Canadian Investment Regulatory Organization) or a provincial securities commission.",
          "Verifying registration takes less than two minutes and protects you against unlicensed operators or professionals stepping outside their legal scope. In New Brunswick, check FCNB (Financial and Consumer Services Commission); in Alberta, verify with AIC (Alberta Insurance Council); in Ontario, search FSRA (Financial Services Regulatory Authority of Ontario). For securities dealers and portfolio managers, check the Canadian Securities Administrators National Registration Search."
        ],
        table: {
          head: ["Licence / Registration Scope", "Products Covered", "Where Canadians Verify Status"],
          rows: [
            ["Life & Accident/Sickness Insurance", "Term/permanent life, disability, critical illness, segregated funds", "FCNB (NB) · AIC (AB) · FSRA (ON)"],
            ["Mutual Fund / Investment Dealer", "Mutual funds, ETFs, stocks, bonds, GICs in registered plans", "CIRO AdvisorReport & CSA National Search"],
            ["Mortgage Broker / Agent", "Insured & conventional residential mortgages, HELOC switches", "Provincial regulator (FCNB, RECA, FSRA)"],
            ["Chartered Professional Accountant (CPA)", "Corporate T2 tax, Section 85 rollovers, personal T1 structuring", "Provincial CPA Public Directory"],
          ],
        },
        callout: {
          label: "Verification Habit",
          quote: "A regulated professional welcomes licence verification and answers fee questions in writing before you sign an application.",
          note: "Never confuse a friendly pitch or referral from an acquaintance with regulatory verification.",
        },
      },
      {
        id: "compensation-incentives",
        h2: "Step 2: Understand Compensation Models and Potential Conflicts",
        paragraphs: [
          "Asking how an advisor or broker is paid is never impolite—it clarifies whose balance sheet funds the service and where product bias could creep in. Canadian advisors typically work under fee-only retainers, percentage assets-under-management (AUM) fees, trailing/upfront commissions paid by insurers or fund manufacturers, or salaried bank targets.",
          "Commission-based insurance compensation can allow families to receive detailed needs analysis and underwriting support without paying an upfront hourly invoice. However, you should always verify whether a permanent policy, deferred sales charge, or high-MER fund is being recommended because it genuinely solves a permanent liquidity or estate problem—or simply pays higher compensation than straightforward term life or a low-cost index portfolio."
        ],
        subsections: [
          {
            h3: "Four Compensation Questions to Put in Writing",
            bullets: [
              "Do you earn a flat fee from me, a percentage of invested assets, or a commission from the insurance or fund provider?",
              "What is the total all-in annual cost I will pay (MER, management fee, policy fee, or advisor fee) expressed in both percentage and dollars per year?",
              "If I cancel, transfer, or surrender this product in years 1 through 7, are there any surrender charges, short-rate penalties, or tax consequences?",
              "Which alternative institutions or carriers did you compare before recommending this specific contract?"
            ],
          },
        ],
      },
      {
        id: "exit-clauses-suitability",
        h2: "Step 3: Audit Liquidity Traps, Exclusions, and Exit Costs",
        paragraphs: [
          "Many costly Canadian financial mistakes stem not from fraud, but from buying illiquid or rigid contracts with short-term cash needs. Before signing any application, read the exact cooling-off period (typically 10 days on individual life insurance policies under provincial statutes), policy exclusions, renewal rate guarantees, and transfer-out fees.",
          "Similarly, compare how a financial product interacts with your TFSA, RRSP, FHSA, and debt obligations. Locking surplus cash into a high-fee structured note or a 20-year contractual commitment makes little sense if you lack a 3-to-6-month high-interest emergency fund or carry 19.99% revolving credit card debt."
        ],
      },
    ],
    checklist: {
      title: "Pre-Signature Due Diligence Checklist",
      items: [
        "Confirm the advisor's exact provincial licence number on FCNB, AIC, FSRA, or CSA Search.",
        "Obtain total annual fees (MER + advisory fee) or policy premiums in writing before applying.",
        "Ask specifically what is NOT covered (disability definitions, suicide/pre-existing clauses, market risk).",
        "Confirm exit flexibility: transfer fees, surrender schedules, or CRA tax penalties if reversed.",
        "Keep a 24-hour cooling-off pause between hearing a sales presentation and signing paperwork.",
      ],
    },
    faqs: [
      {
        question: "How do I check if a Canadian insurance or investment advisor is properly licensed?",
        answer: "Insurance licences are searchable through provincial regulators such as FCNB in New Brunswick, AIC in Alberta, and FSRA in Ontario. Securities and mutual fund representatives can be verified via CIRO's AdvisorReport and the Canadian Securities Administrators National Registration Search."
      },
      {
        question: "Is fee-only financial advice always better than commission-based products?",
        answer: "Not automatically. Commission-paid insurance lets families obtain underwritten term life or disability coverage without paying an extra $2,500 planning retainer, while fee-only planning removes product-sales incentives on investments. What matters is full transparency on total cost and conflict disclosure."
      },
      {
        question: "What cooling-off rights do Canadians have after buying life insurance?",
        answer: "Most provincial insurance acts grant a statutory 10-day free-look (rescission) period after policy delivery. If you cancel in writing within that window, premiums paid must be refunded in full."
      },
      {
        question: "Why should I ask what happens if I stop funding a financial product?",
        answer: "In permanent life insurance, corporate policies, or fixed-term GICs/market-linked notes, stopping early can trigger policy lapse, market-value adjustments, lost bonuses, or taxable dispositions. Knowing the stop-payment rules up front prevents expensive surprises."
      },
    ],
  },

  "savings-or-debt-first": {
    seoTitle: "Pay Off Debt or Invest First in Canada?",
    readingMinutes: 8,
    dateModified: ENRICHED_DATE,
    tags: ["Debt vs Investing", "TFSA & RRSP", "Emergency Fund", "Cash Flow"],
    sections: [
      {
        id: "after-tax-hurdle-rate",
        h2: "1. Compare Guaranteed After-Tax Debt Relief Against Uncertain Market Returns",
        paragraphs: [
          "Every extra dollar paid toward debt delivers a risk-free, tax-free return equal to the borrowing interest rate you avoid. Paying down a 20.99% Canadian credit card balance is mathematically equivalent to finding an investment guaranteed to return over 26% to 35% pre-tax depending on your marginal tax bracket—an impossible risk-free hurdle in public markets.",
          "By contrast, a 4.25% fixed mortgage or low-interest provincial student loan sits much closer to conservative TFSA or RRSP compounding expectations. The comparison shifts sharply once employer RRSP matching (often an immediate 50% to 100% risk-free return) or the Canada Child Benefit (CCB) tax-clawback reduction from RRSP deductions enters the math."
        ],
        table: {
          head: ["Debt or Savings Target", "Guaranteed / Expected Equivalent", "Usual Strategic Priority"],
          rows: [
            ["Starter emergency fund ($2,000–1 month)", "Prevents 20%+ card debt relapse", "Priority #1 before extra principal"],
            ["Employer RRSP / DCPP match", "Instant 50%–100% return + tax deduction", "Capture full match immediately"],
            ["Credit cards / payday / high-rate loans (10%–29%)", "Guaranteed 10%–29% after-tax savings", "Aggressive payoff before investing"],
            ["Unsecured LOC / car loan (6.5%–9.5%)", "Moderate certain savings vs. equity risk", "Split approach after emergency fund"],
            ["Residential mortgage (3.9%–5.2%)", "Lower certain cost vs. tax-free TFSA/FHSA", "Usually invest in TFSA/FHSA first"],
          ],
        },
      },
      {
        id: "liquidity-trap",
        h2: "2. Why Aggressive Debt Payoff Without Cash Reserves Backfires",
        paragraphs: [
          "Putting every spare dollar onto a car loan or mortgage principal feels disciplined until an unexpected $3,500 furnace repair, dental bill, or temporary layoff forces you back onto high-interest credit cards. Principal sent to a fixed mortgage or non-revolving loan cannot be withdrawn without re-qualifying under OSFI B-20 stress-test rules.",
          "Holding a dedicated 3-to-6-month liquid buffer in a high-interest savings account (HISA) or liquid TFSA stops emergencies from turning into fresh high-interest debt. For variable-income households or self-employed contractors, leaning toward 6 months of essential expenses provides essential resilience."
        ],
        callout: {
          label: "Liquidity Rule",
          quote: "Never extinguish a 4% amortizing loan with your last dollar of accessible cash only to risk borrowing at 21% during a surprise setback.",
          note: "Check Bank of Canada policy rate shifts (2.75% as of December 9, 2026; 4.95% prime) before resetting HELOC or variable debt assumptions.",
        },
      },
      {
        id: "tax-deductibility-registered",
        h2: "3. Account for Tax Deductibility and Registered Shelters",
        paragraphs: [
          "Personal consumer debt interest (credit cards, personal mortgages, auto loans) is paid with after-tax dollars and is not tax-deductible in Canada. Conversely, eligible FHSA or RRSP contributions lower taxable income at your combined federal-provincial marginal rate—often returning 30% to 50% at tax time—which can then be deployed directly against lingering mid-rate debt.",
          "First-time homebuyers generally gain the highest dual return by funding an FHSA ($8,000 annual room) ahead of extra low-interest loan prepayments, because an FHSA pairs an RRSP-style tax deduction with TFSA-style tax-free qualifying withdrawal."
        ],
      },
    ],
    checklist: {
      title: "Debt vs. Savings Sequence Checklist",
      items: [
        "Set aside an initial $2,000–$3,000 starter cash reserve so minor repairs never hit credit cards.",
        "Capture 100% of any available employer RRSP or pension matching contribution.",
        "Eliminate all debt carrying >8% interest using the avalanche (highest APR first) method.",
        "Build emergency savings to 3–6 months of core expenses inside a liquid HISA or TFSA.",
        "Weigh extra <5% mortgage prepayments against FHSA ($8,000/yr) and TFSA ($7,000 '26 / $7,500 '27) compounding.",
      ],
    },
    faqs: [
      {
        question: "Should I pause my TFSA contributions while paying off credit card debt?",
        answer: "Outside keeping a small starter emergency fund (about 1 month of core bills) and capturing any employer RRSP match, paying off 19%–24% credit card debt almost always beats expected after-tax TFSA returns with zero investment risk."
      },
      {
        question: "Is it better to pay down my mortgage or invest in an RRSP/TFSA?",
        answer: "If your mortgage rate is around 4%–5% and you have a 10+ year horizon, investing in a TFSA or FHSA/RRSP—especially with a higher marginal tax rate or employer match—often produces higher net wealth, provided you already hold liquid emergency reserves."
      },
      {
        question: "Should I wipe out my emergency fund to eliminate my car loan?",
        answer: "Rarely. Leaving yourself with zero cash liquidity puts you one car repair or medical absence away from taking on worse debt. Keep a minimum core emergency cushion intact."
      },
      {
        question: "Are Canadian student loan interest payments still charged federal interest?",
        answer: "Federal Canada Student Loans are currently permanently interest-free, though provincial portions in some provinces still accrue interest. Always verify your National Student Loans Service Centre (NSLSC) breakdown before accelerating federal loan payments ahead of a TFSA or FHSA."
      },
    ],
  },

  "investment-risk-vs-goal-risk": {
    seoTitle: "Market Volatility vs Shortfall Goal Risk",
    readingMinutes: 8,
    dateModified: ENRICHED_DATE,
    tags: ["Asset Allocation", "Inflation Risk", "Time Horizon", "Investing Fundamentals"],
    sections: [
      {
        id: "two-faces-of-risk",
        h2: "Why Volatility and Shortfall Risk Move in Opposite Directions",
        paragraphs: [
          "Most investors treat risk as a synonym for stock market volatility—watching a portfolio drop 15% on a screen. Yet in Canadian retirement and education planning, there is an equally dangerous shadow risk: playing too safely in cash or low-yield GICs over 15 to 30 years so that inflation quietly erodes purchasing power and leaves your goal underfunded.",
          "With Bank of Canada inflation targeting near 2.0% and periodic spikes well above 3%, cash earning 2.5% outside a tax shelter—especially in provinces where interest faces 43% to 53.53% marginal income tax—can deliver negative real after-tax purchasing power every single year."
        ],
        table: {
          head: ["Goal Time Horizon", "Dominant Financial Danger", "Appropriate Asset Posture"],
          rows: [
            ["Under 2 Years (home down payment, taxes)", "Sequence / drawdown risk right before purchase", "Cash, HISAs, short GICs, money-market ETFs"],
            ["3 to 7 Years (car, sabbatical, RESP midpoint)", "Moderate drawdown vs. modest inflation lag", "Balanced mix of fixed income + quality equities"],
            ["10 to 30+ Years (retirement, young child RESP)", "Inflation erosion & shortfall risk", "Diversified global equities as core growth engine"],
          ],
        },
      },
      {
        id: "tolerance-vs-capacity",
        h2: "Separating Emotional Risk Tolerance from Financial Risk Capacity",
        paragraphs: [
          "Financial planners separate risk tolerance (how calmly you sleep when equities fall 20%) from risk capacity (how much loss your actual cash flow and timeline can survive without breaking). A physician with stable demand and 25 years until retirement has enormous risk capacity—even if they dislike market headlines. Conversely, a retiree withdrawing 6% annually with minimal pension income has low risk capacity, regardless of how bold they feel in bull markets.",
          "Matching asset allocation across separate 'buckets' solves most behavioural mistakes. Keeping 12 to 24 months of near-term retirement withdrawals or upcoming home-closing funds in stable cash buffers allows long-term TFSA and RRSP equity holdings to weather downturns without forced selling at depressed prices."
        ],
        callout: {
          label: "Real Return Reality",
          quote: "Safety for a 2-year cash goal means stable nominal principal; safety for a 25-year retirement goal means purchasing power that outpaces inflation.",
        },
      },
      {
        id: "fee-and-diversification-drag",
        h2: "Don't Ignore Fee Drag and Concentration Risk",
        paragraphs: [
          "Paying an unnecessary 2.0% annual embedded mutual fund fee versus a 0.20%–0.40% broad-market index portfolio may look minor in a single quarter, but over 25 years it can quietly siphon away over 30% of potential terminal wealth—a guaranteed drag without any reduction in market volatility.",
          "Similarly, holding 70% of your net worth in one employer's shares, one sector, or one leveraged rental property introduces uncompensated concentration risk. Global diversification spreads idiosyncratic shocks across regions and industries."
        ],
      },
    ],
    checklist: {
      title: "Risk & Horizon Alignment Checklist",
      items: [
        "Tag every registered account (TFSA, FHSA, RRSP, RESP) with its true withdrawal date rather than mixing short-term and 25-year cash.",
        "Keep money needed within 24 months completely out of volatile equity markets.",
        "Verify combined annual fees (MER + advice fees) across every mutual fund or ETF held.",
        "Ensure equity holdings span Canada, U.S., and international markets rather than relying solely on domestic banks/energy.",
        "Stress-test how a -25% equity downturn would affect your actual lifestyle before picking an allocation.",
      ],
    },
    faqs: [
      {
        question: "What is shortfall risk in financial planning?",
        answer: "Shortfall risk is the probability that your savings fail to grow enough (after inflation, fees, and taxes) to pay for your goal—such as maintaining retirement purchasing power over 25–35 years."
      },
      {
        question: "How much of my down payment FHSA or TFSA should be in stocks?",
        answer: "If you plan to buy a home within 1 to 3 years, holding equities puts your closing down payment at risk of a sudden market drop. Short-term down payment capital generally belongs in HISAs, GICs, or cash-equivalent instruments."
      },
      {
        question: "What is the difference between risk tolerance and risk capacity?",
        answer: "Risk tolerance is psychological (how much market fluctuation you can handle emotionally without panic-selling). Risk capacity is mathematical (how long your time horizon is, how secure your income is, and whether you need to withdraw capital soon)."
      },
      {
        question: "Does diversification guarantee I won't lose money in a market crash?",
        answer: "No. Broad diversification protects against a single company or sector collapsing permanently, but diversified stock markets can still fall together during global recessions before recovering over longer horizons."
      },
    ],
  },

  "new-to-canada-money-basics": {
    seoTitle: "New to Canada: Year 1 Money Checklist",
    readingMinutes: 9,
    dateModified: ENRICHED_DATE,
    tags: ["Newcomers Canada", "TFSA Residency", "Credit Score", "T1135 Reporting"],
    sections: [
      {
        id: "first-90-days-sequence",
        h2: "Your First 90 Days: Sequencing SIN, Banking, and Canadian Credit History",
        paragraphs: [
          "Because international Equifax or Experian files generally do not carry over across borders (outside narrow lender-specific agreements), most newcomers begin Canada with zero credit file. Building a solid score from month one lowers future auto insurance rates, helps pass landlord background checks, and preserves mortgage eligibility later.",
          "Start by securing your Social Insurance Number (SIN), opening a newcomer no-fee chequing package, and obtaining one starter or secured credit card. Keep utilization below 30% of the credit limit (for example, under $300 on a $1,000 limit) and set up automatic full-balance payments—never carry a 20% balance thinking interest payments help your credit score."
        ],
        table: {
          head: ["Registered Account / Form", "How Eligibility Works for Newcomers", "Critical Trap to Avoid"],
          rows: [
            ["TFSA ($7,000 '26 / $7,500 '27)", "Room accrues ONLY from the year you establish Canadian tax residency (18+)", "Assuming you get retroactive room back to 2009—1%/mo CRA penalty!"],
            ["RRSP (up to 18% earned income)", "Requires prior-year Canadian earned income reported on a T1 tax return", "Contributing in Year 1 without prior Canadian income triggers over-contribution tax"],
            ["FHSA ($8,000 annual / $40k life)", "Available once you are a Canadian tax resident aged 18+ (first-time buyer)", "Contribution room starts only AFTER you open the account—not automatically"],
            ["Form T1135 Foreign Income Verification", "Required if total specified foreign property cost > $100,000 CAD", "Exempt only in your very first tax year of residency—$25/day late penalty after Year 1"],
          ],
        },
      },
      {
        id: "tfsa-residency-and-t1135",
        h2: "Two Expensive CRA Traps Newcomers Discover Late: TFSA Back-Room and T1135",
        paragraphs: [
          "The most common newcomer tax penalty comes from misunderstanding how CRA calculates TFSA contribution room. CRA's online 'My Account' portal sometimes misstates initial room for recent immigrants before residency dates are reconciled. If you arrived in Canada in 2026 at age 35, your lifetime TFSA limit in 2026 is strictly $7,000—never the cumulative $109,000 figure available to lifelong Canadian residents. Over-contributing incurs a 1% monthly CRA tax.",
          "Second, under Section 233.3 of the Income Tax Act, individuals holding over $100,000 CAD (cost basis, not market value) in foreign bank accounts, overseas rental properties, or foreign brokerage holdings benefit from a one-year exemption in the exact calendar year they become a Canadian tax resident. Starting in your second tax year, failing to file Form T1135 triggers penalties of $25 per day up to $2,500 per year plus interest."
        ],
        callout: {
          label: "First Tax Return Rule",
          quote: "Always file a Canadian T1 return after your arrival year—even with zero income—to start CCB child benefits, GST/HST credits, and official residency dating.",
        },
      },
      {
        id: "remittances-and-runway",
        h2: "Protecting Settlement Cash Reserves Before Locking Money Away",
        paragraphs: [
          "Before locking capital into RRSPs or illiquid investments, confirm how many months of expenses it may take to finish licensing exams, transition jobs, or cover uninsured provincial health waiting periods (in provinces that impose waiting periods or for private drug/dental care). Keeping 4 to 9 months of settlement reserves accessible prevents costly personal debt.",
          "When transferring savings from abroad, compare bank wire spreads (which routinely hide 2% to 4% FX markups) against specialized FX providers, and retain clear bank statements documenting the source and date of landing funds to satisfy FINTRAC mortgage anti-money-laundering rules."
        ],
      },
    ],
    checklist: {
      title: "Newcomer Year-1 Financial Action Checklist",
      items: [
        "Obtain your SIN and open a Canadian chequing/savings package plus one low-limit credit card.",
        "Keep monthly credit card utilization under 30% and enable full statement auto-pay.",
        "Calculate TFSA room manually strictly from your tax-residency start year (do not trust portal projections blindly).",
        "Keep a 100% liquid cash buffer during provincial healthcare waiting periods and credential exams.",
        "Inventory all foreign bank accounts, shares, and non-personal-use property cost bases before Year 2 T1135 filing.",
      ],
    },
    faqs: [
      {
        question: "Do new immigrants to Canada get full backdated TFSA room since 2009?",
        answer: "No. You only accumulate TFSA contribution room for calendar years in which you were at least 18 years old AND a resident of Canada for tax purposes. Contributing backdated room triggers a 1% per month CRA over-contribution penalty."
      },
      {
        question: "Can I contribute to an RRSP in my first year in Canada?",
        answer: "Generally no (aside from a $2,000 lifetime grace buffer if 19+, which provides no tax deduction). RRSP room equals 18% of your prior year's Canadian earned income up to the annual ceiling, so meaningful RRSP room normally begins after filing your first Canadian tax return."
      },
      {
        question: "Does my US or home-country credit score transfer to Canada?",
        answer: "No. Canadian credit bureaus (Equifax Canada and TransUnion Canada) maintain separate domestic files. Most newcomers start building Canadian credit from scratch through a newcomer credit card and cell-phone/utility accounts in their own name."
      },
      {
        question: "When must newcomers file Form T1135 for overseas assets?",
        answer: "You are exempt in the exact first calendar year you become a Canadian tax resident, but from your second tax year onward you must file Form T1135 if total specified foreign property exceeds $100,000 CAD at original cost (converted on residency date)."
      },
    ],
  },

  "income-depends-on-you": {
    seoTitle: "Protecting Your Household Income in Canada",
    readingMinutes: 8,
    dateModified: ENRICHED_DATE,
    tags: ["Income Protection", "Disability Insurance", "Life Insurance", "Risk Management"],
    sections: [
      {
        id: "human-capital-value",
        h2: "Your Largest Uninsured Asset Is Future Earning Power",
        paragraphs: [
          "Most Canadian households promptly insure a $45,000 vehicle and a $450,000 house, yet overlook the underlying income stream funding both. Someone earning $95,000 annually over a 25-year career will generate nearly $2.4 million before raises—making human earning capacity far larger than early investment balances.",
          "Protection planning is not about buying every policy available. It means identifying which household shocks your savings can absorb (small deductibles, short gaps) versus catastrophic income loss from premature death, multi-year disability, or serious illness that would permanently derail family housing and retirement."
        ],
        table: {
          head: ["Protection Policy Type", "Core Financial Trigger", "Common Blindspot in Group Plans"],
          rows: [
            ["Term Life Insurance", "Premature death leaving dependants or mortgage unpaid", "Group coverage ends on job change & rarely covers >1–2x salary"],
            ["Long-Term Disability (LTD)", "Illness or injury preventing you from earning an income", "Employer-paid LTD benefits are taxable income and capped low"],
            ["Critical Illness (CI)", "Tax-free lump sum on diagnosis (cancer, stroke, heart attack)", "Savings exhausted covering experimental care or spouse leave"],
            ["Emergency Liquid Buffer (3–6 mo)", "Layoff, temporary pay gap, or waiting period", "Assets trapped in home equity or volatile stock funds"],
          ],
        },
      },
      {
        id: "group-benefit-gaps",
        h2: "Three Hidden Weaknesses Inside Employer Group Disability & Life Plans",
        paragraphs: [
          "Many professionals assume their workplace benefits package covers them adequately until they inspect the certificate booklet. First, when an employer pays 100% of long-term disability (LTD) premiums, any monthly disability benefit received is fully taxable as ordinary income under Canadian tax rules—meaning a nominal 60% replacement quickly drops to ~42% net take-home pay.",
          "Second, group LTD frequently transitions from 'own-occupation' to 'any-occupation' after just 24 months, meaning an insurer can cut off benefits if you could perform any unrelated lower-paying job. Third, workplace life and disability policies are typically non-portable; changing employers, stepping into contracting/incorporation, or taking parental leave can strip away protection right when health issues arise."
        ],
        callout: {
          label: "Tax Rule Check",
          quote: "If YOU pay 100% of your disability premiums personally with after-tax dollars, monthly benefits arrive 100% tax-free.",
        },
      },
      {
        id: "sizing-protection-sensibly",
        h2: "How to Size Coverage Without Over-Insuring",
        paragraphs: [
          "Start by subtracting existing liquid savings, CPP survivor/disability benefits, and spousal earning capacity from fixed household obligations (remaining mortgage principal, childcare, education goals, and 5–10 years of transition living expenses). Most growing families discover that straightforward, low-cost Term-20 or Term-25 life insurance combined with individually owned supplemental disability protection closes 90% of risk exposure at modest monthly cost.",
          "Mortgage life insurance sold directly at bank closing desks should also be compared cautiously against personally owned term life coverage: bank creditor policies typically involve declining face values as the mortgage shrinks while premiums stay flat, and underwriting often happens at claim time rather than upfront."
        ],
      },
    ],
    checklist: {
      title: "Household Income Protection Audit Checklist",
      items: [
        "Pull your employer benefit certificate and confirm whether LTD premiums are employee-paid (tax-free benefit) or employer-paid (taxable benefit).",
        "Check your group LTD monthly maximum cap against your actual monthly after-tax living expenses.",
        "Calculate the life coverage needed to clear debts plus replace income for dependant years.",
        "Compare individually owned term life insurance against declining-balance bank mortgage creditor policies.",
        "Ensure beneficiary designations and backup guardians in provincial wills match your insurance policies.",
      ],
    },
    faqs: [
      {
        question: "Why is disability insurance often considered as important as life insurance?",
        answer: "Statistically, working-age Canadians face a significantly higher likelihood of experiencing a long-term illness or injury than dying before retirement—and during disability, household living expenses often rise while paycheques stop."
      },
      {
        question: "Are Canadian disability insurance payouts taxable?",
        answer: "It depends on who paid the premiums. If you pay 100% of the premiums with after-tax dollars (either individually or via employee payroll deductions), monthly disability benefits are tax-free. If your employer paid any portion of the premium, the entire benefit becomes taxable."
      },
      {
        question: "Is bank mortgage life insurance better than personal term life insurance?",
        answer: "Usually no for healthy applicants. Bank creditor insurance names the lender as beneficiary, shrinks as your balance drops, locks you to that lender, and often underwrites post-claim. Personal term life is up-front underwritten, portable, and pays your chosen family beneficiaries."
      },
      {
        question: "How long of a waiting period should I choose on disability insurance?",
        answer: "A 90-day or 120-day elimination (waiting) period usually lowers premiums meaningfully compared to a 30-day wait—provided you hold 3 to 6 months of liquid emergency savings or short-term employer sick leave to bridge those first months."
      },
    ],
  },

  "cpp-oas-start-age": {
    seoTitle: "CPP & OAS Start Age: Household Planning",
    readingMinutes: 8,
    dateModified: ENRICHED_DATE,
    tags: ["CPP & OAS", "Retirement Income", "Longevity Planning", "GIS & OAS Recovery"],
    sections: [
      {
        id: "statutory-adjustment-math",
        h2: "Comparing the Statutory Adjustment Mechanics for CPP and OAS",
        paragraphs: [
          "The Canada Pension Plan (CPP) and Old Age Security (OAS) use completely different eligibility rules and delay credits, so families should never reflexively claim both on the same birthday without testing their household cash flow.",
          "Every month you take CPP before age 65 cuts payments permanently by 0.6% (-7.2%/year, up to -36% at 60), whereas delaying past 65 increases monthly cheques by 0.7% per month (+8.4%/year, up to +42% at 70)—creating a 2.22x gap between a start at 60 versus 70 before annual CPI inflation indexing. OAS cannot begin before 65, but delaying adds 0.6% per month (+7.2%/year, up to +36% at 70)."
        ],
        table: {
          head: ["Start Age", "CPP Adjustment vs. Age 65", "OAS Adjustment vs. Age 65 (Q4 '26 Max $762.50 baseline)"],
          rows: [
            ["Age 60", "-36.0% (0.6%/mo × 60 mos)", "Not eligible until age 65"],
            ["Age 65", "100.0% baseline earned benefit", "100.0% (~$762.50/mo for 40 yrs residence, ages 65–74)"],
            ["Age 68", "+25.2% (+0.7%/mo × 36 mos)", "+21.6% (+0.6%/mo × 36 mos)"],
            ["Age 70", "+42.0% (+0.7%/mo × 60 mos)", "+36.0% (~$1,037/mo est. before annual CPI indexing)"],
          ],
        },
      },
      {
        id: "when-taking-early-wins",
        h2: "When Claiming at 60–65 Makes Strategic Sense—And When Waiting Wins",
        paragraphs: [
          "For low-income retirees eligible for the Guaranteed Income Supplement (GIS) between ages 65 and 70, delaying CPP can actually backfire: GIS is reduced by 50 cents for every dollar of non-OAS income (including CPP). Claiming CPP at 60 and directing modest RRSP funds out before age 65 often maximizes tax-free GIS starting at 65.",
          "Conversely, healthy retirees with non-registered savings or substantial RRSPs often win by drawing down personal RRSP/RRIF balances between ages 60 and 70 ('RRSP meltdown bridging') so they defer CPP and OAS to 70. Doing so locks in higher lifetime inflation-indexed guaranteed income, shrinks mandatory age-71+ RRIF minimums, and trims future OAS recovery tax (clawback) risk."
        ],
        callout: {
          label: "Child-Rearing & Drop-Out",
          quote: "Remember to request the CPP Child-Rearing Provision when applying: low-earnings years while caring for children under age 7 are dropped from your average.",
        },
      },
      {
        id: "oas-and-survivor-nuances",
        h2: "Residency Rules, Clawbacks, and Couple Coordination",
        paragraphs: [
          "Unlike CPP (which depends on contributory payroll earnings), OAS depends strictly on years lived in Canada after age 18—full OAS generally requires 40 years (partial pensions require at least 10 years for in-Canada recipients, or 20 years if retiring abroad, subject to international social security agreements). Note also that OAS increases automatically by 10% at age 75.",
          "Couples should test survivor math too: delaying CPP increases your base entitlement, though combined CPP retirement + survivor pensions are subject to statutory maximum caps. Running both spouses' numbers together avoids unwanted surprises."
        ],
      },
    ],
    checklist: {
      title: "CPP & OAS Timing Decision Checklist",
      items: [
        "Download your My Service Canada Account (MSCA) CPP Statement of Contributions and verify missing years.",
        "Check whether low expected retirement income qualifies you for GIS at age 65 (may favour early CPP + TFSA focus).",
        "Model an RRSP/RRIF bridge strategy between ages 60 and 70 if you carry sizable pre-tax savings.",
        "Confirm OAS residency years (or international totalization agreement credit) if you moved to Canada as an adult.",
        "Test household net income against the annual OAS recovery tax threshold (~$95k range) before triggering large RRIF payouts.",
      ],
    },
    faqs: [
      {
        question: "What is the difference between delaying CPP vs delaying OAS?",
        answer: "Delaying CPP past 65 pays a higher bonus: +0.7% per month (+8.4%/yr, max +42% at 70). Delaying OAS past 65 adds +0.6% per month (+7.2%/yr, max +36% at 70). Also, CPP can start as early as 60, whereas OAS cannot start before 65."
      },
      {
        question: "If I expect to qualify for GIS at 65, should I take CPP at 60?",
        answer: "Often yes. Because CPP payments reduce GIS entitlement roughly dollar-for-half-dollar, deferring CPP past 65 can cost you tax-free GIS benefits—whereas taking smaller CPP earlier at 60 leaves room for higher GIS at 65."
      },
      {
        question: "Do I lose CPP if I stop working at 60 and wait until 65 or 70 to collect?",
        answer: "Low-earning years after stopping work can reduce your average marginally unless absorbed by the general 17% low-earning drop-out provision (up to 8 lowest-earning years). Check your MSCA projection carefully, though the +8.4%/year deferral credit still outweighs most drop-out drag."
      },
      {
        question: "Does OAS automatically increase at age 75?",
        answer: "Yes. Canadian OAS pensions automatically receive an extra 10% boost starting the month after a recipient turns 75, indexed quarterly to the Consumer Price Index."
      },
    ],
  },

  "consumer-proposals-explained": {
    seoTitle: "Consumer Proposals Canada: Limits & Credit",
    readingMinutes: 8,
    dateModified: ENRICHED_DATE,
    tags: ["Consumer Proposal", "Debt Relief Canada", "BIA Insolvency", "Credit Rebuilding"],
    sections: [
      {
        id: "how-federal-proposals-work",
        h2: "How a Consumer Proposal Works Under Canada's Bankruptcy and Insolvency Act",
        paragraphs: [
          "A consumer proposal is a legally binding settlement filed exclusively through a federally regulated Licensed Insolvency Trustee (LIT) under the Bankruptcy and Insolvency Act (BIA). Rather than liquidating non-exempt assets in personal bankruptcy, you propose paying creditors a single fixed, zero-interest monthly amount (typically 20% to 40% of total unsecured debt) over up to 5 years (60 months).",
          "Proposals cover individuals whose combined unsecured debts (excluding a mortgage on a principal residence) do not exceed $250,000 ($500,000 for a qualifying joint filing). Because the LIT administers a single pooled distribution, creditor collection calls, wage garnishments, and lawsuits freeze immediately upon filing through a statutory stay of proceedings."
        ],
        table: {
          head: ["Dimension", "Consumer Proposal", "Personal Bankruptcy (First Time)"],
          rows: [
            ["Debt Eligibility Ceiling", "Up to $250,000 non-mortgage ($500k joint)", "No upper dollar cap ($1,000 minimum)"],
            ["Monthly Payment Flexibility", "Fixed over up to 60 months; 0% future interest", "Varies dynamically with surplus income thresholds"],
            ["Personal Assets / Home Equity", "Kept intact (provided secured loans stay current)", "Non-exempt equity above provincial caps can be seized"],
            ["Equifax / TransUnion Record", "R7 rating: removed 3 yrs post-completion (or 6 yrs post-filing)", "R9 rating: remains 6 to 7 years post-discharge"],
            ["Tax Debt & Student Loans", "Stops CRA collection interest; 7-yr rule applies to student debt", "Same 7-year post-study rule for government student loans"],
          ],
        },
      },
      {
        id: "what-remains-untouched",
        h2: "Debts That Survive—and Protected Registered Accounts",
        paragraphs: [
          "A common misconception is that a consumer proposal erases every financial obligation. In reality, secured debts (your mortgage or financed vehicle) stay outside the proposal if you want to keep the home or car—you must keep paying them normally. Similarly, child/spousal support arrears, court fines, fraud-based debts, and government student loans if you ceased full- or part-time studies less than 7 years ago are generally not discharged.",
          "On the positive side, RRSPs enjoy strong federal statutory protection during insolvency proceedings (except contributions made in the 12 months right before filing). Tax-Free Savings Accounts (TFSAs), however, do NOT enjoy insolvency creditor exemption—making cashing out an RRSP unnecessarily before consulting an LIT an expensive mistake."
        ],
        callout: {
          label: "Before Touching Your RRSP",
          quote: "Never cash out an RRSP to pay 100 cents on the dollar to credit card companies before speaking with a federally Licensed Insolvency Trustee.",
          note: "Credit counselling agencies negotiate informal repayment plans with full principal + partial interest, whereas only an LIT can legally bind CRA and all creditors with debt reduction.",
        },
      },
      {
        id: "rebuilding-after-filing",
        h2: "Rebuilding Canadian Credit Immediately During and After a Proposal",
        paragraphs: [
          "Completing all proposal payments faster than the 60-month schedule shortens how long the R7 mark stays on your credit report—Equifax and TransUnion purge completed proposals 3 years after full payoff (or 6 years after initial filing, whichever comes FIRST).",
          "As soon as the proposal is accepted and budget stabilizes, obtaining a small $500 secured credit card, paying every cell phone and utility bill on time, and holding utilization under 20% helps re-establish fresh R1 trade lines alongside the proposal so your credit score recovers markedly by completion."
        ],
      },
    ],
    checklist: {
      title: "Consumer Proposal Due Diligence Checklist",
      items: [
        "Consult directly with a federally Licensed Insolvency Trustee (initial consultations are typically free) rather than unregulated 'debt consultants' charging upfront fees.",
        "Do NOT withdraw RRSP or pension funds to pay unsecured creditors prior to getting formal legal insolvency advice.",
        "Confirm whether total non-mortgage debts fall within the $250,000 individual ($500,000 joint) BIA threshold.",
        "Verify whether any student loans crossed the 7-year post-study threshold before relying on insolvency discharge.",
        "Check whether any TFSA or non-registered savings exist when structuring your proposal lump sum or monthly offer.",
      ],
    },
    faqs: [
      {
        question: "How long does a consumer proposal stay on my Canadian credit report?",
        answer: "A consumer proposal appears as an R7 rating and is removed 3 years after you complete your final payment, or 6 years from the original filing date—whichever occurs earlier. Paying off the proposal early shrinks the timeline."
      },
      {
        question: "Does a consumer proposal include CRA income tax or HST debt?",
        answer: "Yes. Unlike informal credit counselling plans, a formal consumer proposal legally binds the Canada Revenue Agency (provided tax returns are up to date and CRA holds reasonable voting share) and stops future CRA interest/penalties."
      },
      {
        question: "Will I lose my house or RRSP if I file a consumer proposal?",
        answer: "Generally no. Because you negotiate a fixed settlement funded from household cash flow, you keep your home, vehicle, and RRSP savings as long as you maintain your regular mortgage and auto loan payments."
      },
      {
        question: "Can I pay off a consumer proposal faster without penalty?",
        answer: "Yes. All Canadian consumer proposals carry zero prepayment penalties. Increasing monthly payments or contributing a bonus clears the proposal sooner and starts the 3-year credit removal clock earlier."
      },
    ],
  },

  // =========================================================================
  // PART 2: REMAINING 22 EXISTING ARTICLES MISSING FAQs + CANNIBALIZATION TUNING
  // =========================================================================
  "canadian-mortgage-renewal-shock-liquidity-trap": {
    seoTitle: "Mortgage Renewal: Don't Raid TFSA or RRSP",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Should I withdraw from my TFSA to pay down my mortgage at renewal?",
        answer: "Compare the guaranteed mortgage rate saved against expected after-tax compounding inside your TFSA—and evaluate your remaining emergency buffer. Liquidating a TFSA erases tax-free growth permanently until next year's re-contribution room opens, and once sent to mortgage principal, that cash loses easy liquidity."
      },
      {
        question: "Why is withdrawing from an RRSP to prepay a mortgage almost always a trap?",
        answer: "RRSP withdrawals are 100% taxable as ordinary income at your highest marginal bracket (often 35% to 53%), and that RRSP contribution room is permanently lost—you cannot put the money back later like a TFSA."
      },
      {
        question: "Does a straight mortgage switch at renewal require a new OSFI B-20 stress test?",
        answer: "For insured mortgages and (since late 2024 OSFI guidance) qualifying straight switches of uninsured mortgages without increasing balance or extending amortization, switching lenders at renewal does not trigger a new federal B-20 stress test."
      },
      {
        question: "How does extending amortization at renewal affect total interest paid?",
        answer: "Stretching a 15- or 20-year remaining amortization back out to 25 or 30 years lowers immediate monthly cash strain, though it adds tens of thousands in lifetime interest unless you step payments back up later via lump-sum privileges."
      },
    ],
  },

  "canadian-ccpc-passive-income-grind-sbd-tax-trap": {
    seoTitle: "CCPC $50k Passive Income Limit Explained",
    description:
      "How the $50k–$150k AAII passive income band grinds the federal $500k Small Business Deduction 5:1, and key strategic responses for Canadian CCPCs.",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "How does the CRA $50,000 passive income grind work for CCPCs?",
        answer: "Under Subsection 125(5.1) of the Income Tax Act, every $1 of Adjusted Aggregate Investment Income (AAII) above $50,000 across an associated corporate group reduces the $500,000 federal Small Business Deduction limit by $5, reaching zero at $150,000 of passive income."
      },
      {
        question: "Do all provinces follow the federal $50,000 passive income clawback?",
        answer: "No. Ontario and New Brunswick decoupled from the federal passive income grind—preserving their lower provincial small business rates up to $500,000—whereas provinces like Nova Scotia and British Columbia coupled to it (and Nova Scotia grinds its $700k provincial limit 7:1)."
      },
      {
        question: "Does an exempt corporate life insurance policy generate AAII?",
        answer: "No. Passive growth accumulating inside an exempt corporate-owned permanent life insurance policy does not count toward Adjusted Aggregate Investment Income (AAII) and generates a tax-free Capital Dividend Account (CDA) credit upon death."
      },
      {
        question: "Does an Individual Pension Plan (IPP) help reduce corporate passive income?",
        answer: "Yes. Moving surplus corporate cash into a tax-deductible IPP creates a corporate deduction and removes future investment income from the CCPC's taxable portfolio, keeping AAII below the $50,000 threshold."
      },
    ],
  },

  "term-vs-permanent-life-insurance": {
    seoTitle: "Term vs Permanent Life Insurance Canada",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "When is term life insurance better than permanent life insurance in Canada?",
        answer: "Term life insurance (such as Term-10, Term-20, or Term-30) is almost always more cost-effective for temporary obligations like replacing employment income while children grow up, covering a 25-year mortgage, or protecting business loans."
      },
      {
        question: "When does permanent life insurance make sense in Canada?",
        answer: "Permanent coverage (Whole Life or Universal Life) makes sense for lifelong obligations: funding capital gains taxes at death on a family cottage or business shares, equalizing an estate across children, leaving charitable legacies, or sheltering corporate surplus inside a CCPC."
      },
      {
        question: "Can I convert a Canadian term life policy into permanent life insurance later?",
        answer: "Yes. Most major Canadian term policies include a contractual conversion privilege up to age 65 or 70 allowing you to convert some or all of the face amount into permanent coverage with zero medical underwriting—valuable if your health declines."
      },
      {
        question: "Are life insurance death benefits taxable in Canada?",
        answer: "No. Personally owned life insurance death benefits are paid completely income-tax-free to named beneficiaries, and bypass provincial probate fees when a beneficiary other than the estate is named."
      },
    ],
  },

  "internationally-trained-doctors-nurses-first-year": {
    seoTitle: "Doctors & Nurses in Canada: Year 1 Money",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Can internationally trained doctors and nurses open a TFSA during licensing exams?",
        answer: "Yes, once you are 18+ with a valid SIN and have established Canadian tax residency—though your contribution room starts strictly from your arrival year ($7,000 in 2026; $7,500 in 2027), and you should first ensure 6–9 months of liquid licensing/exam cash reserves."
      },
      {
        question: "Should a newly licensed physician incorporate a Medical Professional Corporation (MPC) immediately?",
        answer: "Incorporation makes financial sense only when you consistently retain surplus cash inside the practice beyond what your family needs to live—typically after clearing high-interest debt, maximizing TFSA/FHSA/RRSPs, and establishing personal cash buffers."
      },
      {
        question: "Can I deduct Canadian medical licensing exam fees like MCCQE or NCLEX on taxes?",
        answer: "Yes. Under CRA tuition tax credit rules, qualifying examination fees paid to Canadian regulatory bodies (such as the Medical Council of Canada, Royal College, or provincial nursing colleges) for obtaining occupational status are generally eligible tuition credits."
      },
      {
        question: "Why must internationally trained nurses or physicians watch Form T1135 in Year 2?",
        answer: "If you retain bank accounts, real estate (not exclusively personal-use), or investments abroad whose original cost exceeds $100,000 CAD on your arrival date, you become subject to annual Form T1135 reporting starting in your second Canadian tax year."
      },
    ],
  },

  "fhsa-vs-hbp-first-time-home-buyer-stacking": {
    seoTitle: "FHSA + HBP Stacking: Up to $100k First Home",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Can a Canadian first-time buyer withdraw from both an FHSA and the RRSP Home Buyers' Plan?",
        answer: "Yes. Following federal legislative changes, eligible first-time buyers can combine tax-free FHSA withdrawals (up to $40,000 lifetime principal plus investment growth) alongside up to $60,000 per person from the RRSP Home Buyers' Plan (HBP) for the exact same qualifying home purchase."
      },
      {
        question: "How is repayment handled when combining FHSA and HBP?",
        answer: "Qualifying FHSA withdrawals NEVER need to be repaid. The RRSP Home Buyers' Plan amount ($60,000 max per person) must be repaid into your RRSP over 15 years—with the extended 5-year grace window applying to qualifying withdrawals made through December 31, 2025, vs. the standard 2-year schedule for post-2025 purchases unless extended."
      },
      {
        question: "Can I transfer RRSP funds directly into an FHSA instead of using the HBP?",
        answer: "Yes, via CRA Form RC720, subject to your available annual/carry-forward FHSA room (up to $8,000/yr + max $8,000 carry-forward, $40,000 lifetime). Note that transferring from RRSP to FHSA creates no extra tax deduction, nor does it restore lost RRSP room—though it permanently waives repayment."
      },
      {
        question: "Can a couple stack $200,000 combined toward a first home?",
        answer: "Yes. If both spouses qualify independently as first-time buyers and maximize both accounts, together they can withdraw $80,000+ of FHSA principal/growth plus $120,000 in RRSP HBP withdrawals."
      },
    ],
  },

  "cpp-timing-age-60-vs-65-vs-70-mathematical-breakeven": {
    seoTitle: "CPP at 60 vs 65 vs 70: Breakeven Math",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What is the exact breakeven age for taking CPP at 60 vs 65 vs 70?",
        answer: "Without factoring investment returns or inflation differences, cumulative payouts at age 65 catch up to claiming at 60 around age 74; delaying to 70 catches up to age 65 around age 82 (and catches up to age 60 around age 77–78). Accounting for real inflation protection and low-risk bridge yields shifts breakeven only modestly."
      },
      {
        question: "How much more monthly income does delaying CPP to age 70 pay vs 60?",
        answer: "Starting at age 70 pays 142% of your age-65 pension, whereas starting at age 60 pays 64%—meaning the monthly inflation-indexed pension at 70 is 2.22 times larger (122% higher) than claiming at 60."
      },
      {
        question: "What is an RRSP meltdown bridge for delaying CPP to age 70?",
        answer: "Instead of claiming reduced CPP at 60, retirees withdraw modestly from their RRSP/RRIF between ages 60 and 70 while in lower tax brackets. That funds living expenses so CPP and OAS grow at 8.4%/7.2% per year while reducing future mandatory RRIF clawback exposure."
      },
      {
        question: "Does taking CPP early while still working reduce future benefits?",
        answer: "Contributions made while receiving CPP between ages 60 and 65 are mandatory and earn the Post-Retirement Benefit (PRB), adding small annual increments to your pension; between 65 and 70, working recipients can elect to stop contributing using Form CPT30."
      },
    ],
  },

  "canadian-alternative-minimum-tax-amt-high-earners-guide": {
    seoTitle: "Canada AMT Guide: 20.5% Rate & Key Rules",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Who is most likely to trigger Canada's Alternative Minimum Tax (AMT)?",
        answer: "Individuals earning above the indexed basic exemption ($181,440 in 2026) who realize large capital gains (including Lifetime Capital Gains Exemption sales), claim employee stock option deductions, incur significant interest deductions, or make substantial charitable gifts of appreciated securities."
      },
      {
        question: "What is the AMT exemption and tax rate in 2026?",
        answer: "For 2026, the federal AMT basic exemption matches the start of the 4th federal tax bracket ($181,440, indexed from $173,205 in 2024 and $177,882 in 2025), and any adjusted taxable income above that threshold faces a 20.5% flat federal AMT rate (plus provincial AMT surtaxes outside Quebec)."
      },
      {
        question: "How are charitable donations treated under Bills C-59 and C-69?",
        answer: "Under Bill C-69, 80% of the charitable donation tax credit is allowed against AMT (up from the original 50% proposal), while capital gains on publicly listed shares donated to registered charities are included at 30% for AMT calculation purposes."
      },
      {
        question: "Is AMT a permanent double tax?",
        answer: "Not necessarily. Under Section 120.2 of the Income Tax Act, federal AMT paid above regular tax becomes a non-refundable credit you can carry forward for up to 7 taxation years to offset years when your ordinary Part I tax exceeds AMT—though lower-income retirees with no future ordinary income may lose the carry-forward."
      },
    ],
  },

  "resp-withdrawal-strategy-eap-pse-grant-clawback": {
    seoTitle: "RESP Withdrawals: EAP vs PSE & Grants",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What is the difference between EAP and PSE RESP withdrawals?",
        answer: "An Educational Assistance Payment (EAP) withdraws investment growth and government grants (CESG/CLB) and is taxable in the student's hands. A Post-Secondary Education (PSE) withdrawal returns the subscriber's original contributions completely tax-free with no dollar limit."
      },
      {
        question: "What is the 13-week RESP withdrawal limit for first-semester students?",
        answer: "During the first 13 consecutive weeks of enrollment in a qualifying full-time post-secondary program, EAP withdrawals are capped at $8,000 (or $4,000 for part-time programs). PSE principal withdrawals have zero statutory limit."
      },
      {
        question: "In what order should parents draw EAP vs PSE inside an RESP?",
        answer: "Usually, draw EAPs (grants + growth) first while the student's annual income sits near or below the ~$16,000 Basic Personal Amount—so the income is taxed at 0%—and leave tax-free PSE principal for last, preventing unused grant clawbacks if a student leaves school early."
      },
      {
        question: "What happens to unused RESP grants if my child never attends post-secondary school?",
        answer: "Remaining CESG and Canada Learning Bond amounts must be returned to the federal government. Your original PSE principal returns tax-free, and accumulated investment income can be transferred tax-deferred (up to $50,000) into the subscriber's RRSP if contribution room exists, avoiding the extra 20% AIP penalty tax."
      },
    ],
  },

  "prescribed-rate-loans-spousal-income-splitting": {
    seoTitle: "CRA Attribution Rules: ITA 74.1 Overview",
    description:
      "How CRA spousal and minor attribution rules (ITA 74.1 & 74.2) tax gifted investment returns back to the higher-earning spouse, plus legal exceptions.",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What are CRA's spousal income attribution rules under ITA Section 74.1?",
        answer: "If a higher-income spouse gifts or lends money at zero interest to a lower-income spouse to invest, Section 74.1 attributes all resulting interest, dividends, and capital gains back onto the higher earner's tax return at their marginal rate."
      },
      {
        question: "Does gifting cash to my spouse's TFSA trigger attribution rules?",
        answer: "No. Investment income earned inside a TFSA is completely exempt from attribution while remaining in the TFSA—making funding a lower-income spouse's TFSA one of the cleanest income-splitting tools available."
      },
      {
        question: "Do attribution rules apply to Canada Child Benefit (CCB) money invested for children?",
        answer: "No. Investing Canada Child Benefit payouts in an in-trust account for a minor child is an exception to attribution—income and capital gains generated from CCB funds are taxed in the child's name."
      },
      {
        question: "How does a prescribed rate loan avoid spousal attribution?",
        answer: "Under Subsection 74.5(2), lending investment capital to a spouse via a written promissory note at CRA's published prescribed interest rate—and ensuring interest is actually paid every year by January 30—shifts investment returns above the loan rate onto the lower-income spouse's return."
      },
    ],
  },

  "oas-clawback-mitigation-threshold-canadian-retirees": {
    seoTitle: "OAS Recovery Tax Thresholds & Strategies",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "How is the Old Age Security (OAS) clawback calculated in Canada?",
        answer: "Under Section 180.2 of the Income Tax Act, for every dollar of net world income (Line 23400) exceeding the annual base threshold (around $95,323 for recent adjustment years), your OAS pension is reduced by 15 cents (15%) until fully clawed back near ~$154k–$160k."
      },
      {
        question: "Why do Canadian eligible dividends sometimes trigger a worse OAS clawback?",
        answer: "Because CRA includes the 38% grossed-up taxable dividend amount on Line 23400 rather than actual cash received—every $1,000 of Canadian eligible dividends adds $1,380 toward your OAS recovery threshold."
      },
      {
        question: "How can retirees lower net income to reduce OAS clawbacks?",
        answer: "Effective tools include shifting non-registered interest assets into a TFSA, splitting up to 50% of eligible pension/RRIF income with a lower-income spouse (Form T1032), drawing RRSPs smoothly before age 71, and timing large capital gains carefully."
      },
      {
        question: "Do TFSA withdrawals count toward the OAS recovery tax threshold?",
        answer: "No. Money withdrawn from a Tax-Free Savings Account (TFSA) is completely excluded from Line 23400 net income, protecting both OAS payments and Guaranteed Income Supplement (GIS) eligibility."
      },
    ],
  },

  "credit-cards-loans-lines-of-credit-repayment-strategies": {
    seoTitle: "Debt Repayment: Cards, Loans & LOCs",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Which is mathematically cheaper: the debt avalanche or debt snowball method?",
        answer: "The debt avalanche (paying minimums on all debts and putting every extra dollar toward the highest APR first) always saves the most total interest and shortens payoff time fastest. The snowball method targets smallest balances first for faster psychological momentum."
      },
      {
        question: "When does consolidating credit card debt into a Line of Credit actually fail?",
        answer: "Consolidation fails when borrowers transfer a $20,000 balance from a 21% credit card onto a 7.5% LOC, keep making tiny minimum interest-only payments, and then slowly run the credit card balance back up—doubling total debt."
      },
      {
        question: "Should I take a personal loan or use a HELOC to clear high-interest credit cards?",
        answer: "A personal installment loan carries a fixed payoff date and higher rate without pledging your home, whereas a HELOC offers lower variable rates tied to Prime (4.95% after the Dec 9, 2026 BoC move) but converts unsecured consumer debt into debt secured against your residence."
      },
      {
        question: "Why does paying below 30% credit card utilization help my Canadian credit score?",
        answer: "Canadian credit bureaus heavily weigh credit utilization (balance divided by total limit). Keeping revolving balances under 30%—and ideally under 10%—signals low credit stress even before the balance reaches zero."
      },
    ],
  },

  "mortgages-home-buying-fixed-vs-variable-amortization-stress-test": {
    seoTitle: "Canada Mortgages: Fixed, Variable & B-20",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What rate is used in Canada's OSFI B-20 mortgage stress test?",
        answer: "Federally regulated lenders must qualify borrowers at the higher of 5.25% OR your contractual mortgage rate plus 2.0%—so a 4.69% mortgage contract requires qualifying at 6.69%."
      },
      {
        question: "Why can breaking a 5-year fixed mortgage cost far more than breaking a variable mortgage?",
        answer: "Variable-rate mortgages generally carry a predictable penalty equal to 3 months of interest, whereas breaking a fixed-rate mortgage at a major bank uses the Interest Rate Differential (IRD)—often using discounted posted rates that can trigger tens of thousands in penalties."
      },
      {
        question: "When are Canadian first-time home buyers eligible for a 30-year insured amortization?",
        answer: "Under federal insured mortgage rules expanded in late 2024, first-time home buyers nationwide and buyers of newly built homes qualify for up to 30-year insured amortizations on properties under the $1.5M insured price cap."
      },
      {
        question: "Does choosing a 30-year amortization reduce buying discipline if I can make lump sums?",
        answer: "A 30-year amortization lowers required minimum cash flow—helpful for qualifying or managing early childcare costs—and you can always accelerate payments back to a 20- or 25-year payoff schedule using annual prepayment privileges without binding yourself during lean months."
      },
    ],
  },

  "personal-line-of-credit-vs-heloc-canada": {
    seoTitle: "Personal Line of Credit vs HELOC Canada",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What is the maximum LTV limit on a Canadian HELOC under OSFI rules?",
        answer: "Under federal OSFI guidelines, the revolving (interest-only) portion of a Home Equity Line of Credit (HELOC) cannot exceed 65% of the property's appraised value, while total combined mortgage plus HELOC lending is capped at 80% LTV."
      },
      {
        question: "Can a lender freeze or call in my HELOC or personal line of credit?",
        answer: "Yes. Both personal lines of credit and HELOCs are demand credit facilities—lenders retain contractual rights to lower limits, raise spreads above prime, or demand repayment if property values, credit scores, or borrower income deteriorate."
      },
      {
        question: "When is HELOC interest tax-deductible in Canada?",
        answer: "Under ITA Paragraph 20(1)(c), interest paid on borrowed funds is only tax-deductible if the loan can be directly traced (without commingling personal spending) to acquiring investments or income-producing assets with a reasonable expectation of taxable income—such as non-registered dividend stocks, never a TFSA or RRSP."
      },
      {
        question: "How does a 2.75% Bank of Canada rate (4.95% prime) affect variable LOCs?",
        answer: "Because personal LOCs and HELOCs float directly off lender prime rates (typically Prime + 0.50% for HELOCs or Prime + 2%–5% for unsecured LOCs), every 25 bps Bank of Canada rate hike raises monthly minimum interest charges immediately on the next billing cycle."
      },
    ],
  },

  "how-much-tax-do-i-save-with-a-10000-rrsp-contribution": {
    seoTitle: "Tax Refund on a $10,000 RRSP Contribution",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "How much tax does a $10,000 RRSP contribution actually save?",
        answer: "Your exact tax refund equals $10,000 multiplied by your combined federal and provincial marginal tax rate—ranging from roughly $2,000 at a $45,000 income up to $4,300–$5,350 if your top income sits between $115,000 and $250,000+ depending on your province."
      },
      {
        question: "Does an RRSP contribution increase my Canada Child Benefit (CCB)?",
        answer: "Yes. Because an RRSP deduction lowers Line 23600 Adjusted Family Net Income (AFNI), families receiving income-tested CCB benefits see both an income-tax refund AND higher tax-free CCB payments the following July—pushing combined marginal efficiency noticeably higher."
      },
      {
        question: "Should I invest my RRSP tax refund or spend it?",
        answer: "Spending your RRSP tax refund breaks tax-rate equivalence with a TFSA. Reinvesting the refund (either back into your TFSA, extra RRSP, or high-rate debt) preserves the full pre-tax compounding advantage."
      },
      {
        question: "What is the RRSP deadline for deducting a contribution against the 2026 tax year?",
        answer: "You generally have the first 60 days of the following calendar year (on or around March 1, 2027) to contribute and choose whether to deduct the amount on your 2026 return or carry the deduction forward to a higher-income year."
      },
    ],
  },

  "tfsa-vs-rrsp-vs-fhsa-which-to-maximize-first": {
    seoTitle: "TFSA vs RRSP vs FHSA Order of Priority",
    description:
      "Decision priority waterfall ordering FHSA ($40k), employer RRSP matches, TFSA ($7,500 '27), and unmatched RRSP contributions by income bracket.",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What is the usual contribution priority order between FHSA, TFSA, and RRSP?",
        answer: "First capture 100% of any free employer RRSP match. Second, if you are an eligible first-time buyer, prioritize the FHSA ($8,000/yr) because it combines an RRSP deduction with a TFSA tax-free home withdrawal. Third, compare TFSA ($7,000 '26 / $7,500 '27) vs. unmatched RRSP based on whether your current marginal tax bracket exceeds expected retirement brackets."
      },
      {
        question: "Can I deduct an FHSA or RRSP contribution in a later higher-earning year?",
        answer: "Yes. With both an FHSA and an RRSP, you can make contributions now to start tax-free compounding immediately and carry forward the tax deduction indefinitely until your income enters a higher marginal bracket."
      },
      {
        question: "Why might someone earning under $55,000 favour a TFSA over an RRSP?",
        answer: "In lower marginal tax brackets (~20%–28%), RRSP deductions save relatively little upfront tax, whereas future RRSP/RRIF withdrawals risk reducing income-tested Guaranteed Income Supplement (GIS) benefits dollar-for-half-dollar after age 65."
      },
      {
        question: "Does contributing to an FHSA reduce my RRSP contribution room?",
        answer: "No. Your $8,000 annual ($40,000 lifetime) FHSA room is completely separate from and in addition to your 18% earned-income RRSP room and annual TFSA dollar limits."
      },
    ],
  },

  "accidental-fhsa-over-contributions-non-resident-freezes": {
    seoTitle: "FHSA Over-Contributions & Form RC727",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What is the penalty for over-contributing to an FHSA?",
        answer: "Under ITA Section 207.02, CRA imposes a punitive tax equal to 1% per month on the highest excess FHSA amount during any given month until the over-contribution is absorbed by January 1 new room or removed as a designated withdrawal."
      },
      {
        question: "How do I fix an accidental FHSA over-contribution without paying 1% monthly?",
        answer: "You must withdraw the exact designated excess amount promptly (using CRA Form RC727 if removing taxable or excess transfers cleanly) and file Form RC728 (FHSA Return) by June 30 of the following year to report the excess months and request a penalty waiver if reasonable error applies."
      },
      {
        question: "Does FHSA carry-forward room accumulate before I open the account?",
        answer: "No. Unlike the TFSA (which accumulates automatically at age 18), you only earn your initial $8,000 FHSA room—and up to $8,000 of unused carry-forward—after you officially open your first FHSA."
      },
      {
        question: "What happens to my FHSA if I leave Canada and become a non-resident?",
        answer: "You may keep the existing FHSA open to grow tax-free in Canada, and you can continue contributing if eligible, EXCEPT you cannot make a tax-free qualifying home withdrawal while a non-resident of Canada (leaving you facing withholding taxes unless repatriating before buying)."
      },
    ],
  },

  "irs-foreign-trust-nightmare-moving-to-us-with-tfsa": {
    seoTitle: "Moving to the US with a TFSA: IRS Trap",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Is a Canadian TFSA tax-free under the Canada–U.S. Tax Treaty?",
        answer: "No. Unlike an RRSP/RRIF (protected under Article XVIII of the Canada–U.S. Tax Treaty), the IRS generally does not recognize a TFSA as a tax-deferred pension plan—meaning annual interest, dividends, and realized capital gains are taxable on your U.S. Form 1040."
      },
      {
        question: "Do I have to file IRS Forms 3520 and 3520-A for a Canadian TFSA?",
        answer: "Because many U.S. cross-border CPAs treat trust-structured TFSAs (though not necessarily certain direct GIC/annuity wrappers under newer IRS Rev. Proc. 2020-17 debates) as foreign grantor trusts, missing protective Forms 3520/3520-A risks minimum penalties of $10,000 USD per form per year."
      },
      {
        question: "Why are Canadian ETFs and mutual funds inside a TFSA or taxable account dangerous for U.S. taxpayers?",
        answer: "The IRS classifies almost all Canadian-domiciled ETFs and mutual funds as Passive Foreign Investment Companies (PFICs), requiring complex Form 8621 filings per fund and subjecting gains to top ordinary U.S. tax rates plus daily interest charges."
      },
      {
        question: "Should I liquidate my TFSA before establishing U.S. tax residency?",
        answer: "Yes, in the vast majority of cross-border moves, closing or emptying your TFSA before December 31 prior to starting U.S. tax residency simplifies compliance completely—and because Canada tracks your departure balance, you regain full withdrawal room if you ever move back to Canada."
      },
    ],
  },

  "corporate-passive-income-trap-50000-clawback-rule": {
    seoTitle: "T2 Schedule 7: AAII $50k Clawback Filing",
    description:
      "Technical corporate tax compliance breakdown: how ITA s. 125(5.1) works on CRA T2 Schedule 7 across associated CCPCs once AAII tops $50,000.",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What schedule tracks CCPC passive investment income on corporate T2 returns?",
        answer: "CRA uses T2 Schedule 7 (Aggregate Investment Income and Income Eligible for the Small Business Deduction) alongside Schedule 23 for associated corporations to compute Adjusted Aggregate Investment Income (AAII) and any 5:1 reduction to the $500,000 business limit."
      },
      {
        question: "Do passive earnings inside an associated holding company (Holdco) grind Opco's SBD?",
        answer: "Yes. AAII is aggregated across ALL associated Canadian-controlled private corporations worldwide. Placing investments in a separate associated Holdco does NOT escape the $50,000 AAII threshold."
      },
      {
        question: "Are Canadian eligible dividends from public stocks included in AAII?",
        answer: "Yes. Unlike regular Part IV refundable tax math, Adjusted Aggregate Investment Income specifically includes non-connected portfolio dividends from Canadian public corporations, plus interest, net rental income, and taxable capital gains from non-active assets."
      },
      {
        question: "Are capital gains on selling active business property counted in AAII?",
        answer: "No. Taxable capital gains realized from disposing of 'active assets' used principally in an active business (or shares of certain connected small business corporations) are explicitly excluded from AAII."
      },
    ],
  },

  "66-percent-capital-gains-tax-family-cottage-trap": {
    seoTitle: "Family Cottage Tax Trap: s. 70(5) & T2091",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What is the Canadian capital gains inclusion rate on a family cottage in 2026?",
        answer: "With the proposed increase to 66.67% cancelled in 2025, capital gains realized on second properties and family cottages remain at the 50% inclusion rate across all dollar amounts—still creating sizable tax bills on decades of appreciation."
      },
      {
        question: "How does CRA Section 70(5) tax a cottage when the last surviving spouse passes away?",
        answer: "On the final surviving owner's death, CRA treats the cottage as sold at fair market value (Section 70(5) deemed disposition). Half of the cumulative gain minus documented capital improvements is added to the final T1 tax return—creating cash tax due even when children keep the property."
      },
      {
        question: "Can Form T2091 protect both a city home and a cottage from capital gains tax?",
        answer: "No. A married couple can only designate ONE property per year as their Principal Residence using Form T2091 (plus the '+1 year' rule). Using the exemption on a cottage exposes those overlapping years of your city home's appreciation to tax instead."
      },
      {
        question: "How do families fund cottage capital gains tax without forcing children to sell?",
        answer: "Common solutions include permanent joint-last-to-die life insurance sized to projected final tax liabilities (paying tax-free cash exactly when Section 70(5) triggers), retaining contractor renovation receipts to raise Adjusted Cost Base (ACB), or structured gifting/sales over time."
      },
    ],
  },

  "switching-uninsured-mortgages-without-osfi-stress-test": {
    seoTitle: "Mortgage Straight-Switch Without B-20 Test",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Can I switch an uninsured Canadian mortgage at renewal without re-qualifying on the B-20 stress test?",
        answer: "Yes. Under updated OSFI policy effective late 2024, borrowers executing a straight switch of an uninsured mortgage at renewal to a new federally regulated lender do not face the B-20 minimum qualifying rate stress test, provided loan balance and remaining amortization do not increase."
      },
      {
        question: "Does adding $20,000 or resetting amortization to 30 years disqualify a straight switch?",
        answer: "Yes. Increasing the mortgage principal (refinancing / equity take-out) or extending the remaining amortization past what remains on your schedule removes the straight-switch exemption and requires full B-20 stress-test underwriting."
      },
      {
        question: "Do I still need to prove income and credit when switching lenders without the stress test?",
        answer: "Yes. Bypassing the B-20 qualifying rate buffer only removes the contractual rate + 2% stress hurdle; the new lender still verifies current income, debt-service ratios at the actual contract rate, credit score, and legal collateral title."
      },
      {
        question: "Why does removing the stress test on switches save renewal borrowers money?",
        answer: "Previously, trapped uninsured borrowers who could not pass a +2% stress test had no choice but to accept uncompetitive renewal rates from their existing bank. Straight-switch competition lets qualifying borrowers shop across banks for sharper rates."
      },
    ],
  },

  "canada-federal-budget-capital-gains-cei-amt-analysis": {
    seoTitle: "Capital Gains at 50%, LCGE $1.275M & AMT",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "Was the 66.67% Canadian capital gains inclusion rate ever enacted?",
        answer: "No. Following political and legislative changes in early 2025, the proposed 66.67% inclusion rate above $250,000 was formally cancelled, keeping Canadian capital gains inclusion at 50% for individuals, trusts, and corporations."
      },
      {
        question: "What is the Lifetime Capital Gains Exemption (LCGE) limit in 2026?",
        answer: "The Lifetime Capital Gains Exemption on qualifying small business corporation shares (QSBC) and qualified farm/fishing property increased to $1.25 million in 2024 and indexed to approximately $1.275 million for 2026."
      },
      {
        question: "How does the Canadian Entrepreneurs' Incentive (CEI) work alongside LCGE?",
        answer: "Where applicable under enacted phasing schedules, the Canadian Entrepreneurs' Incentive reduces the capital gains inclusion rate by half on qualifying founder shares up to incremental lifetime limits—though strict active ownership and sector exclusions apply."
      },
      {
        question: "Can selling a business under the $1.275M LCGE still trigger Alternative Minimum Tax?",
        answer: "Yes. Because AMT limits the LCGE exemption effect and includes 100% of regular capital gains above the $181,440 (2026) exemption at a 20.5% federal rate, business sellers using LCGE frequently trigger temporary AMT that can be recovered over the following 7 years."
      },
    ],
  },

  "prescribed-rate-spousal-loans-tax-arbitrage-guide": {
    seoTitle: "Spousal Loan Interest: Jan 30 Deadline",
    dateModified: ENRICHED_DATE,
    faqs: [
      {
        question: "What happens if a spousal loan interest payment misses the January 30 CRA deadline?",
        answer: "Missing the January 30 payment deadline by even one day permanently taints that specific loan for the missed year AND all future years—permanently attributing 100% of investment income back to the lending spouse under ITA Section 74.1."
      },
      {
        question: "Can a missed January 30 interest payment be fixed by paying double next year?",
        answer: "No. CRA has zero discretionary waiver for a late prescribed-rate loan interest payment. You would have to fully unwind the loan, sell assets (potentially realizing capital gains), and start a brand-new promissory note from scratch."
      },
      {
        question: "How is CRA's prescribed interest rate locked in?",
        answer: "The promissory note locks in whichever CRA quarterly prescribed rate was in effect on the exact date the loan was advanced for the entire life of the loan—even if market rates or future CRA prescribed rates rise later."
      },
      {
        question: "Must interest be paid with traceable cash rather than added to the loan balance?",
        answer: "Yes. Interest must be physically transferred via traceable cheque or electronic bank transfer from the borrowing spouse's own account to the lending spouse's account on or before January 30 every calendar year; capitalizing or offsetting interest fails CRA rules."
      },
    ],
  },
};

export function applyArticleEnrichment(article: Article): Article {
  const enrichment = ARTICLE_ENRICHMENTS[article.slug];
  if (!enrichment) return article;
  return {
    ...article,
    ...enrichment,
  };
}
