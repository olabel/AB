import { BLINDSPOTS_DATA } from "./blindspotsData.ts";

export interface RuleChangeItem {
  id: string;
  month: string;
  year: number;
  category: "rates" | "tax" | "mortgage" | "corporate";
  categoryLabelEn: string;
  categoryLabelFr: string;
  titleEn: string;
  titleFr: string;
  summaryEn: string;
  summaryFr: string;
  ahmedAnalysisEn: string;
  ahmedAnalysisFr: string;
  actionItemsEn: string[];
  actionItemsFr: string[];
  relatedLink?: {
    toEn: string;
    toFr: string;
    labelEn: string;
    labelFr: string;
  };
  officialSource: {
    label: string;
    url: string;
  };
}

export const RULE_CHANGES: RuleChangeItem[] = [
  {
    id: "dec-2026-boc-rate-hike-275",
    month: "December",
    year: 2026,
    category: "rates",
    categoryLabelEn: "Bank of Canada Rate Hike • Homeowners & Buyers",
    categoryLabelFr: "Hausse BdC • Propriétaires & Acheteurs",
    titleEn: "Bank of Canada Hikes Policy Rate +25 bps to 2.75% (Dec 9, 2026): Prime Hits 4.95%",
    titleFr: "La Banque du Canada relève le taux directeur à 2,75 % (9 déc. 2026) : préférentiel à 4,95 %",
    summaryEn:
      "On December 9, 2026, the Bank of Canada delivered its second consecutive 25-basis-point increase, lifting the overnight target rate from 2.50% to 2.75% (Bank Rate 3.00%; deposit rate 2.70%), bringing cumulative autumn tightening to +50 bps after October 28's move. Governor Tiff Macklem cited inflation running above target alongside stronger revised GDP growth (2.4% across Q1–Q3 2026), placing the policy rate inside the middle of the BoC's 2.25%–3.25% neutral range. Major chartered banks raise their prime rate from 4.70% to 4.95%.",
    summaryFr:
      "Le 9 décembre 2026, la Banque du Canada a procédé à une deuxième hausse consécutive de 25 points de base, portant le taux directeur de 2,50 % à 2,75 % (taux d'escompte 3,00 % ; taux de dépôt 2,70 %), soit +50 pb depuis septembre. Le gouverneur Tiff Macklem a souligné une inflation persistante et une croissance du PIB révisée à la hausse (2,4 % aux T1–T3 2026), plaçant le taux au cœur de la fourchette neutre de 2,25 %–3,25 %. Les grandes banques portent leur taux préférentiel de 4,70 % à 4,95 %.",
    ahmedAnalysisEn:
      "My Take: This move splits households into two camps. Existing homeowners carrying adjustable variable mortgages or HELOCs pay more immediately at 4.95% prime (+$137/month per $500k variable since September; +$500/year per $100k HELOC), while static-payment variable holders see amortization stretch silently (+31 months on a 4.00%->4.50% move) unless they adjust payments. For prospective buyers, a higher variable rate lifts the OSFI B-20 variable stress test (+2.00% buffer), trimming variable qualification by ~4% since September and making 90–120 day fixed rate holds essential insurance before GoC bond yields reprice.",
    ahmedAnalysisFr:
      "Mon analyse : Cette hausse touche différemment deux groupes. Les propriétaires actuels à taux variable ajustable ou marge HELOC voient leur facture grimper immédiatement avec un préférentiel à 4,95 % (+137 $/mois par tranche de 500 000 $ depuis septembre ; +500 $/an par 100 000 $ de HELOC), tandis que les paiements variables fixes allongent discrètement l'amortissement (+31 mois). Pour les acheteurs potentiels, le test de résistance BSIF B-20 (+2,00 %) réduit la capacité d'emprunt variable d'environ 4 % depuis septembre : sécurisez une garantie de taux fixe de 90 à 120 jours pendant vos recherches.",
    actionItemsEn: [
      "Existing homeowners (variable/HELOC): confirm whether your payment adjusts automatically at 4.95% prime or stretches amortization; avoid draining emergency cash blindly.",
      "Upcoming 2027 fixed renewals: solicit written straight-switch quotes 120 days early (OSFI B-20 exempts uninsured straight switches from re-qualifying on the stress test).",
      "Prospective homebuyers: lock a 90–120 day fixed rate-hold now, keep closing reserves (1.5%–2%+) outside your FHSA/HBP down payment, and confirm debt-service ratios.",
    ],
    actionItemsFr: [
      "Propriétaires actuels (variable/HELOC) : vérifiez si votre mensualité s'ajuste automatiquement à 4,95 % ou si l'amortissement s'allonge ; protégez votre fonds d'urgence.",
      "Renouvellements 2027 : obtenez des offres écrites de transfert sans test de résistance (BSIF B-20) 120 jours avant l'échéance.",
      "Acheteurs potentiels : verrouillez une garantie de taux fixe de 90–120 jours et conservez une réserve liquide de clôture (1,5 %–2 %+) hors CELIAPP/RAP.",
    ],
    relatedLink: {
      toEn: "/insights/bank-of-canada-rate-decision-mortgage-renewal-playbook",
      toFr: "/fr/insights/bank-of-canada-rate-decision-mortgage-renewal-playbook",
      labelEn: "Read BoC 2.75% Guide for Buyers & Homeowners",
      labelFr: "Lire le guide BdC 2,75 % : Acheteurs & Propriétaires",
    },
    officialSource: {
      label: "Bank of Canada — Dec 9, 2026 Policy Rate Decision (2.75%)",
      url: "https://www.bankofcanada.ca/core-functions/monetary-policy/key-interest-rate/",
    },
  },
  {
    id: "dec-2026-new-laws-bill-c43-payroll-open-banking",
    month: "December",
    year: 2026,
    category: "tax",
    categoryLabelEn: "New Canadian Laws & Jan 1, 2027 Rules",
    categoryLabelFr: "Nouvelles lois canadiennes & Règles au 1er janv. 2027",
    titleEn: "New Laws (Late Dec 2026 – Jan 1, 2027): Bill C-43, CPP Cut to 5.75%, EI $70,800, Open Banking & CRTC Fee Ban",
    titleFr: "Nouvelles lois (fin déc. 2026 – 1er janv. 2027) : projet C-43, RPC à 5,75 %, AE 70 800 $, système bancaire ouvert & CRTC",
    summaryEn:
      "Several late-2026 federal and provincial updates shift cash flow heading into January 1, 2027: (1) Bill C-43 (Budget 2026 Implementation Act, No. 1, tabled Nov 26, 2026) advances Budget 2026 measures into Parliament, adding CRA mortgage income verification, expanded farm/fishing intergenerational rollovers, and an early-2027 one-time top-up of up to 50% on the Canada Groceries & Essentials Benefit; (2) Effective Jan 1, 2027, the base CPP rate drops from 5.95% to 5.75% ($4,209 max at $76,700 YMPE; CPP2 remains 4.00% up to $87,400) while EI maximum insurable earnings rise from $68,900 to $70,800 (1.64% outside Quebec; $1,161.12 max); (3) Consumer-Driven Banking (with FDX technical standards & OBSI complaints oversight) and CRA's March 2027 pre-filled online tax return rollout (~1M filers) advance; (4) CRTC bans extra cellphone setup, handling ($40 Bell/Rogers), and SIM/eSIM ($15 TELUS) fees by Dec 27, 2026; and (5) Ontario Regulation 343/26 postpones Ontario's 10-day new-freehold home cooling-off period from Jan 1, 2027 to Jan 1, 2028.",
    summaryFr:
      "Plusieurs lois et règles de fin 2026 modifient votre budget au 1er janvier 2027 : (1) le projet de loi C-43 (déposé le 26 nov. 2026) met en œuvre le Budget 2026, incluant la vérification hypothécaire via l'ARC, des transferts agricoles/pêche élargis et un supplément ponctuel jusqu'à 50 % à la Prestation pour l'épicerie début 2027 ; (2) au 1er janv. 2027, le taux de base du RPC baisse de 5,95 % à 5,75 % (max. 4 209 $ jusqu'à 76 700 $ MGA ; RPC2 à 4,00 % jusqu'à 87 400 $) tandis que le maximum assurable d'AE monte à 70 800 $ (1,64 % hors Québec ; max. 1 161,12 $) ; (3) le système bancaire ouvert (normes FDX & OSBI) et le lancement en mars 2027 des déclarations préremplies de l'ARC (~1 M de particuliers) progressent ; (4) le CRTC interdit dès le 27 déc. 2026 les frais de configuration/carte SIM chez Bell, Rogers et TELUS ; et (5) le règlement de l'Ontario 343/26 reporte au 1er janv. 2028 le délai de réflexion de 10 jours sur les maisons neuves en propriété franche.",
    ahmedAnalysisEn:
      "My Take: Three practical takeaways cut through the noise. First, the January 1 base CPP rate dip from 5.95% to 5.75% gives salaried earners a small cash-flow cushion—while incorporated owners still weigh that double-sided $8,418 CPP cost against building $35,390 in 2027 RRSP room. Second, do not assume Ontario's 10-day new-freehold cooling-off period takes effect this January—it moved to 2028. Third, watch Bill C-43 closely: proposed rules still require Royal Assent before filing.",
    ahmedAnalysisFr:
      "Mon analyse : Trois points pratiques ressortent : la baisse du taux de base du RPC à 5,75 % allège légèrement la paie au 1er janvier (bien que les propriétaires incorporés paient encore jusqu'à 8 418 $ des deux côtés pour bâtir leurs droits REER), le délai de réflexion de 10 jours en Ontario est reporté à 2028, et les mesures du projet de loi C-43 demeurent conditionnelles à la sanction royale.",
    actionItemsEn: [
      "Adjust 2027 household and CCPC payroll projections for the 5.75% CPP base rate ($76,700 YMPE) and $70,800 EI cap.",
      "Review wireless bills or new phone switches after December 27, 2026 to verify prohibited $15–$40 setup/eSIM charges are waived.",
      "Ontario freehold buyers: confirm contract review terms with a real estate lawyer before signing, since mandatory cooling-off is deferred to 2028.",
    ],
    actionItemsFr: [
      "Mettez à jour vos budgets et prévisions de paie SPCC 2027 avec le taux RPC de 5,75 % (MGA 76 700 $) et le plafond AE de 70 800 $.",
      "Vérifiez vos changements ou forfaits sans fil après le 27 décembre 2026 pour éviter tout frais de configuration ou d'eSIM proscrit.",
      "Acheteurs en Ontario d'une maison neuve en propriété franche : faites relire votre offre par un avocat, le délai de 10 jours étant reporté à 2028.",
    ],
    relatedLink: {
      toEn: "/insights/canada-new-laws-december-2026-january-2027-guide",
      toFr: "/fr/insights/canada-new-laws-december-2026-january-2027-guide",
      labelEn: "Read Complete Dec 2026 – Jan 2027 New Laws Briefing",
      labelFr: "Lire le résumé complet des nouvelles lois déc. 2026 – janv. 2027",
    },
    officialSource: {
      label: "Department of Finance & CRA — Budget 2026 / Bill C-43 & 2027 Payroll",
      url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html",
    },
  },
  {
    id: "dec-2026-holiday-benefits-immigration-levels",
    month: "December",
    year: 2026,
    category: "tax",
    categoryLabelEn: "Dec 2026 Payments & 2027–2029 Immigration Plan",
    categoryLabelFr: "Paiements déc. 2026 & Plan d'immigration 2027–2029",
    titleEn: "December 2026 Holiday CRA Payment Dates & IRCC 2027–2029 Immigration Plan (380,000 PRs/Yr)",
    titleFr: "Calendrier des prestations de décembre 2026 & Plan d'immigration 2027–2029 (380 000 RP/an)",
    summaryEn:
      "Adjusted for winter holidays, December 2026 federal benefit deposit dates are: Ontario Trillium Benefit (Dec 10), Canada Child Benefit (shifted early to Dec 11), Canada Disability Benefit (Dec 17), CPP & OAS/GIS (Dec 22), and Newfoundland & Labrador Disability Benefit (Dec 24). Separately, IRCC's 2027–2029 Immigration Levels Plan holds permanent resident admissions at 380,000/year (64%+ economic) while trimming temporary arrivals toward ~370,000 and prioritizing time-limited PR transition pathways for in-Canada workers.",
    summaryFr:
      "En raison des Fêtes, les versements fédéraux de décembre 2026 arrivent aux dates suivantes : Prestation Trillium de l'Ontario (10 déc.), Allocation canadienne pour enfants (avancée au 11 déc.), Prestation canadienne pour les personnes handicapées (17 déc.), RPC et SV/SRG (22 déc.) et prestation d'invalidité de Terre-Neuve-et-Labrador (24 déc.). Parallèlement, le Plan d'immigration 2027-2029 fixe 380 000 résidents permanents par an (64 %+ économiques), réduit les entrées temporaires (~370 000) et facilite la transition vers la RP pour les travailleurs déjà au Canada.",
    ahmedAnalysisEn:
      "My Take: In-Canada work-permit holders transitioning to PR under 2027 pathways frequently confuse their PR approval date with their CRA tax residency start date. TFSA room and Form T1135 foreign-asset exemptions follow tax residency—not PR status—so pin down your arrival tax date early to avoid costly 1%/month penalties.",
    ahmedAnalysisFr:
      "Mon analyse : Les travailleurs au Canada qui passent à la résidence permanente en 2027 confondent souvent la date d'approbation de RP avec le début de la résidence fiscale auprès de l'ARC. Vos droits CELI et l'exonération T1135 de première année suivent la résidence fiscale, pas la carte RP.",
    actionItemsEn: [
      "Note early December deposits (CCB Dec 11; CDB Dec 17; CPP/OAS Dec 22) when budgeting January rent, mortgage, and holiday cash flow.",
      "Workers transitioning from temporary status to PR: verify the exact calendar year CRA tax residency started before tallying TFSA room.",
      "File your T1 return every spring even with modest income so CCB, CDB, and Groceries & Essentials Benefit deposits stay uninterrupted.",
    ],
    actionItemsFr: [
      "Tenez compte des versements devancés (ACE 11 déc., PCPH 17 déc., RPC/SV 22 déc.) dans votre budget des Fêtes et de janvier.",
      "Travailleurs passant d'un permis temporaire à la RP : confirmez la date exacte de début de résidence fiscale avant de calculer vos droits CELI.",
      "Produisez votre déclaration T1 chaque printemps même avec un revenu modeste pour maintenir sans interruption vos allocations.",
    ],
    relatedLink: {
      toEn: "/insights/2027-2029-immigration-plan-pr-transition-money-checklist",
      toFr: "/fr/insights/2027-2029-immigration-plan-pr-transition-money-checklist",
      labelEn: "Read 2027–2029 Immigration & Newcomer Money Checklist",
      labelFr: "Lire la liste financière pour le Plan d'immigration 2027–2029",
    },
    officialSource: {
      label: "IRCC & CRA — 2027–2029 Levels Plan & Benefit Dates",
      url: "https://www.canada.ca/en/services/benefits/calendar.html",
    },
  },
  {
    id: "dec-2026-year-end-deadlines-t1-settlement",
    month: "December",
    year: 2026,
    category: "tax",
    categoryLabelEn: "December Year-End Statutory Deadlines",
    categoryLabelFr: "Échéances légales de fin d'année (Décembre)",
    titleEn: "December 2026 Checklist: Dec 30 T+1 Tax-Loss Cutoff, FHSA, TFSA, Age-71 RRSP & RESP Dec 31 Deadlines",
    titleFr: "Échéances de décembre 2026 : pertes fiscales T+1 (30 déc.), CELIAPP, CELI, REER 71 ans & REEE (31 déc.)",
    summaryEn:
      "Several strict Canadian tax and registered-account cutoffs cannot be backdated past December 31, 2026 (with T+1 settlement requiring equity tax-loss trades to execute by Wednesday, December 30, 2026). Key December 31 statutory deadlines include: opening or funding an FHSA (strict calendar-year cutoff; no 60-day extension), completing TFSA withdrawals so withdrawn room restores on January 1, 2027 alongside the confirmed $7,500 limit, funding RESPs for 2026 CESG (including the $2,000 rule for children turning 15 in 2026 with no prior RESP history), converting age-71 RRSPs to a RRIF or annuity (Budget 2026's RRSP-for-life study remains a consultation through January 8, 2027 and is not enacted law), finalizing charitable donations (remembering 80% AMT credit allowance), and utilizing the temporary RDSP Qualifying Family Member window expiring December 31.",
    summaryFr:
      "Plusieurs échéances fiscales et de régimes enregistrés canadiens expirent strictement le 31 décembre 2026 sans rétroactivité possible (avec un règlement T+1 exigeant l'exécution des ventes à perte fiscale au plus tard le mercredi 30 décembre 2026). Dates impératives au 31 décembre : ouvrir ou cotiser à un CELIAPP (année civile stricte, aucun délai de 60 jours), effectuer vos retraits CELI afin de régénérer les droits le 1er janvier 2027 en plus du nouveau plafond de 7 500 $, cotiser au REEE pour la SCEE 2026 (incluant la règle des 2 000 $ pour un enfant atteignant 15 ans en 2026 sans historique REEE), convertir votre REER en FERR ou rente si vous avez eu 71 ans en 2026 (l'étude REER à vie du Budget 2026 reste en consultation jusqu'au 8 janvier 2027), verser vos dons de bienfaisance (crédit IMR admis à 80 %) et recourir à la règle temporaire du membre de la famille admissible pour le REEI avant le 31 décembre.",
    ahmedAnalysisEn:
      "My Take: Two December mistakes cost Canadians thousands every year. First, assuming Budget 2026's \"RRSP-for-life\" consultation eliminates the age-71 RRSP-to-RRIF conversion on December 31—current law still requires conversion by year-end if you turned 71 in 2026, with severe tax consequences if missed. Second, harvesting December capital losses in a taxable account and rebuying the same ETF or stock inside a TFSA, RRSP, FHSA, or spouse's account within 30 calendar days permanently erases the capital loss under CRA's superficial loss rules.",
    ahmedAnalysisFr:
      "Mon analyse : Deux erreurs de décembre reviennent chaque année : croire que la consultation du Budget 2026 sur le REER à vie repousse l'échéance de conversion à 71 ans (la loi actuelle exige toujours la conversion en FERR ou rente au plus tard le 31 décembre), et racheter un titre vendu à perte dans les 30 jours via un CELI, REER, CELIAPP ou le compte du conjoint, ce qui détruit définitivement la perte fiscale selon la règle des pertes apparentes.",
    actionItemsEn: [
      "Execute 2026 non-registered tax-loss selling on or before Wednesday, December 30, 2026 for T+1 settlement by December 31, and wait at least 31 clear calendar days across personal, spousal, and registered accounts before repurchasing.",
      "Open a no-fee FHSA with at least a starter deposit and finish 2026 FHSA, TFSA withdrawal, and RESP contributions before December 31 (including at least $2,000 if a child turned 15 in 2026 with no prior RESP deposits).",
      "If turning 71 in 2026 (born 1955), convert your RRSP to a RRIF or annuity and make final personal RRSP contributions by December 31; factor December 9's BoC rate hike to 2.75% (4.95% prime) into cash-flow plans.",
    ],
    actionItemsFr: [
      "Exécutez vos ventes à perte fiscale hors régime au plus tard le mercredi 30 décembre 2026 pour un règlement T+1 le 31 décembre, et attendez 31 jours civils avant tout rachat dans vos comptes (ou ceux de votre conjoint).",
      "Ouvrez un CELIAPP avant le 31 décembre même avec un dépôt symbolique et finalisez vos retraits CELI ou cotisations REEE 2026 (dont le minimum de 2 000 $ si votre enfant a eu 15 ans en 2026 sans REEE antérieur).",
      "Si vous êtes né en 1955 (71 ans en 2026), convertissez votre REER en FERR ou rente et complétez votre dernière cotisation REER personnelle avant le 31 décembre ; intégrez aussi la hausse BdC du 9 déc. à 2,75 % (préf. 4,95 %).",
    ],
    relatedLink: {
      toEn: "/costly-blindspots",
      toFr: "/fr/costly-blindspots",
      labelEn: `Review ${BLINDSPOTS_DATA.length} Costly Canadian Blindspots`,
      labelFr: `Consulter les ${BLINDSPOTS_DATA.length} pièges financiers`,
    },
    officialSource: {
      label: "Canada Revenue Agency - Important Dates for Individuals",
      url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/important-dates-individuals.html",
    },
  },
  {
    id: "nov-2026-budget-2026-t1135-may15-rrsp",
    month: "November",
    year: 2026,
    category: "tax",
    categoryLabelEn: "Federal Budget 2026 & Tax Filing",
    categoryLabelFr: "Budget fédéral 2026 & Déclarations",
    titleEn: "Budget 2026 Proposals: Form T1135 Threshold Raised to $200k, Unified May 15 Filing & RRSP-for-Life Study",
    titleFr: "Budget fédéral 2026 : seuil T1135 porté à 200 000 $, date unique au 15 mai et étude REER à vie",
    summaryEn:
      "Tabled on November 5, 2026, Federal Budget 2026 (\"Masters of Our Destiny\") left general personal and corporate income tax rates unchanged while proposing major administrative shifts: doubling the Form T1135 foreign property reporting threshold from $100,000 to $200,000 CAD cost (with simplified reporting up to $500,000 for tax years ending after 2026), moving to a unified May 15 T1 filing and payment deadline starting with the 2027 tax year, raising tax instalment thresholds ($7,500 outside Quebec; $4,500 in Quebec) starting in 2028, and launching consultations (open through January 8, 2027) on an \"RRSP-for-life\" that removes mandatory age-71 RRIF conversion while keeping mandatory minimum withdrawals after 71.",
    summaryFr:
      "Déposé le 5 novembre 2026, le Budget fédéral 2026 (« Maîtres chez nous ») maintient les taux généraux d'impôt tout en proposant des changements administratifs majeurs : doublement du seuil T1135 (biens étrangers) de 100 000 $ à 200 000 $ CA (déclaration simplifiée jusqu'à 500 000 $ après 2026), date unique au 15 mai pour les T1 et paiements à compter de l'année 2027, relèvement des seuils d'acomptes provisionnels (7 500 $ hors Québec ; 4 500 $ au Québec) dès 2028 et consultations jusqu'au 8 janvier 2027 sur un « REER à vie » supprimant la conversion obligatoire à 71 ans tout en maintenant les retraits minimums annuels.",
    ahmedAnalysisEn:
      "My Take: For professionals holding US ETFs in non-registered brokerage accounts or international assets after immigrating to Canada, raising the Form T1135 cost threshold from $100,000 to $200,000 (for tax years ending after 2026 once enacted) removes a frequent $2,500 late-filing penalty trap. Equally important for planning: Budget measures are proposals until Royal Assent, so continue following existing $100,000 T1135 rules for 2025–2026 returns, and remember the proposed RRSP-for-life still preserves mandatory minimum withdrawals past age 71.",
    ahmedAnalysisFr:
      "Mon analyse : Pour les familles et nouveaux arrivants détenant des FNB américains hors régime enregistré ou des actifs étrangers, le relèvement proposé du seuil T1135 à 200 000 $ (après 2026 une fois sanctionné) éliminera un piège fréquent de pénalités (jusqu'à 2 500 $/an). Ces annonces restent toutefois des propositions jusqu'à la sanction royale : respectez le seuil de 100 000 $ pour 2025-2026, et retenez que les retraits minimums après 71 ans demeureraient obligatoires sous le REER à vie.",
    actionItemsEn: [
      "Keep tracking non-registered foreign asset cost basis against the existing $100,000 CAD threshold for 2025–2026 returns until the $200,000 proposal (tax years ending after 2026) is enacted.",
      "Note the proposed unified May 15 T1 deadline applies starting with the 2027 taxation year (spring 2028); 2026 returns remain due April 30, 2027 (June 15 to file for self-employed, taxes still due April 30).",
      "Review how 2028 instalment thresholds ($7,500 outside Quebec; $4,500 in Quebec) and RRSP-for-life minimum-withdrawal rules affect retirement cash flow.",
    ],
    actionItemsFr: [
      "Continuez de surveiller vos biens étrangers hors REER/CELI par rapport au seuil actuel de 100 000 $ pour 2025-2026 tant que la loi n'est pas sanctionnée.",
      "Retenez que la date unique du 15 mai ne viserait qu'à partir de l'année fiscale 2027 (printemps 2028) ; pour 2026, l'échéance du 30 avril s'applique.",
      "Tenez compte des seuils d'acomptes 2028 (7 500 $ hors Québec ; 4 500 $ au Québec) et des retraits minimums maintenus après 71 ans dans vos projections.",
    ],
    relatedLink: {
      toEn: "/education/new-to-canada-money-basics",
      toFr: "/fr/education/new-to-canada-money-basics",
      labelEn: "Read Newcomer & Cross-Border Basics Guide",
      labelFr: "Consulter le guide pour nouveaux arrivants",
    },
    officialSource: {
      label: "Department of Finance Canada - Budget 2026",
      url: "https://budget.canada.ca/2026",
    },
  },
  {
    id: "nov-2026-cra-2027-registered-limits",
    month: "November",
    year: 2026,
    category: "tax",
    categoryLabelEn: "Registered Shelters, CPP & EI Indexation",
    categoryLabelFr: "Régimes enregistrés, RPC & Plafonds AE",
    titleEn: "CRA Confirms 2027 Limits: $7,500 TFSA, $35,390 RRSP, 5.75% CPP ($76,700 YMPE) & $70,800 EI",
    titleFr: "Plafonds 2027 confirmés par l'ARC : CELI 7 500 $, REER 35 390 $, RPC 5,75 % (76 700 $) & AE 70 800 $",
    summaryEn:
      "Driven by CRA's 2.6% inflation indexation factor for 2027, the TFSA annual limit rises to $7,500 on January 1, 2027 (up from $7,000 for 2024–2026; cumulative lifetime room $116,500 since 2009), and the 2027 RRSP dollar cap climbs to $35,390 (from $33,810 in 2026, requiring $196,611 of 2026 earned income). On payroll deductions, the base employee and employer CPP rate drops from 5.95% to 5.75% up to $76,700 YMPE ($4,209 max each), CPP2 continues at 4.00% up to $87,400 YAMPE, and EI maximum insurable earnings rise from $68,900 to $70,800 (1.64% outside Quebec).",
    summaryFr:
      "Porté par le facteur d'indexation de 2,6 % de l'ARC pour 2027, le plafond annuel du CELI passe à 7 500 $ le 1er janvier 2027 (droits cumulatifs depuis 2009 : 116 500 $), et le plafond REER 2027 grimpe à 35 390 $ (exigeant 196 611 $ de revenu gagné en 2026). Côté retenues salariales, le taux de base du RPC diminue de 5,95 % à 5,75 % jusqu'à 76 700 $ MGA (max. 4 209 $ chacun), le RPC2 reste à 4,00 % jusqu'à 87 400 $ MGAP et le maximum assurable d'AE passe à 70 800 $ (1,64 % hors Québec).",
    ahmedAnalysisEn:
      "My Take: Having 2027's $7,500 TFSA boost confirmed gives households an extra $500 per adult of tax-free shelter on January 1 alongside 2027's higher $35,390 RRSP cap and lower 5.75% base CPP rate. Remember before year-end: completing a planned TFSA withdrawal by December 31 restores that room on January 1 alongside your new $7,500 allocation.",
    ahmedAnalysisFr:
      "Mon analyse : Le passage du CELI à 7 500 $, le plafond REER porté à 35 390 $ et la baisse du taux de base du RPC à 5,75 % améliorent la marge d'épargne dès le 1er janvier. Rappel de fin d'année : tout retrait CELI effectué avant le 31 décembre régénère vos droits le 1er janvier en s'additionnant à la nouvelle tranche de 7 500 $.",
    actionItemsEn: [
      "Verify your exact 2026 RRSP deduction limit ($33,810 max) on your Notice of Assessment before early 2027; budget for $35,390 next tax year.",
      "Schedule any planned near-term TFSA withdrawals before December 31 so withdrawn room re-opens on January 1 along with the new $7,500 2027 room.",
      "Factor 2027's lower 5.75% CPP rate ($76,700 YMPE), $87,400 YAMPE, and $70,800 EI cap into household paycheques and CCPC salary vs. dividend plans.",
    ],
    actionItemsFr: [
      "Vérifiez votre plafond REER exact de 2026 (max. 33 810 $) sur votre avis de cotisation ; prévoyez 35 390 $ pour l'an prochain.",
      "Planifiez tout retrait CELI prévu à court terme avant le 31 décembre pour libérer vos droits au 1er janvier avec la nouvelle tranche de 7 500 $.",
      "Intégrez le taux RPC de 5,75 % (MGA 76 700 $), le MGAP de 87 400 $ et le plafond AE de 70 800 $ dans la paie des ménages et des SPCC.",
    ],
    relatedLink: {
      toEn: "/insights/2027-ccpc-salary-vs-dividends-lower-cpp-rate",
      toFr: "/fr/insights/2027-ccpc-salary-vs-dividends-lower-cpp-rate",
      labelEn: "See 2027 Salary vs. Dividends & 5.75% CPP Impact",
      labelFr: "Voir l'impact 2027 salaire vs dividendes (RPC à 5,75 %)",
    },
    officialSource: {
      label: "Canada Revenue Agency - MP, DB, RRSP, DPSP, ALDA, TFSA & YMPE/YAMPE Limits",
      url: "https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html",
    },
  },
  {
    id: "nov-2026-benefits-homebuyers-rdsp-updates",
    month: "November",
    year: 2026,
    category: "tax",
    categoryLabelEn: "2026 Home Buyers, Benefits & RDSP",
    categoryLabelFr: "Achat, Prestations & REEI 2026",
    titleEn: "2026–2027 Benefits: $50k New-Home GST Rebate, +25% Groceries Base (+50% Top-Up Proposed) & RDSP",
    titleFr: "Prestations 2026–2027 : rabais TPS 50 000 $, +25 % Épicerie (supplément 50 % proposé) & REEI",
    summaryEn:
      "Key federal household provisions active in 2026 include the First-Time Home Buyers' GST Rebate (enacted March 2026, refunding up to $50,000 of federal GST on eligible newly built homes up to $1 million, phasing out to $1.5 million), the Canada Groceries and Essentials Benefit (+25% permanent base increase from July 2026 through 2031 replacing the former GST/HST credit, alongside a proposed early-2027 one-time top-up of up to 50%), and the one-time $150 Disability Tax Credit certification supplement alongside the temporary RDSP Qualifying Family Member window expiring December 31, 2026 unless renewed.",
    summaryFr:
      "Parmi les mesures fédérales phares de 2026 : le remboursement de la TPS pour les acheteurs d'une première habitation (adopté en mars 2026, jusqu'à 50 000 $ sur les logements neufs jusqu'à 1 M$, avec retrait progressif jusqu'à 1,5 M$), la Prestation canadienne pour l'épicerie et les besoins essentiels (hausse permanente de base de +25 % depuis juillet 2026 jusqu'en 2031 remplaçant l'ancien crédit TPS/TVH, accompagnée d'un supplément ponctuel proposé jusqu'à 50 % début 2027) et le supplément de 150 $ pour certificat CIPH ainsi que la règle temporaire du membre de la famille admissible pour le REEI prenant fin le 31 décembre 2026.",
    ahmedAnalysisEn:
      "My Take: Families routinely overlook both the age-19 RDSP income reset ($3,500/yr Grant + $1,000/yr Bond unlocked when a DTC-approved teen files T1 returns at ages 17 and 18) and the First-Time Home Buyers' GST Rebate rules when choosing between a resale home and a new construction closing. Meanwhile, the OAS recovery tax (clawback) threshold sits at $95,323 for 2026 net world income.",
    ahmedAnalysisFr:
      "Mon analyse : De nombreuses familles négligent encore la réinitialisation du seuil REEI à 19 ans (débloquant 3 500 $/an de subvention et 1 000 $/an de bon en produisant des déclarations T1 à 17 et 18 ans) ainsi que le remboursement de TPS pouvant atteindre 50 000 $ sur une construction neuve. Par ailleurs, le seuil de récupération de la Sécurité de la vieillesse atteint 95 323 $ pour le revenu net de 2026.",
    actionItemsEn: [
      "First-time buyers considering a new build: confirm eligibility for the March 2026 GST Rebate ($1M full / $1.5M phase-out) alongside FHSA ($40k) + HBP ($60k) stacking.",
      "Families with an adult disabled relative needing capacity support: check RDSP Qualifying Family Member (QFM) opening before the December 31, 2026 window and file age-17/18 T1 returns.",
      "Low- and modest-income households: file your T1 tax return on time every spring so Canada Groceries & Essentials Benefit and Canada Workers Benefit payments flow automatically.",
    ],
    actionItemsFr: [
      "Premiers acheteurs d'une construction neuve : vérifiez l'admissibilité au remboursement de TPS de mars 2026 en plus du cumul CELIAPP (40 000 $) + RAP (60 000 $).",
      "Familles soutenant un adulte admissible au CIPH : vérifiez l'ouverture d'un REEI par un membre de la famille admissible avant le 31 décembre 2026 et produisez les déclarations à 17 et 18 ans.",
      "Ménages à revenu modeste : produisez votre T1 à temps chaque printemps pour recevoir automatiquement la Prestation pour l'épicerie et l'ACT.",
    ],
    relatedLink: {
      toEn: "/education/rdsp-canada-disability-savings-grants-bonds-guide",
      toFr: "/fr/education/rdsp-canada-disability-savings-grants-bonds-guide",
      labelEn: "Read Complete RDSP Grants & Rules Guide",
      labelFr: "Lire le guide complet sur le REEI et ses subventions",
    },
    officialSource: {
      label: "Canada Revenue Agency - New Housing GST Rebate & Disability Benefits",
      url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/segments/tax-credits-deductions-persons-disabilities/disability-tax-credit.html",
    },
  },
  {
    id: "nov-2026-budget-corporate-growth-incentive",
    month: "November",
    year: 2026,
    category: "corporate",
    categoryLabelEn: "Corporate & Personal Tax",
    categoryLabelFr: "Fiscalité corporative & Patrimoine",
    titleEn: "Budget 2026 Corporate Rules: $15M Canada Growth Incentive, Pro-Corp Exclusions & SBD Planning",
    titleFr: "Budget 2026 pour les sociétés : Incitatif de croissance de 15 M$, exclusions et gestion DPE",
    summaryEn:
      "Alongside retaining Canada's 50% capital gains inclusion rate and the $1.25 million base Lifetime Capital Gains Exemption (indexed to $1,275,000 for 2026), Budget 2026 proposes the Productivity Mega Deduction (lowering the marginal effective tax rate on qualifying new business investments from 13% to 6.4%), an expanded small-business rollover, and the $15 million Canada Growth Incentive on qualifying shares issued November 5, 2026 through 2036 (under $100M asset limits and a 36-month hold). Crucially, professional corporations (medicine, law, accounting, engineering, architecture, and consulting) and skill-based service practices are expressly excluded from the $15M CGI.",
    summaryFr:
      "Tout en maintenant l'inclusion des gains en capital à 50 % et l'ECGC indexée à 1 275 000 $ en 2026, le Budget 2026 propose la Méga-déduction pour la productivité (taux effectif ramené de 13 % à 6,4 %) et l'Incitatif de croissance du Canada (exonérant jusqu'à 15 M$ de gains sur actions admissibles émises du 5 novembre 2026 jusqu'en 2036, sous réserve d'un actif sous 100 M$ et d'une détention de 36 mois). Point crucial : les sociétés professionnelles (médecins, avocats, comptables, ingénieurs, consultants) en sont expressément exclues.",
    ahmedAnalysisEn:
      "My Take: Incorporated physicians, lawyers, and consultants must read the fine print carefully: professional corporations cannot rely on the $15M Canada Growth Incentive on an exit, making existing LCGE qualification ($1,275,000 in 2026) and passive-income management even more vital. Across all CCPCs, passive portfolios above $50,000 in Adjusted Aggregate Investment Income (AAII) still face the 5-for-1 Small Business Deduction grind under ITA s. 125(5.1), and realized gains still interact with personal AMT.",
    ahmedAnalysisFr:
      "Mon analyse : Les médecins, avocats et consultants incorporés doivent lire les exclusions de près : les sociétés professionnelles n'ont pas accès à l'exonération de 15 M$ de l'Incitatif de croissance, ce qui rend la gestion de l'ECGC (1 275 000 $ en 2026) et des revenus passifs encore plus déterminante. Tout portefeuille passif dépassant 50 000 $ de RPAA continue de réduire la DPE à raison de 5 $ pour 1 $ sous le par. 125(5.1).",
    actionItemsEn: [
      "Audit T2 Schedule 7 Adjusted Aggregate Investment Income (AAII) to monitor proximity to the $50,000 SBD passive-income grind threshold.",
      "Do not assume a medical, legal, accounting, or consulting corporation qualifies for the proposed $15M Canada Growth Incentive—verify statutory exclusions with your CPA.",
      "Coordinate corporate Capital Dividend Account (CDA) payouts alongside personal AMT thresholds before executing asset or share sales.",
    ],
    actionItemsFr: [
      "Vérifiez l'annexe 7 de votre T2 pour mesurer la proximité du seuil de 50 000 $ de revenu passif réduisant la DPE.",
      "Ne présumez jamais qu'une société médicale, juridique ou de services-conseils est admissible à l'Incitatif de croissance de 15 M$ ; validez avec votre CPA.",
      "Coordonnez les versements du Compte de dividendes en capital (CDC) avec l'IMR personnel avant toute transaction importante.",
    ],
    relatedLink: {
      toEn: "/insights/canadian-ccpc-passive-income-grind-sbd-tax-trap",
      toFr: "/fr/insights/canadian-ccpc-passive-income-grind-sbd-tax-trap",
      labelEn: "Read CCPC $50k Passive Income Grind Guide",
      labelFr: "Lire le guide sur le seuil passif de 50 000 $ des SPCC",
    },
    officialSource: {
      label: "Department of Finance Canada - Budget 2026",
      url: "https://budget.canada.ca/2026",
    },
  },
  {
    id: "oct-2026-boc-rate-hike-250",
    month: "October",
    year: 2026,
    category: "rates",
    categoryLabelEn: "Monetary Policy & Interest Rates",
    categoryLabelFr: "Politique monétaire & Taux d'intérêt",
    titleEn: "Bank of Canada Raises Policy Rate to 2.50% (Oct 28, 2026): Prime Lending Moves to 4.70%",
    titleFr: "La Banque du Canada relève le taux directeur à 2,50 % (28 oct. 2026) : taux préférentiel à 4,70 %",
    summaryEn:
      "After holding its target for the overnight rate steady at 2.25% from January through September 2026, the Bank of Canada began autumn tightening by raising the policy rate 25 basis points to 2.50% on October 28, 2026 (Bank Rate 2.75%; deposit rate 2.45%). Major Canadian chartered banks raised prime from 4.45% to 4.70%—followed six weeks later by another +25 bps hike to 2.75% (4.95% prime) on December 9.",
    summaryFr:
      "Après avoir maintenu son taux directeur à 2,25 % de janvier à septembre 2026, la Banque du Canada a amorcé son resserrement automnal avec une hausse de 25 points de base à 2,50 % le 28 octobre 2026 (préférentiel de 4,45 % à 4,70 %), suivie d'une deuxième hausse de 25 pb à 2,75 % (préférentiel 4,95 %) le 9 décembre.",
    ahmedAnalysisEn:
      "My Take: October's 25 bps move was the first signal that rates move in cycles rather than straight lines—subsequently reinforced by December 9's hike to 2.75% (4.95% prime). Borrowers on variable mortgages, HELOCs, or floating corporate credit lines have now absorbed +50 bps in Q4 2026, while 3- to 5-year fixed pricing remains anchored to Government of Canada bond yields.",
    ahmedAnalysisFr:
      "Mon analyse : La hausse d'octobre annonçait un retournement confirmé le 9 décembre à 2,75 % (préférentiel 4,95 %). Les emprunteurs variables, marges HELOC et marges d'affaires ont absorbé +50 pb au T4 2026, tandis que les taux fixes 3 et 5 ans suivent les rendements obligataires fédéraux.",
    actionItemsEn: [
      "Check whether your variable mortgage has static monthly payments or adjustable payments so you aren't surprised by amortization lengthening.",
      "Compare your current variable rate against competitive 3-year and 5-year fixed renewal quotes at least 120 days ahead of maturity.",
      "Stress-test your emergency reserve (3–6 months of core expenses) and floating-rate debt servicing costs at 4.95% prime.",
    ],
    actionItemsFr: [
      "Vérifiez si votre hypothèque variable a des paiements fixes ou ajustables pour éviter un allongement discret de l'amortissement.",
      "Comparez votre taux variable actuel aux offres fixes 3 ans et 5 ans au moins 120 jours avant le renouvellement.",
      "Assurez-vous que votre fonds d'urgence couvre 3 à 6 mois de dépenses essentielles avec un taux préférentiel à 4,95 %.",
    ],
    relatedLink: {
      toEn: "/insights/canadian-mortgage-renewal-shock-liquidity-trap",
      toFr: "/fr/insights/canadian-mortgage-renewal-shock-liquidity-trap",
      labelEn: "Read Mortgage Renewal & Liquidity Guide",
      labelFr: "Lire l'analyse sur le renouvellement hypothécaire",
    },
    officialSource: {
      label: "Bank of Canada - Policy Interest Rate",
      url: "https://www.bankofcanada.ca/core-functions/monetary-policy/key-interest-rate/",
    },
  },
  {
    id: "oct-2026-cra-prescribed-rate-3pct",
    month: "October",
    year: 2026,
    category: "tax",
    categoryLabelEn: "Tax Rules & Income Splitting",
    categoryLabelFr: "Fiscalité & Fractionnement du revenu",
    titleEn: "CRA Q4 2026 Prescribed Rate at 3% for Spousal Loans (7% Arrears Interest on Overdue Taxes)",
    titleFr: "Taux prescrit T4 2026 de l'ARC à 3 % pour prêts entre conjoints (7 % sur soldes dus)",
    summaryEn:
      "For Q4 2026 (October 1 to December 31, 2026), the CRA prescribed annual interest rate for taxable benefits on employee, shareholder, and spousal/family low-interest loans remains at 3% (unchanged from Q3 2026). Meanwhile, the prescribed rate charged by the CRA on overdue taxes, CPP contributions, and EI premiums is 7%, and the interest paid on non-corporate taxpayer overpayments is 5% (corporate overpayments: 3%).",
    summaryFr:
      "Pour le T4 2026 (du 1er octobre au 31 décembre 2026), le taux d'intérêt prescrit par l'ARC pour les prêts à faible intérêt (employés, actionnaires et conjoints) demeure fixé à 3 %. En parallèle, l'intérêt facturé par l'ARC sur les impôts, cotisations RPC et primes d'AE en souffrance s'établit à 7 %, tandis que les remboursements aux particuliers portent intérêt à 5 % (3 % pour les sociétés).",
    ahmedAnalysisEn:
      "My Take: A 3% prescribed rate offers a much wider planning spread for higher-bracket earners considering a formal spousal loan than the 5%–6% rates seen during peak tightening. Remember two strict CRA rules: interest must actually be paid every year on or before January 30 (one day late voids attribution protection permanently), and leaving unpaid CRA tax balances outstanding at 7% non-deductible arrears interest is rarely worth keeping cash sitting in a lower-yielding account.",
    ahmedAnalysisFr:
      "Mon analyse : Un taux prescrit de 3 % élargit la marge de fractionnement du revenu pour les couples ayant un écart fiscal important et des placements non enregistrés significatifs. Deux règles demeurent strictes : les intérêts doivent être payés au plus tard le 30 janvier de chaque année (sinon les règles d'attribution s'appliquent définitivement), et aucun rendement garanti ne justifie de payer 7 % d'intérêt non déductible à l'ARC.",
    actionItemsEn: [
      "If setting up a new 3% spousal loan before December 31, work with tax and legal professionals to document a formal demand promissory note and traceable fund transfers.",
      "Calendar the non-negotiable January 30 annual interest payment deadline with proof of payment.",
      "Prioritize clearing overdue CRA balances charging 7% non-deductible interest before optimizing lower-priority savings goals.",
    ],
    actionItemsFr: [
      "Si vous mettez en place un prêt prescrit à 3 %, faites rédiger un billet à ordre formel et documentez le virement avec vos conseillers juridiques et fiscaux.",
      "Notez la date impérative du 30 janvier chaque année pour le paiement des intérêts avec preuve bancaire.",
      "Réglez en priorité tout solde dû à l'ARC facturé à 7 % d'intérêt non déductible.",
    ],
    relatedLink: {
      toEn: "/education/prescribed-rate-spousal-loans-tax-arbitrage-guide",
      toFr: "/fr/education/prescribed-rate-spousal-loans-tax-arbitrage-guide",
      labelEn: "Read Prescribed Rate Spousal Loan Guide",
      labelFr: "Lire le guide sur les prêts au taux prescrit",
    },
    officialSource: {
      label: "Canada Revenue Agency - Prescribed Interest Rates (Q4 2026)",
      url: "https://www.canada.ca/en/revenue-agency/services/tax/prescribed-interest-rates.html",
    },
  },
  {
    id: "active-2026-osfi-b20-lti-straight-switch",
    month: "Active",
    year: 2026,
    category: "mortgage",
    categoryLabelEn: "Mortgage Underwriting & Renewals",
    categoryLabelFr: "Souscription & Renouvellements hypothécaires",
    titleEn: "OSFI Mortgage Rules in Effect: 4.5x Loan-to-Income (LTI) Cap & Uninsured Straight-Switch Exemption",
    titleFr: "Règles du BSIF en vigueur : plafond ratio prêt-revenu (4,5x) et transfert sans test de résistance",
    summaryEn:
      "Under OSFI's Guideline B-20 framework, federally regulated lenders operate under portfolio-level 4.5x Loan-to-Income (LTI) constraints on new uninsured mortgages while applying the Minimum Qualifying Rate (MQR) stress test on new purchases and refinances. For existing homeowners at renewal, however, straight switches of uninsured residential mortgages (no increase to principal balance or remaining amortization) remain exempt from re-applying the MQR stress test. OSFI also clarified that Capital Adequacy Requirements (CAR) updates for rental properties apply strictly to institutional capital reserves, not Guideline B-20 borrower underwriting.",
    summaryFr:
      "En vertu de la ligne directrice B-20 du BSIF, les prêteurs fédéraux appliquent des limites de portefeuille basées sur un ratio prêt-revenu de 4,5x pour les nouveaux prêts non assurés, en plus du test de résistance (taux de qualification minimal). Toutefois, au renouvellement, les transferts simples (sans hausse du capital ni allongement d'amortissement) d'hypothèques non assurées entre prêteurs fédéraux demeurent exemptés du test de résistance. Le BSIF a également précisé que les mises à jour CAR sur les immeubles locatifs visent les réserves des banques et non l'admissibilité des emprunteurs sous B-20.",
    ahmedAnalysisEn:
      "My Take: Homebuyers stretching for a first purchase feel the 4.5x LTI lender cap most sharply in high-price metros, making down-payment sizing critical. Meanwhile, renewing homeowners who aren't increasing their mortgage balance have a strong bargaining position: lenders know you can complete a straight switch without re-qualifying under the stress test, so solicit written renewal offers 120 days early rather than accepting an uncompetitive auto-renewal letter.",
    ahmedAnalysisFr:
      "Mon analyse : Les acheteurs dans les marchés onéreux ressentent davantage le plafond de 4,5x le revenu chez les prêteurs fédéraux, d'où l'importance de la mise de fonds. En revanche, les propriétaires en renouvellement conservent un fort levier : demandez des soumissions écrites 120 jours avant l'échéance plutôt que d'accepter passivement l'offre initiale de votre banque.",
    actionItemsEn: [
      "Verify whether your existing mortgage is a Standard Charge or Collateral Charge well ahead of your renewal window.",
      "Shop competing renewal rates 90 to 120 days prior to maturity without altering principal or amortization if you want straight-switch protection.",
      "New buyers: benchmark total mortgage principal against 4.5x gross household income early in your house hunt.",
    ],
    actionItemsFr: [
      "Vérifiez si votre titre hypothécaire est enregistré à charge standard ou à charge subsidiaire avant d'amorcer vos démarches.",
      "Comparez les offres 90 à 120 jours avant l'échéance sans modifier le solde ni la durée pour préserver l'exemption au transfert.",
      "Nouveaux acheteurs : mesurez votre besoin d'emprunt par rapport au repère de 4,5 fois le revenu brut du ménage.",
    ],
    relatedLink: {
      toEn: "/education/switching-uninsured-mortgages-without-osfi-stress-test",
      toFr: "/fr/education/switching-uninsured-mortgages-without-osfi-stress-test",
      labelEn: "Read Uninsured Straight-Switch Mortgage Guide",
      labelFr: "Lire le guide sur les transferts sans test de résistance",
    },
    officialSource: {
      label: "OSFI - Guideline B-20 Straight-Switch Policy",
      url: "https://www.osfi-bsif.gc.ca/en/news/osfi-removes-underwriting-barriers-straight-switches-uninsured-mortgages",
    },
  },
  {
    id: "active-2026-14pct-rate-amt-fhsa-hbp",
    month: "Active",
    year: 2026,
    category: "corporate",
    categoryLabelEn: "2026 Marginal Rates, AMT & Home Buyers",
    categoryLabelFr: "Taux 2026, IMR & Premiers acheteurs",
    titleEn: "2026–2027 Federal Tax Rules: 14% Lowest Bracket, $181,440/$186,157 AMT Exemption & $60k HBP",
    titleFr: "Règles fédérales 2026-2027 : palier de base à 14 %, exemption IMR (181 440 $/186 157 $) et RAP 60 000 $",
    summaryEn:
      "For 2026, Canada's lowest federal marginal rate is 14.0% on taxable income up to $58,523 ($16,452 Basic Personal Amount), indexing 2.6% for 2027 to $60,044 ($16,879 max BPA). Large capital realizations fall under the post-2024 Alternative Minimum Tax (Bills C-59 & C-69: 20.5% flat rate, $181,440 exemption in 2026 / $186,157 in 2027, 100% capital gains inclusion, and 80% donation credit allowance). Separately, CRA's T4FHSA matching enforces 1%/month excess penalties (Form RC727), and $60,000 HBP + $40,000 FHSA stacking remains active.",
    summaryFr:
      "Pour 2026, le premier palier fédéral est de 14,0 % jusqu'à 58 523 $ (MPB de 16 452 $), s'indexant de 2,6 % en 2027 à 60 044 $ (MPB max. de 16 879 $). Les gains importants restent soumis à l'IMR réformé (20,5 %, exemption de 181 440 $ en 2026 et 186 157 $ en 2027, inclusion à 100 % des gains et crédit pour dons admis à 80 %). Côté habitation, l'ARC contrôle les feuillets T4FHSA (1 %/mois via RC727) et le cumul CELIAPP 40 000 $ + RAP 60 000 $ demeure en vigueur.",
    ahmedAnalysisEn:
      "My Take: Every year brings a mismatch between headline tax brackets and actual net exposure on big life events: selling a rental or private shares can trigger federal AMT even with the 50% regular inclusion rate, while opening two FHSAs across separate institutions still triggers CRA's 1%/month penalty. Use dedicated calculators to stress-test capital events and registered room before acting.",
    ahmedAnalysisFr:
      "Mon analyse : L'écart entre le taux marginal courant et l'impôt réel lors d'une grande transaction demeure sous-estimé : une vente d'immeuble ou d'actions peut déclencher l'IMR malgré le maintien de l'inclusion régulière à 50 %, et deux CELIAPP ouverts dans des banques distinctes s'additionnent sur le même NAS.",
    actionItemsEn: [
      "Run large 2026 capital gain or charitable giving scenarios through our Federal AMT Calculator ($181,440 2026 exemption) before closing.",
      "Confirm total FHSA contributions across all financial institutions in CRA My Account; file Form RC727 immediately if an over-contribution occurred.",
      "First-time home buyers: fund FHSA ($8,000/yr, $40k lifetime, never repaid) ahead of extra RRSP HBP ($60,000 limit, 90-day hold, 15-year repayment).",
    ],
    actionItemsFr: [
      "Simulez tout gain en capital ou don important de 2026 avec notre calculateur IMR fédéral (exemption de 181 440 $ en 2026).",
      "Additionnez toutes vos cotisations CELIAPP dans Mon dossier ARC et produisez le formulaire RC727 sans délai en cas d'excédent.",
      "Premiers acheteurs : priorisez le CELIAPP (sans remboursement) avant de compléter le RAP (60 000 $ à rembourser sur 15 ans).",
    ],
    relatedLink: {
      toEn: "/calculators/amt",
      toFr: "/fr/calculators/amt",
      labelEn: "Open 2026 Federal AMT Calculator",
      labelFr: "Ouvrir le calculateur IMR fédéral 2026",
    },
    officialSource: {
      label: "Canada Revenue Agency - Capital Gains & Personal Income Tax",
      url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/personal-income/line-12700-capital-gains.html",
    },
  },
];
