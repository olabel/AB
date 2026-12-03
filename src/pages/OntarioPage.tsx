import React, { useState } from "react";
import { Link } from "react-router-dom";
import { SEO } from "../components/SEO.tsx";
import { useLanguage } from "../context/LanguageContext.tsx";
import { siteConfig, getCtaLabel, getSecondaryCtaLabel } from "../config/site.ts";
import { buildRouteJsonLd } from "../config/schema.ts";
import { CalculatorLeadCapture } from "../components/CalculatorLeadCapture.tsx";
import { trackBookingClick, trackCtaClick } from "../lib/track.ts";
import {
  MapPin,
  Calendar,
  ArrowRight,
  Building2,
  Home,
  Scale,
  Percent,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from "lucide-react";

interface OntarioBenchmark {
  ruleEn: string;
  ruleFr: string;
  rateEn: string;
  rateFr: string;
  impactEn: string;
  impactFr: string;
}

const ONTARIO_BENCHMARKS: OntarioBenchmark[] = [
  {
    ruleEn: "Top Combined Personal Tax Rate (Interest / Salary)",
    ruleFr: "Taux marginal supérieur (Intérêts / Salaire)",
    rateEn: "53.53% (over $258,482)",
    rateFr: "53,53 % (> 258 482 $)",
    impactEn:
      "Includes 13.16% top bracket plus 20%/36% Ontario surtaxes (over $5,818 and $7,446 basic tax). Cuts taxable 4.5% GIC yields to ~2.09%.",
    impactFr:
      "Inclut le palier de 13,16 % et les surtaxes de 20 % / 36 %. Réduit un CPG imposable à 4,5 % à ~2,09 % net.",
  },
  {
    ruleEn: "Ontario Estate Administration Tax (Probate)",
    ruleFr: "Impôt sur l'administration successorale (Homologation)",
    rateEn: "$0 <= $50k • 1.5% ($15/$1,000) > $50k",
    rateFr: "0 $ <= 50 k$ • 1,5 % (15 $/1 000 $) > 50 k$",
    impactEn:
      "Assessed on probated sole-name assets ($14,250 on a $1M probated estate). Valid TFSA, RRSP, life, and segregated fund beneficiaries bypass probate.",
    impactFr:
      "Perçu sur les actifs non désignés (14 250 $ sur 1 M$). Les bénéficiaires valides (CELI, REER, assurances, fonds distincts) l'évitent.",
  },
  {
    ruleEn: "CCPC Small Business vs. Passive Corporate Tax",
    ruleFr: "Impôt SPCC (PME active vs Revenus passifs)",
    rateEn: "11.2% Active (eff. Jul 2026) • 50.17% Passive",
    rateFr: "11,2 % Actif (juill. 2026) • 50,17 % Passif",
    impactEn:
      "Ontario reduced its combined SBD rate to 11.2% (2.2% prov + 9.0% fed) on Jul 1, 2026, while passive returns still trigger 50.17% tax + $50k SBD grind.",
    impactFr:
      "L'Ontario a réduit le taux PME à 11,2 % au 1er juill. 2026, tandis que les revenus passifs subissent 50,17 % + réduction à 50 k$.",
  },
  {
    ruleEn: "Ontario & Toronto Land Transfer Tax Rebates",
    ruleFr: "Droits de cession immobilière (Ontario & Toronto)",
    rateEn: "Up to $4,000 ON + $4,475 Toronto FTHB",
    rateFr: "Jusqu'à 4 000 $ ON + 4 475 $ Toronto (1er achat)",
    impactEn:
      "Eligible first-time buyers stack up to $8,475 in Toronto LTT rebates alongside $40k FHSA + $60k HBP + federal GST new-home relief. Freehold cooling-off delayed to Jan 1, 2028 (O. Reg 343/26).",
    impactFr:
      "Jusqu'à 8 475 $ de rabais combiné à Toronto, cumulables avec CELIAPP (40 k$) et RAP (60 k$). Délai de réflexion reporté au 1er janv. 2028.",
  },
];

export const OntarioPage: React.FC = () => {
  const { isFr } = useLanguage();
  const prefix = isFr ? "/fr" : "";
  const ctaLabel = getCtaLabel(isFr);
  const secondaryCtaLabel = getSecondaryCtaLabel(isFr);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const seoTitle = isFr
    ? "Investissement & Fiscalité Ontario | Ahmed Bello"
    : "Ontario Wealth & Tax-Sheltered Investing | Ahmed Bello";
  const seoDesc = isFr
    ? "Stratégies pour l'Ontario : surtaxe (53,53 %), homologation (1,5 %), taux SPCC 11,2 %, rabais cession immobilière, CELI, REER et CELIAPP."
    : "Ontario investing & tax planning: 53.53% surtax brackets, 1.5% Estate Administration Tax, 11.2% CCPC rate, LTT rebates, TFSA, RRSP & FHSA.";

  const faqs = isFr
    ? [
        {
          q: "Pourquoi la surtaxe de l'Ontario rend-elle les CPG non enregistrés moins rentables ?",
          a: "En plus des paliers provinciaux (5,05 % à 13,16 %), l'Ontario applique une surtaxe de 20 % au-delà de 5 818 $ d'impôt ontarien de base et de 36 % au-delà de 7 446 $. Pour un contribuable dans la tranche supérieure (53,53 % > 258 482 $), un CPG imposable à 4,50 % ne laisse que ~2,09 % après impôt, d'où l'importance du CELI (7 500 $ en 2027) et du REER.",
        },
        {
          q: "Quel est le montant de l'impôt sur l'administration successorale (homologation) en Ontario ?",
          a: "L'Ontario exonère les premiers 50 000 $ d'actifs successoraux et facture 15 $ par tranche de 1 000 $ (1,5 %) sur la valeur dépassant 50 000 $. Sur un actif de 800 000 $ sans bénéficiaire désigné, l'homologation coûte 11 250 $. Nommer directement des bénéficiaires sur vos CELI (titulaire remplaçant pour conjoint), REER, assurances vie et fonds distincts évite ces frais.",
        },
        {
          q: "Comment les sociétés SPCC en Ontario doivent-elles gérer leur trésorerie en 2026–2027 ?",
          a: "Le taux combiné PME en Ontario est passé à 11,2 % le 1er juillet 2026 sur les premiers 500 000 $ de revenu actif, alors que les placements passifs subissent un taux initial de 50,17 % et érodent la DPE dès 50 000 $ de revenu passif. Équilibrer un salaire T4 (droits REER/RRI), les gains en capital reportés et le CDC protège le taux actif.",
        },
        {
          q: "Le délai de rétractation de 10 jours sur les maisons neuves en Ontario commence-t-il le 1er janvier 2027 ?",
          a: "Non. En vertu du Règlement de l'Ontario 343/26, la période de réflexion obligatoire de 10 jours pour l'achat d'une maison neuve en propriété franche (freehold) a été reportée du 1er janvier 2027 au 1er janvier 2028.",
        },
      ]
    : [
        {
          q: "Why does Ontario's provincial surtax punish non-registered GICs and interest savings?",
          a: "Ontario adds a 20% surtax on basic Ontario tax above $5,818 and an extra 36% above $7,446 in 2026. That pushes the top combined federal + Ontario marginal rate on ordinary interest to 53.53% (over $258,482), cutting a 4.50% taxable GIC down to ~2.09% after tax—making TFSA ($7,500 in 2027), FHSA, and RRSP sheltering essential.",
        },
        {
          q: "How much does Ontario Estate Administration Tax (probate) cost on investment accounts?",
          a: "Ontario exempts the first $50,000 of estate value and assesses $15 per $1,000 (1.5%) on everything above $50,000. On an $800,000 un-named estate balance, EAT alone is $11,250. Naming direct beneficiaries (or Successor Holder on a spouse's TFSA) across registered accounts, life policies, and segregated fund contracts moves capital outside probate.",
        },
        {
          q: "What is Ontario's small business corporate tax rate vs. passive investment tax rate?",
          a: "Ontario lowered its combined CCPC small business tax rate to 11.2% effective July 1, 2026 (9.0% federal + 2.2% provincial; ~11.7% blended for Dec 31 fiscal year-ends) on the first $500,000 of active profit. By contrast, passive investment income inside a CCPC still faces 50.17% initial corporate tax and reduces the $500k SBD limit once AAII exceeds $50,000.",
        },
        {
          q: "Did Ontario's 10-day cooling-off period for new freehold homes start January 1, 2027?",
          a: "No. Under Ontario Regulation 343/26, the mandatory 10-day cooling-off period for newly built freehold homes was postponed from January 1, 2027 to January 1, 2028. Buyers should continue verifying financing and inspection conditions with an Ontario real estate lawyer before signing firm offers.",
        },
      ];

  const ontarioChecklistSummary = isFr
    ? [
        "Liste financière Ontario 2027 : Placements à l'abri de l'impôt & Homologation",
        "1. Éviter l'impôt de 43 % à 53,53 % sur les intérêts : transférer les liquidités excédentaires des CPG imposables vers CELI (7 500 $ en 2027), CELIAPP et REER.",
        "2. Réduire l'homologation de 1,5 % (> 50 k$) : coder le conjoint comme titulaire remplaçant au CELI et vérifier les bénéficiaires sur REER, fonds distincts et assurances.",
        "3. Trésorerie SPCC (11,2 % vs 50,17 %) : surveiller le seuil passif de 50 000 $ (annexe 7 T2) et valider le solde du CDC avec votre CPA.",
        "4. Premier achat (ON / Toronto) : cumuler CELIAPP (40 k$) + RAP (60 k$) + rabais LTT jusqu'à 4 000 $ (8 475 $ à Toronto).",
      ].join("\n")
    : [
        "2027 Ontario Tax-Sheltered & Probate-Free Investing Checklist",
        "1. Stop Paying 43%–53.53% Tax on Interest: Shift excess non-registered GIC/savings balances into TFSA ($7,500 2027 limit), FHSA ($8,000/yr), and bracket-optimized RRSPs.",
        "2. Cut 1.5% Ontario Estate Administration Tax: Code spouse as TFSA Successor Holder and audit named beneficiaries across RRSPs, life policies, and segregated funds.",
        "3. Protect Ontario's 11.2% CCPC Rate: Track Schedule 7 passive income against the $50,000 AAII cliff and separate growth capital from 50.17%-taxed corporate interest.",
        "4. First-Home Stacking: Combine $40k FHSA + $60k HBP + up to $4,000 Ontario LTT rebate ($8,475 total in Toronto) while noting Reg 343/26 cooling-off delay to Jan 2028.",
      ].join("\n");

  const ontarioGuides = [
    {
      to: `${prefix}/insights/after-tax-investing-tfsa-rrsp-vs-taxable-gic-yield`,
      tag: isFr ? "Rendement après impôt" : "After-Tax Yield",
      title: isFr
        ? "Placements après impôt : pourquoi les CPG imposables perdent la moitié du rendement"
        : "After-Tax Investing in Canada: Why Taxable GICs Lose Half Their Yield",
      desc: isFr
        ? "Impact réel des tranches et surtaxes de l'Ontario (jusqu'à 53,53 %) sur les intérêts comparé au CELI et au REER."
        : "Exact 2026 Ontario surtax math showing how T5 interest loses over half its return vs. TFSA, FHSA, and RRSP sheltering.",
    },
    {
      to: `${prefix}/insights/probate-free-investing-named-beneficiaries-canada`,
      tag: isFr ? "Succession & Homologation" : "Estate Structuring",
      title: isFr
        ? "Investir sans homologation : réduire les frais et délais par les bénéficiaires"
        : "Probate-Free Investing: How Beneficiary Structure Cuts Estate Delays & Fees",
      desc: isFr
        ? "Comment éviter l'impôt successoral de 1,5 % en Ontario (> 50 k$) avec des bénéficiaires valides et les fonds distincts."
        : "Practical playbook for sidestepping Ontario's 1.5% Estate Administration Tax without risky joint-account shortcuts.",
    },
    {
      to: `${prefix}/insights/corporate-surplus-investing-50000-passive-income-rules`,
      tag: isFr ? "Trésorerie SPCC" : "CCPC Corporate Investing",
      title: isFr
        ? "Surplus en société SPCC : équilibrer croissance, impôt passif et liquidité"
        : "Corporate Surplus Investing: Balancing Growth, Passive Tax & Liquidity",
      desc: isFr
        ? "Protéger le nouveau taux PME de 11,2 % en Ontario face à l'impôt passif de 50,17 % et au seuil de 50 000 $."
        : "Navigate Ontario's July 2026 11.2% SBD rate, 50.17% passive corporate tax, Schedule 7 limits, and CDA payouts.",
    },
    {
      to: `${prefix}/education/fhsa-vs-hbp-first-time-home-buyer-stacking`,
      tag: isFr ? "Premier achat immobilier" : "First-Home Capital",
      title: isFr
        ? "Jusqu'à 100 000 $ pour une maison : cumuler CELIAPP et RAP"
        : "Stacking FHSA ($40k) + RRSP HBP ($60k) for Your First Home",
      desc: isFr
        ? "Combinez les abris fiscaux fédéraux avec le remboursement ontarien jusqu'à 4 000 $ (et 4 475 $ à Toronto)."
        : "Pair federal $100k tax-sheltered home capital with Ontario ($4,000) and Toronto ($4,475) Land Transfer Tax rebates.",
    },
  ];

  return (
    <div className="bg-[#f7f3eb]">
      <SEO
        title={seoTitle}
        description={seoDesc}
        canonicalUrl={isFr ? "/fr/ontario" : "/ontario"}
        jsonLd={buildRouteJsonLd({
          pathname: isFr ? "/fr/ontario" : "/ontario",
          title: seoTitle,
          description: seoDesc,
          heading: isFr
            ? "Planification patrimoniale et placements fiscalement efficients en Ontario"
            : "Wealth & Tax-Sheltered Investing in Ontario",
          isFr,
          faqs: faqs.map((f) => ({ question: f.q, answer: f.a })),
        })}
      />

      {/* 1. Ontario Practice Coverage Hero */}
      <section className="section border-b border-[#d6cebd]">
        <div className="wrap max-w-5xl space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2e4a3b]">
            <MapPin className="w-4 h-4 text-[#75581f]" aria-hidden="true" />
            <span>
              {isFr
                ? "Permis en Ontario • Toronto, Ottawa, Mississauga, Waterloo & Province"
                : "Licensed Across Ontario • Toronto, Ottawa, Mississauga, Waterloo & Province-Wide"}
            </span>
          </div>

          <h1 className="h1 text-[#1c1b18] max-w-4xl">
            {isFr
              ? "Stratégies d'investissement et de fiscalité conçues pour les règles de l'Ontario."
              : "Tax-sheltered investing and estate clarity built around Ontario rules."}
          </h1>

          <p className="lede measure">
            {isFr
              ? "Basé au Nouveau-Brunswick et dûment autorisé en Ontario, j'accompagne virtuellement les familles, médecins, professionnels et propriétaires de SPCC de Toronto, d'Ottawa et de tout l'Ontario sur le CELI, le REER, le CELIAPP, la fiscalité corporative à 11,2 % et la réduction des frais d'homologation de 1,5 %."
              : "Practising from Dieppe, NB and licensed across Ontario, I work virtually with Ontario families, healthcare professionals, and CCPC owners across Toronto, Ottawa, and the GTA to reduce tax drag under Ontario's 53.53% surtax brackets, 11.2% small business rate, and 1.5% probate schedule."}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-5">
            <a
              href={siteConfig.schedulingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackBookingClick("ontario_hero")}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-[#d6c298]" aria-hidden="true" />
              <span>{ctaLabel}</span>
            </a>

            <Link to={`${prefix}/calculators?tab=tfsa-rrsp#calculator-tool`} className="arrow-link text-sm sm:text-base">
              <span>{isFr ? "Comparer CELI vs REER en Ontario" : "Run TFSA vs. RRSP calculator"}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Four Ontario Rules Changing Investment Outcomes */}
      <section className="section bg-[#fcfaf5] border-b border-[#d6cebd]">
        <div className="wrap max-w-5xl space-y-8">
          <div className="space-y-2">
            <span className="eyebrow block">
              {isFr ? "Particularités de l'Ontario" : "Ontario Statutory Math"}
            </span>
            <h2 className="h2 text-[#1c1b18]">
              {isFr
                ? "Quatre règles ontariennes qui transforment votre rendement net"
                : "Four Ontario rules that decide how much investment growth you actually keep"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-editorial p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2e4a3b]">
                <Percent className="w-4 h-4 text-[#75581f]" aria-hidden="true" />
                <span>{isFr ? "Surtaxe provinciale (53,53 %)" : "Surtax Tax Drag (Up to 53.53%)"}</span>
              </div>
              <h3 className="h3 text-[#1c1b18]">
                {isFr
                  ? "Les intérêts de CPG non enregistrés perdent plus de la moitié du rendement"
                  : "Non-registered GIC interest loses half its return under Ontario surtaxes"}
              </h3>
              <p className="small text-[#46423a] leading-relaxed">
                {isFr
                  ? "Les deux niveaux de surtaxe ontarienne (20 % et 36 %) s'enclenchent vite, portant le taux maximal à 53,53 %. Privilégier CELI, CELIAPP et REER double souvent le revenu net conservé."
                  : "Ontario's 20% and 36% surtaxes push combined interest tax to 43%–53.53% before inflation. Sheltering fixed income in a TFSA ($7,500 in 2027), FHSA, or RRSP preserves real purchasing power."}
              </p>
            </div>

            <div className="card-editorial p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2e4a3b]">
                <Scale className="w-4 h-4 text-[#75581f]" aria-hidden="true" />
                <span>{isFr ? "Impôt successoral (1,5 % > 50 k$)" : "Estate Administration Tax (1.5% > $50k)"}</span>
              </div>
              <h3 className="h3 text-[#1c1b18]">
                {isFr
                  ? "Éviter les 1,5 % de frais d'homologation sur les comptes sans bénéficiaire"
                  : "Structuring accounts to bypass Ontario's 1.5% probate assessment"}
              </h3>
              <p className="small text-[#46423a] leading-relaxed">
                {isFr
                  ? "Au-delà de 50 000 $, l'Ontario prélève 15 $ par 1 000 $. Désigner un titulaire remplaçant (CELI) et des bénéficiaires directs sur REER, assurances et fonds distincts protège les héritiers."
                  : "Sole-name accounts without valid beneficiaries pay $15 per $1,000 above $50,000 and face court delays. Naming direct beneficiaries on registered plans, life policies, and segregated funds moves funds privately."}
              </p>
            </div>

            <div className="card-editorial p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2e4a3b]">
                <Building2 className="w-4 h-4 text-[#75581f]" aria-hidden="true" />
                <span>{isFr ? "SPCC Ontario (11,2 % vs 50,17 %)" : "Ontario CCPC Rules (11.2% vs. 50.17%)"}</span>
              </div>
              <h3 className="h3 text-[#1c1b18]">
                {isFr
                  ? "Protéger le nouveau taux PME de 11,2 % (juill. 2026) contre la réduction passive"
                  : "Defending Ontario's 11.2% small business rate from the $50k passive grind"}
              </h3>
              <p className="small text-[#46423a] leading-relaxed">
                {isFr
                  ? "Les profits actifs ontariens bénéficient de 11,2 %, alors que les placements passifs subissent 50,17 % et érodent la DPE entre 50 000 $ et 150 000 $ de revenus passifs."
                  : "Active profits up to $500k dropped to 11.2% combined on July 1, 2026, yet passive corporate interest faces 50.17% initial tax and erodes SBD status past $50,000 AAII."}
              </p>
            </div>

            <div className="card-editorial p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2e4a3b]">
                <Home className="w-4 h-4 text-[#75581f]" aria-hidden="true" />
                <span>{isFr ? "Immobilier & Droits de cession" : "Ontario & Toronto Home Stacking"}</span>
              </div>
              <h3 className="h3 text-[#1c1b18]">
                {isFr
                  ? "Cumuler CELIAPP, RAP et jusqu'à 8 475 $ de rabais de cession à Toronto"
                  : "Pairing $100k FHSA/HBP capital with up to $8,475 in Toronto/ON LTT rebates"}
              </h3>
              <p className="small text-[#46423a] leading-relaxed">
                {isFr
                  ? "Les premiers acheteurs admissibles combinent 40 k$ CELIAPP, 60 k$ RAP et 4 000 $ ontarien (+ 4 475 $ à Toronto). Note : le délai de 10 jours sur le neuf est reporté à janv. 2028."
                  : "Qualifying first-time buyers stack $40k FHSA + $60k HBP + up to $4,000 provincial LTT refund ($8,475 total in Toronto)—while noting O. Reg 343/26 deferred freehold cooling-off until Jan 1, 2028."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Ontario 2026–2027 Benchmark Table */}
      <section className="section border-b border-[#d6cebd]">
        <div className="wrap max-w-6xl space-y-6">
          <div className="space-y-2">
            <span className="eyebrow block">
              {isFr ? "Repères chiffrés Ontario 2026–2027" : "2026–2027 Ontario Reference"}
            </span>
            <h2 className="h2 text-[#1c1b18]">
              {isFr
                ? "Taux fiscaux, homologation et seuils ontariens vérifiés"
                : "Verified Ontario tax brackets, probate, corporate & transfer thresholds"}
            </h2>
            <p className="small text-[#625d52]">
              {isFr
                ? "Synthèse éducative des barèmes publiés par l'ARC et la province de l'Ontario. Confirmez tout acte juridique ou fiscal avec un CPA ou avocat ontarien."
                : "Educational summary of published CRA and Ontario Ministry of Finance statutes. Confirm transaction specifics with an Ontario CPA or estate lawyer."}
            </p>
          </div>

          <div className="overflow-x-auto card-editorial">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#14211a] text-[#f7f3eb]">
                  <th className="p-3.5 font-semibold">{isFr ? "Règle ou seuil" : "Ontario Rule / Threshold"}</th>
                  <th className="p-3.5 font-semibold">{isFr ? "Taux / Montant vérifié" : "Verified 2026–2027 Figure"}</th>
                  <th className="p-3.5 font-semibold">{isFr ? "Impact sur les placements" : "Practical Wealth Impact"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece6da]">
                {ONTARIO_BENCHMARKS.map((row) => (
                  <tr key={row.ruleEn} className="hover:bg-[#fcfaf5]">
                    <td className="p-3.5 font-medium text-[#1c1b18]">
                      {isFr ? row.ruleFr : row.ruleEn}
                    </td>
                    <td className="p-3.5 tabular-nums font-medium text-[#2e4a3b]">
                      {isFr ? row.rateFr : row.rateEn}
                    </td>
                    <td className="p-3.5 text-[#46423a]">
                      {isFr ? row.impactFr : row.impactEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Deep-Dive Ontario & National Investment Guides */}
      <section className="section bg-[#fcfaf5] border-b border-[#d6cebd]">
        <div className="wrap max-w-5xl space-y-6">
          <div className="space-y-1">
            <span className="eyebrow block">
              {isFr ? "Guides d'investissement applicables en Ontario" : "Investment & Tax Guides"}
            </span>
            <h2 className="h2 text-[#1c1b18]">
              {isFr
                ? "Analyses détaillées pour optimiser rendement net, succession et SPCC"
                : "Deep-dive guides covering Ontario tax brackets, probate & corporate surplus"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ontarioGuides.map((guide) => (
              <Link
                key={guide.to}
                to={guide.to}
                onClick={() => trackCtaClick("ontario_hub_guide", guide.to)}
                className="card-editorial p-6 flex flex-col justify-between hover:border-[#2e4a3b] transition-colors group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#75581f]">
                    <BookOpen className="w-3.5 h-3.5 text-[#2e4a3b]" aria-hidden="true" />
                    <span>{guide.tag}</span>
                  </div>
                  <h3 className="h3 text-[#1c1b18] group-hover:text-[#2e4a3b] transition-colors leading-snug">
                    {guide.title}
                  </h3>
                  <p className="small text-[#46423a] leading-relaxed">{guide.desc}</p>
                </div>
                <span className="pt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2e4a3b]">
                  <span>{isFr ? "Lire le guide complet" : "Read full guide"}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Frequently Asked Ontario Questions */}
      <section className="section border-b border-[#d6cebd]">
        <div className="wrap max-w-4xl space-y-6">
          <div className="space-y-1">
            <span className="eyebrow block">
              {isFr ? "Questions fréquentes Ontario" : "Ontario FAQ"}
            </span>
            <h2 className="h2 text-[#1c1b18]">
              {isFr
                ? "Questions fréquentes sur les placements et la fiscalité en Ontario"
                : "Common financial and investing questions across Ontario"}
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="card-editorial overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-[#fcfaf5] transition-colors cursor-pointer"
                  >
                    <span className="font-serif text-lg text-[#1c1b18] leading-snug">{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#2e4a3b] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#625d52] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  <div className={isOpen ? "px-5 pb-5 pt-1 text-sm text-[#46423a] leading-relaxed border-t border-[#ece6da]" : "hidden"}>
                    <p>{faq.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Ontario Lead Capture & Consultation CTA */}
      <section className="section bg-[#fcfaf5]">
        <div className="wrap max-w-4xl space-y-10">
          <CalculatorLeadCapture
            calculatorName="Ontario 2027 Tax-Sheltered & Probate-Free Investing Checklist"
            analyticsCalculatorName="ontario_investing_checklist"
            analyticsTopic="investing"
            topic="investing"
            className="!mt-0"
            summaryText={ontarioChecklistSummary}
            customSubheading={
              isFr ? "Ressource gratuite pour l'Ontario" : "Free Ontario Strategy Resource"
            }
            customHeading={
              isFr
                ? "Recevoir la liste 2027 : Placements à l'abri de l'impôt & Homologation (Ontario)"
                : "Email me the 2027 Ontario Tax-Sheltered & Probate Checklist"
            }
            customButtonLabel={
              isFr ? "M'envoyer la liste Ontario" : "Email Me the Ontario Checklist"
            }
          />

          <div className="text-center space-y-4 pt-4 border-t border-[#d6cebd]">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#75581f]">
              <ShieldCheck className="w-4 h-4 text-[#2e4a3b]" aria-hidden="true" />
              <span>
                {isFr
                  ? "Rencontres virtuelles bilingues partout en Ontario (Toronto, Ottawa, Mississauga, Waterloo)"
                  : "Bilingual virtual consultations across Ontario (Toronto, Ottawa, Mississauga, Waterloo & province-wide)"}
              </span>
            </div>
            <h2 className="h2 text-[#1c1b18]">
              {isFr
                ? "Regardons vos chiffres ontariens ensemble."
                : "Review your Ontario tax brackets, registered room, or corporate reserves together."}
            </h2>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-1">
              <a
                href={siteConfig.schedulingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackBookingClick("ontario_bottom")}
                className="btn btn-primary inline-flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-[#d6c298]" aria-hidden="true" />
                <span>{ctaLabel}</span>
              </a>
              <Link to={`${prefix}/contact?topic=investing`} className="arrow-link text-sm sm:text-base">
                <span>{secondaryCtaLabel}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
