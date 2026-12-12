import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { howIHelpTopics } from "../content/practiceData.ts";
import { howIHelpTopicsFr } from "../content/howIHelpFr.ts";
import { Tbc } from "../components/Tbc.tsx";
import { MoneyStructureStudio } from "../components/MoneyStructureStudio.tsx";
import { StructuralCaseStudies } from "../components/StructuralCaseStudies.tsx";
import { StructureDiagnostic } from "../components/StructureDiagnostic.tsx";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { siteConfig, getCtaLabel, getSecondaryCtaLabel } from "../config/site.ts";
import { SEO } from "../components/SEO.tsx";
import { useLanguage } from "../context/LanguageContext.tsx";
import { trackCtaClick, trackBookingClick } from "../lib/track.ts";

export const HowIHelpPage: React.FC = () => {
  const { isFr } = useLanguage();
  const prefix = isFr ? "/fr" : "";
  const location = useLocation();
  const activeTopics = isFr ? howIHelpTopicsFr : howIHelpTopics;

  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>(() => {
    const hashId = typeof window !== "undefined" ? window.location.hash.replace("#", "") : "";
    const firstId = activeTopics[0]?.id;
    const init: Record<string, boolean> = {};
    if (firstId) init[firstId] = true;
    if (hashId) init[hashId] = true;
    return init;
  });

  const toggleTopic = (id: string) => {
    setOpenTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAllTopics = () => {
    const all: Record<string, boolean> = {};
    activeTopics.forEach((topic) => {
      all[topic.id] = true;
    });
    setOpenTopics(all);
  };

  const collapseAllTopics = () => {
    setOpenTopics({});
  };

  // Scroll to hash on load or hash change and expand target topic
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      if (activeTopics.some((t) => t.id === targetId)) {
        setOpenTopics((prev) => ({ ...prev, [targetId]: true }));
      }
      const timer = setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 60);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.hash, activeTopics]);

  return (
    <div>
      <SEO
        title={
          isFr
            ? "Comment J'Accompagne Vos Décisions | Ahmed Bello"
            : "How I Help: Structured Financial Guidance | Ahmed Bello"
        }
        description={
          isFr
            ? "Approche d'Ahmed Bello : priorisation des objectifs, régimes enregistrés (CELI, REER), protection du revenu et stratégies de dette."
            : "Explore Ahmed Bello's educational framework: goal prioritization, registered tax shelters, family income protection, and debt strategies in Canada."
        }
        canonicalUrl={isFr ? "/fr/how-i-help" : "/how-i-help"}
      />
      {/* 1. Header */}
      <section className="section pb-12 pt-4 border-b border-[#d6cebd]">
        <div className="wrap max-w-4xl space-y-5">
          <span className="eyebrow text-xs">{isFr ? "Comment je vous aide" : "How I help"}</span>
          <h1 className="h1 text-[#1c1b18] leading-tight">
            {isFr
              ? "Commencer par la question, jamais par le produit."
              : "Start with the question, not the product."}
          </h1>
          <p className="lede text-lg md:text-xl text-[#46423a] leading-relaxed">
            {isFr
              ? "La plupart des gens n'arrivent pas avec un produit financier en tête. Ils arrivent avec une question : où doit aller mon prochain dollar ? Qu'arrive-t-il à ma famille si je ne peux plus travailler ? Est-ce que j'épargne dans le bon compte ? Chaque question ci-dessous suit la même démarche rigoureuse : pourquoi c'est important, ce qu'il faut comprendre, les arbitrages à peser et une étape logique."
              : "Most people do not come with a product in mind. They come with a question: where should the next dollar go, what happens to my family if I cannot work, am I saving for the right thing? Each question below follows the same path: why it matters, what to understand, what to weigh, and a sensible next step."}
          </p>

          {/* Jump to a question */}
          <div className="pt-6 border-t border-[#d6cebd]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#75581f] mb-3">
              {isFr ? "Accéder directement à une question" : "Jump to a question"}
            </h2>
            <div className="flex flex-wrap gap-2">
              {activeTopics.map((topic, i) => (
                <a
                  key={topic.id}
                  href={`#${topic.id}`}
                  onClick={() => setOpenTopics((prev) => ({ ...prev, [topic.id]: true }))}
                  className="px-3 py-1.5 bg-[#fcfaf5] border border-[#d6cebd] hover:border-[#2e4a3b] text-xs font-medium text-[#1c1b18] rounded-[2px] transition-colors"
                >
                  <span className="tabular-nums text-[#75581f] font-semibold mr-1.5">0{i + 1}</span>
                  {topic.short}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. What to Expect (Scope) */}
      <section id="scope" className="section border-b border-[#d6cebd] bg-[#fcfaf5]">
        <div className="wrap max-w-4xl space-y-10">
          <div>
            <span className="eyebrow text-xs">{isFr ? "À quoi vous attendre" : "What to expect"}</span>
            <h2 className="h2 text-[#1c1b18] mt-1">
              {isFr
                ? "De l'éducation, un échange ou une référence externe."
                : "Education, a conversation, or a referral."}
            </h2>
            <p className="text-sm md:text-base text-[#46423a] mt-2">
              {isFr
                ? "Il est primordial de savoir clairement lequel des trois vous recevez, c'est pourquoi nous le précisons dès le départ."
                : "It matters which of the three you are getting, so I try to be clear about it every time."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-[#f7f3eb] border border-[#d6cebd] rounded-[2px] space-y-3">
              <span className="eyebrow text-xs text-[#2e4a3b]">{isFr ? "1. Éducation" : "1. Education"}</span>
              <h3 className="h3 text-[#1c1b18] text-xl">{isFr ? "Expliquer les mécanismes" : "Explaining how things work"}</h3>
              <p className="text-xs text-[#46423a] leading-relaxed">
                {isFr
                  ? "Ce site web et toute discussion générale. Nous expliquons les concepts, les règles fiscales et les compromis afin que vous puissiez juger par vous-même. Cela ne constitue pas un conseil personnalisé ni une recommandation d'achat."
                  : "This website, and any conversation that stays general. I explain concepts, rules and trade-offs so you can judge them yourself. It is not specific to your situation and it is not a recommendation."}
              </p>
            </div>

            <div className="p-6 bg-[#f7f3eb] border border-[#d6cebd] rounded-[2px] space-y-3">
              <span className="eyebrow text-xs text-[#2e4a3b]">{isFr ? "2. Un échange individuel" : "2. A conversation"}</span>
              <h3 className="h3 text-[#1c1b18] text-xl">{isFr ? "Examiner votre situation" : "Looking at your situation"}</h3>
              <p className="text-xs text-[#46423a] leading-relaxed">
                {isFr
                  ? "Dans le cadre des solutions que je suis dûment autorisé et agréé à offrir, nous analysons votre situation pour explorer les options adaptées. La disponibilité des instruments dépend des règlements et permis provinciaux applicables."
                  : "Within the services I am authorized and licensed to offer, we can talk about your own circumstances and discuss options that might fit. Whether a particular topic is available depends on provincial regulations and licensing."}
              </p>
            </div>

            <div className="p-6 bg-[#f7f3eb] border border-[#d6cebd] rounded-[2px] space-y-3">
              <span className="eyebrow text-xs text-[#2e4a3b]">{isFr ? "3. Une référence externe" : "3. A referral"}</span>
              <h3 className="h3 text-[#1c1b18] text-xl">{isFr ? "Connaître nos limites d'intervention" : "Knowing where my role ends"}</h3>
              <p className="text-xs text-[#46423a] leading-relaxed">
                {isFr
                  ? "Certaines questions relèvent exclusivement d'autres professionnels : les déclarations et planifications fiscales complexes reviennent à un CPA, les testaments et successions à un avocat/notaire, et le redressement de dettes à un syndic autorisé en insolvabilité. Je vous orienterai plutôt que d'improviser."
                  : "Some questions belong with someone else: tax returns and tax planning with an accountant, wills and legal matters with a lawyer, and debt-relief options such as consumer proposals with a Licensed Insolvency Trustee. I will say so rather than guess."}
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#ece6da]/60 border border-[#d6cebd] rounded-[2px] text-xs text-[#46423a] space-y-1">
            <p>
              <strong>{isFr ? "Réglementation et permis professionnels :" : "Professional licensing:"}</strong>{" "}
              {isFr
                ? "Les exigences réglementaires provinciales canadiennes s'appliquent à tous les produits financiers réglementés. Les échanges éducatifs sont accessibles à tous les résidents canadiens."
                : "Canadian provincial regulations apply to all regulated financial solutions. Educational discussions are available to all Canadian residents."}
            </p>
          </div>
        </div>
      </section>

      {/* 2b. Structural Engineering Studio & Stress Tester */}
      <section className="section border-b border-[#d6cebd]">
        <div className="wrap max-w-4xl space-y-12">
          <MoneyStructureStudio />
          <StructuralCaseStudies />
          <StructureDiagnostic />

          <div className="card-editorial p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#75581f] block">
                {isFr ? "Cadre de référence complet" : "Complete Strategic Framework"}
              </span>
              <h3 className="font-serif text-lg sm:text-xl text-[#1c1b18] font-medium">
                {isFr
                  ? "Planification financière au Canada : quoi prévoir et contre quoi se protéger"
                  : "Financial Planning in Canada: What to Prepare For and What to Prepare Against"}
              </h3>
              <p className="text-xs sm:text-sm text-[#46423a] leading-relaxed">
                {isFr
                  ? "Consultez les 12 risques patrimoniaux, le comparatif des comptes (CELI, REER, CELIAPP, REEE, REEI), la fondation en 7 couches et nos modes d'emploi pratiques."
                  : "Walk through all 12 household risks, matching insurance vs. savings, the Canadian financial toolkit table, and the 7-layer foundation."}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <Link
                to={`${prefix}/education/canadian-financial-planning-prepare-for-and-against`}
                className="btn btn-primary text-xs py-2.5 px-4 inline-flex items-center justify-center gap-1.5"
              >
                <span>{isFr ? "Lire le plan directeur" : "Read 7-Layer Guide"}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to={`${prefix}/education/how-to-audit-canadian-income-protection-before-investing`}
                className="btn btn-ghost text-xs py-2.5 px-4 inline-flex items-center justify-center gap-1.5"
              >
                <span>{isFr ? "Audit protection 20 min" : "Income Protection Audit"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The 7 Topics (CSS-collapsible for compact mobile scroll height while staying 100% crawlable in DOM) */}
      <section className="section">
        <div className="wrap max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d6cebd] pb-4">
            <div>
              <span className="eyebrow text-xs text-[#75581f]">
                {isFr ? "Les 7 questions essentielles" : "Seven Core Questions"}
              </span>
              <h2 className="h2 text-[#1c1b18] mt-1">
                {isFr ? "Explorer chaque décision" : "Walk through each question"}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={expandAllTopics}
                className="px-3 py-1.5 bg-[#fcfaf5] border border-[#d6cebd] rounded-[2px] hover:border-[#2e4a3b] transition-colors cursor-pointer"
              >
                {isFr ? "Tout développer" : "Expand all"}
              </button>
              <button
                type="button"
                onClick={collapseAllTopics}
                className="px-3 py-1.5 bg-[#fcfaf5] border border-[#d6cebd] rounded-[2px] hover:border-[#2e4a3b] transition-colors cursor-pointer"
              >
                {isFr ? "Tout réduire" : "Collapse all"}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {activeTopics.map((topic, index) => {
              const isOpen = Boolean(openTopics[topic.id]);
              return (
                <article
                  key={topic.id}
                  id={topic.id}
                  className="scroll-mt-28 card-editorial overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleTopic(topic.id)}
                    aria-expanded={isOpen}
                    className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 hover:bg-[#f7f3eb]/60 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1.5">
                      <span className="tabular-nums text-xs font-semibold text-[#75581f] block">
                        0{index + 1} &middot; {topic.short}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl text-[#1c1b18] leading-snug font-normal">
                        {topic.question}
                      </h3>
                    </div>
                    <span className="p-1.5 text-[#625d52] shrink-0 mt-1">
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-[#2e4a3b]" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-5 h-5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  <div className={isOpen ? "px-5 pb-6 sm:px-6 sm:pb-7 pt-2 border-t border-[#ece6da] space-y-6" : "hidden"}>
                    {/* Why it matters */}
                    <div className="space-y-2 pt-2">
                      <h4 className="eyebrow text-xs text-[#2e4a3b]">
                        {isFr ? "Pourquoi c'est important" : "Why it matters"}
                      </h4>
                      <p className="text-[#1c1b18] leading-relaxed font-serif text-lg">
                        {topic.why}
                      </p>
                    </div>

                    {/* Key concepts */}
                    <div className="space-y-3">
                      <h4 className="eyebrow text-xs text-[#2e4a3b]">
                        {isFr ? "Concepts clés à comprendre" : "Key concepts to understand"}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {topic.concepts.map((concept, cIdx) => (
                          <div
                            key={`conc-${cIdx}`}
                            className="p-4 bg-white border border-[#d6cebd] rounded-[2px] space-y-1"
                          >
                            <h5 className="font-semibold text-sm text-[#1c1b18]">
                              {concept.term}
                            </h5>
                            <p className="text-xs text-[#625d52] leading-relaxed">
                              {concept.plain}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Trade-offs */}
                    <div className="space-y-3">
                      <h4 className="eyebrow text-xs text-[#2e4a3b]">
                        {isFr ? "Arbitrages à soupeser" : "Trade-offs to explore"}
                      </h4>
                      <ul className="space-y-2 list-none p-0 text-sm text-[#46423a]">
                        {topic.tradeoffs.map((tr, tIdx) => (
                          <li key={`tr-${tIdx}`} className="flex items-start gap-2">
                            <span className="text-[#2e4a3b] font-bold">&bull;</span>
                            <span className="leading-relaxed">{tr}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* A suitable next step */}
                    <div className="pt-4 border-t border-[#ece6da] space-y-3">
                      <h4 className="eyebrow text-xs text-[#75581f]">
                        {isFr ? "Une étape logique" : "A suitable next step"}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3">
                        {topic.next.map((n, nIdx) => (
                          <Link
                            key={`next-${nIdx}`}
                            to={n.href}
                            className="btn btn-ghost text-xs py-2 px-3.5 bg-white flex items-center gap-1.5"
                          >
                            <span>{n.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        ))}
                        <Link
                          to={`${prefix}/contact?topic=${topic.contactTopic}`}
                          className="btn btn-primary text-xs py-2 px-4"
                        >
                          {getSecondaryCtaLabel(isFr)} &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Educational Disclaimer */}
      <section className="wrap max-w-4xl mb-16">
        <div className="p-5 bg-[#ece6da]/60 border border-[#d6cebd] rounded-[2px] text-xs text-[#46423a] leading-relaxed">
          <strong>{isFr ? "Contenu éducatif, non un conseil personnalisé." : "Educational content, not advice."}</strong>{" "}
          {isFr
            ? "Cette page propose une éducation financière générale. Elle ne constitue pas un conseil fiscal, juridique ou d'investissement personnalisé, ni une offre ou sollicitation d'achat de produits spécifiques. Chaque situation financière est unique, les règles et plafonds évoluent, et les calculs sont hypothétiques. Vérifiez les données actuelles auprès des organismes officiels et d'un professionnel qualifié avant d'agir."
            : "This page offers general financial education. It is not personalized financial, tax, legal or investment advice, and it is not an offer or solicitation to buy or sell any product. Your circumstances are different, rules and limits change, and examples use hypothetical figures. Confirm current details with the sources listed and with a qualified professional before acting."}{" "}
          <Link to={isFr ? "/fr/disclosures" : "/disclosures"} className="underline text-[#2e4a3b]">
            {isFr ? "Consulter nos divulgations complètes" : "Read the full disclosures"}
          </Link>
          .
        </div>
      </section>

      {/* 5. How a Conversation Runs */}
      <section className="section bg-[#fcfaf5] border-y border-[#d6cebd]">
        <div className="wrap max-w-4xl space-y-8">
          <div>
            <span className="eyebrow text-xs">{isFr ? "Déroulement d'un échange" : "How a conversation runs"}</span>
            <h2 className="h2 text-[#1c1b18] mt-1">
              {isFr
                ? "Comprendre, éduquer, explorer, réviser."
                : "Understand, educate, explore, review."}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-medium text-[#1c1b18]">
            <div className="p-3 bg-[#f7f3eb] border-b border-[#2e4a3b]">{isFr ? "1. Comprendre →" : "1. Understand →"}</div>
            <div className="p-3 bg-[#f7f3eb] border-b border-[#2e4a3b]">{isFr ? "2. Éduquer →" : "2. Educate →"}</div>
            <div className="p-3 bg-[#f7f3eb] border-b border-[#2e4a3b]">{isFr ? "3. Explorer →" : "3. Explore →"}</div>
            <div className="p-3 bg-[#f7f3eb] border-b border-[#2e4a3b]">{isFr ? "4. Réviser" : "4. Review"}</div>
          </div>

          <p className="text-sm md:text-base text-[#46423a] leading-relaxed">
            {isFr
              ? "Nous partons de vos priorités concrètes. J'explique les concepts et les compromis mathématiques. Lorsque pertinent, et dans le cadre des solutions que je suis autorisé à proposer, nous explorons les options adaptées. Nous formalisons ensuite les prochaines étapes avec un calendrier de révision périodique, car votre vie évolue. Chaque échange n'exige pas toutes les étapes et ne constitue pas une promesse de mandat de gestion discrétionnaire ou de conseil fiscal."
              : "We begin with your questions and priorities. I explain the concepts and the trade-offs. Where it is appropriate, and within what I am authorized to offer, we discuss options. Then we write down next steps and agree when to look again, because circumstances change. Not every conversation needs every stage, and a conversation is not a promise of a comprehensive plan, portfolio management, tax advice or ongoing service."}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-sm text-[#2e4a3b]">
            <span>
              {isFr ? "Vous préférez modéliser vos chiffres ? " : "Prefer to model your numbers? "}
              <Link
                to={`${prefix}/calculators?tab=tfsa-rrsp#calculator-tool`}
                onClick={() => trackCtaClick("how_i_help_page", "Calculate your tax-sheltered growth potential")}
                className="underline font-semibold"
              >
                {isFr ? "Calculer votre potentiel de croissance à l'abri de l'impôt →" : "Calculate your tax-sheltered growth potential →"}
              </Link>
            </span>
            <span>
              <Link to={`${prefix}/education`} className="underline font-medium text-[#46423a]">
                {isFr ? "Consulter notre bibliothèque éducative →" : "Browse the education library →"}
              </Link>
            </span>
          </div>
        </div>
      </section>

      {/* 6. Closing CTA */}
      <section className="section text-center">
        <div className="wrap max-w-3xl space-y-6">
          <h2 className="display text-[#1c1b18]">
            {isFr
              ? "Une meilleure décision financière commence toujours par une question plus précise."
              : "A better financial decision often starts with a better question."}
          </h2>
          <p className="lede text-base md:text-lg text-[#46423a] max-w-xl mx-auto">
            {isFr
              ? "Si vous avez une décision financière à éclairer, commençons par la question qui compte le plus pour vous."
              : "If there is a financial decision you are trying to understand, let’s start with the question that matters most to you."}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            {siteConfig.schedulingUrl && (
              <a
                href={siteConfig.schedulingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackBookingClick("how_i_help_bottom")}
                className="btn btn-primary text-base px-8 py-3 inline-flex items-center gap-2"
              >
                <span>{getCtaLabel(isFr)}</span>
              </a>
            )}
            <Link to={`${prefix}/contact`} className="arrow-link text-sm font-medium text-[#2e4a3b]">
              {getSecondaryCtaLabel(isFr)} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="text-xs text-[#625d52]">
            {isFr ? "Des explications claires, à votre rythme." : "Plain-language guidance, at your own pace."}
          </p>
        </div>
      </section>
    </div>
  );
};
