import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { articles, howIHelpTopics } from "../src/content/data.ts";
import { localizeArticle } from "../src/content/articleFrTranslations.ts";
import { howIHelpTopicsFr } from "../src/content/howIHelpFr.ts";
import { BLINDSPOTS_DATA } from "../src/content/blindspotsData.ts";
import { RULE_CHANGES } from "../src/content/whatChangedData.ts";
import {
  disclosuresData,
  privacyData,
  standardsData,
  termsData,
  disclosuresDataFr,
  privacyDataFr,
  standardsDataFr,
  termsDataFr,
} from "../src/content/legal.ts";
import { siteConfig, getCtaLabel } from "../src/config/site.ts";
import {
  CORE_ROUTES_SEO,
  ARTICLE_FR_SEO,
  SITE_URL,
  formatStrictTitle,
  getBasePath,
  getLanguageUrls,
  getOgImageForPath,
  hasTranslatedFrenchAlternate,
  isFrenchArticleTranslated,
} from "../src/config/seoMetadata.ts";
import { buildRouteJsonLd } from "../src/config/schema.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, "../dist");

const templatePath = path.resolve(distDir, "index.html");
if (!fs.existsSync(templatePath)) {
  console.error("Template dist/index.html not found! Run vite build first.");
  process.exit(1);
}

const template = fs.readFileSync(templatePath, "utf-8");

function escapeAttr(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeJsonLd(schema) {
  return JSON.stringify(schema).replace(/<\/script/gi, "<\\/script");
}

function renderSiteNav(isFr, altPath) {
  const prefix = isFr ? "/fr" : "";
  const links = [
    { href: prefix || "/", label: isFr ? "Accueil" : "Home" },
    { href: `${prefix}/how-i-help`, label: isFr ? "Comment j'aide" : "How I Help" },
    { href: `${prefix}/education`, label: isFr ? "Éducation" : "Learn" },
    { href: `${prefix}/what-changed`, label: isFr ? "Règles 2026" : "2026 Money Rules" },
    { href: `${prefix}/costly-blindspots`, label: isFr ? "Pièges financiers" : "Costly Blindspots" },
    { href: `${prefix}/calculators`, label: isFr ? "Simulateurs" : "Tools" },
    { href: `${prefix}/calculators/amt`, label: isFr ? "Calculateur IMR" : "AMT Calculator" },
    { href: `${prefix}/atlantic-canada`, label: isFr ? "Canada atlantique" : "Atlantic Canada" },
    { href: `${prefix}/ontario`, label: isFr ? "Ontario" : "Ontario Hub" },
    { href: `${prefix}/about`, label: isFr ? "À propos" : "About" },
    { href: `${prefix}/contact`, label: isFr ? "Contact" : "Contact" },
    { href: altPath, label: isFr ? "English" : "Français" },
  ];

  return `
    <nav aria-label="${isFr ? "Navigation principale" : "Primary navigation"}" style="display:flex;flex-wrap:wrap;gap:0.85rem;padding-bottom:1rem;margin-bottom:1.5rem;border-bottom:1px solid #d6cebd;font-size:0.9rem;">
      ${links
        .map(
          (l) =>
            `<a href="${escapeAttr(l.href)}" style="color:#2e4a3b;text-decoration:underline;font-weight:500;">${escapeHtml(l.label)}</a>`
        )
        .join("")}
    </nav>
  `;
}

function renderArticleBody(art, isFr) {
  const prefix = isFr ? "/fr" : "";
  const sectionsHtml = (art.sections || [])
    .map((sec) => {
      const paras = (sec.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n        ");
      const bullets =
        Array.isArray(sec.bullets) && sec.bullets.length > 0
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
          : "";
      const table = sec.table
        ? `<table><thead><tr>${sec.table.head.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${sec.table.rows
            .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
            .join("")}</tbody></table>`
        : "";
      const subsections =
        Array.isArray(sec.subsections) && sec.subsections.length > 0
          ? sec.subsections
              .map(
                (sub) => `
        <div>
          <h3>${escapeHtml(sub.h3)}</h3>
          ${(sub.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          ${
            Array.isArray(sub.bullets) && sub.bullets.length > 0
              ? `<ul>${sub.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
              : ""
          }
        </div>`
              )
              .join("")
          : "";
      const callout = sec.callout
        ? `<blockquote>${sec.callout.label ? `<strong>${escapeHtml(sec.callout.label)}:</strong> ` : ""}${escapeHtml(sec.callout.quote)}${sec.callout.note ? `<p>${escapeHtml(sec.callout.note)}</p>` : ""}</blockquote>`
        : "";

      return `
      <section id="${escapeAttr(sec.id || "")}">
        <h2>${escapeHtml(sec.h2)}</h2>
        ${paras}
        ${bullets}
        ${table}
        ${subsections}
        ${callout}
      </section>`;
    })
    .join("\n");

  const checklistHtml = art.checklist
    ? `
      <section id="checklist">
        <h2>${escapeHtml(art.checklist.title)}</h2>
        <ul>
          ${art.checklist.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("\n          ")}
        </ul>
      </section>`
    : "";

  const faqsHtml =
    Array.isArray(art.faqs) && art.faqs.length > 0
      ? `
      <section id="faqs">
        <h2>${isFr ? "Questions fréquentes" : "Frequently Asked Questions"}</h2>
        ${art.faqs
          .map(
            (faq) => `
        <div>
          <h3>${escapeHtml(faq.question)}</h3>
          <p>${escapeHtml(faq.answer)}</p>
        </div>`
          )
          .join("")}
      </section>`
      : "";

  const exampleHtml = art.example
    ? `
      <section id="example">
        <h2>${escapeHtml(art.example.title)}</h2>
        <p>${escapeHtml(art.example.intro)}</p>
        ${
          art.example.table
            ? `<table><thead><tr>${art.example.table.head.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${art.example.table.rows
                .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
                .join("")}</tbody></table>`
            : ""
        }
        ${
          Array.isArray(art.example.notes) && art.example.notes.length > 0
            ? `<ul>${art.example.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>`
            : ""
        }
        ${art.example.conclusion ? `<p>${escapeHtml(art.example.conclusion)}</p>` : ""}
      </section>`
    : "";

  const misunderstandingsHtml =
    Array.isArray(art.misunderstandings) && art.misunderstandings.length > 0
      ? `
      <section id="misunderstandings">
        <h2>${isFr ? "Idées reçues fréquentes" : "Common Misunderstandings"}</h2>
        ${art.misunderstandings
          .map(
            (m) => `
        <div>
          <h3>${escapeHtml(m.myth)}</h3>
          <p>${escapeHtml(m.reality)}</p>
        </div>`
          )
          .join("")}
      </section>`
      : "";

  const tradeoffsHtml =
    Array.isArray(art.tradeoffs) && art.tradeoffs.length > 0
      ? `
      <section id="tradeoffs">
        <h2>${isFr ? "Compromis et limites" : "Trade-offs and Limitations"}</h2>
        <ul>
          ${art.tradeoffs.map((t) => `<li>${escapeHtml(t)}</li>`).join("\n          ")}
        </ul>
      </section>`
      : "";

  const questionsHtml =
    Array.isArray(art.questions) && art.questions.length > 0
      ? `
      <section id="questions">
        <h2>${isFr ? "Questions à considérer" : "Questions to Consider"}</h2>
        <ul>
          ${art.questions.map((q) => `<li>${escapeHtml(q)}</li>`).join("\n          ")}
        </ul>
      </section>`
      : "";

  const sourcesHtml =
    Array.isArray(art.sources) && art.sources.length > 0
      ? `
      <section id="sources">
        <h2>${isFr ? "Sources officielles" : "Official Sources"}</h2>
        <ul>
          ${art.sources
            .map(
              (s) =>
                `<li><a href="${escapeAttr(s.url)}">${escapeHtml(s.label)}</a> — ${escapeHtml(s.note)}</li>`
            )
            .join("\n          ")}
        </ul>
      </section>`
      : "";

  const relatedArticles = (art.related || [])
    .map((slug) => articles.find((a) => a.slug === slug))
    .filter(Boolean);

  const relatedHtml =
    relatedArticles.length > 0
      ? `
      <section>
        <h2>${isFr ? "Guides connexes" : "Related Guides"}</h2>
        <ul>
          ${relatedArticles
            .map((rel) => {
              const title = isFr ? ARTICLE_FR_SEO[rel.slug]?.title || rel.title : rel.title;
              return `<li><a href="${escapeAttr(`${prefix}${rel.url}`)}">${escapeHtml(title)}</a></li>`;
            })
            .join("\n          ")}
        </ul>
      </section>`
      : "";

  const tagsHtml =
    Array.isArray(art.tags) && art.tags.length > 0
      ? `<p><strong>${isFr ? "Thèmes :" : "Topics:"}</strong> ${art.tags.map((t) => escapeHtml(t)).join(" &middot; ")}</p>`
      : "";

  return `
    <article>
      <p><strong>${isFr ? "La question :" : "The Question:"}</strong> ${escapeHtml(art.question)}</p>
      ${tagsHtml}
      <p>${escapeHtml(art.problem)}</p>
      <section id="overview">
        <h2>${isFr ? "Vue d'ensemble" : "Overview"}</h2>
        ${art.overview.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n        ")}
      </section>
      ${sectionsHtml}
      ${checklistHtml}
      ${faqsHtml}
      ${exampleHtml}
      ${misunderstandingsHtml}
      ${tradeoffsHtml}
      ${questionsHtml}
      ${sourcesHtml}
      ${relatedHtml}
    </article>
  `;
}

function renderCoreBody(r, isFr) {
  const prefix = isFr ? "/fr" : "";
  const basePath = getBasePath(r.path);
  const guides = articles.filter((a) => a.kind === "guide");
  const insights = articles.filter((a) => a.kind === "insight");

  if (basePath === "/") {
    return `
      <section>
        <h2>${isFr ? "Comment nous aidons les foyers canadiens" : "Who I Help Across Canada"}</h2>
        <ul>
          <li><a href="${prefix}/for/families">${isFr ? "Familles canadiennes" : "Canadian Families & Homeowners"}</a> — ${isFr ? "CELI, REER, CELIAPP, REEE et protection du revenu" : "TFSA, RRSP, FHSA, RESP grants, and income protection"}</li>
          <li><a href="${prefix}/for/business-owners">${isFr ? "Entrepreneurs et SPCC" : "Business Owners & Incorporated CCPCs"}</a> — ${isFr ? "Seuil de 50 000 $ de revenus passifs, CDC et relève" : "$50k passive income threshold, CDA extraction, and succession"}</li>
          <li><a href="${prefix}/for/healthcare">${isFr ? "Professionnels de la santé" : "Healthcare Workers & Physicians"}</a> — ${isFr ? "Équivalences, réserves de trésorerie et assurance invalidité" : "Credential licensing runway, incorporation, and protection"}</li>
          <li><a href="${prefix}/for/newcomers">${isFr ? "Nouveaux arrivants au Canada" : "Newcomers to Canada"}</a> — ${isFr ? "Crédit canadien, CELI et déclaration T1135" : "First-year banking, Canadian credit building, TFSA/RRSP rules"}</li>
          <li><a href="${prefix}/investing/islamic-equity">${isFr ? "Investissement islamique conforme" : "Shari'ah-Compliant Equity Investing"}</a> — ${isFr ? "Normes AAOIFI dans vos comptes enregistrés canadiens" : "AAOIFI screening inside TFSA, RRSP, FHSA, and RESP accounts"}</li>
        </ul>
      </section>
      <section>
        <h2>${isFr ? "Outils et guides populaires" : "Featured Guides & Calculators"}</h2>
        <ul>
          ${guides
            .slice(0, 8)
            .map(
              (a) =>
                `<li><a href="${prefix}${a.url}">${escapeHtml(isFr ? ARTICLE_FR_SEO[a.slug]?.title || a.title : a.title)}</a></li>`
            )
            .join("\n          ")}
          <li><a href="${prefix}/insights/canada-new-laws-december-2026-january-2027-guide">${isFr ? "Nouvelles lois au Canada (déc. 2026 – janv. 2027) : ce qui change pour votre budget" : "Canada's New Laws (Dec 2026 – Jan 2027): What Actually Changes for Your Wallet"}</a></li>
          <li><a href="${prefix}/insights/bank-of-canada-rate-decision-mortgage-renewal-playbook">${isFr ? "Taux directeur à 2,75 % (préf. 4,95 %) : impact pour acheteurs et propriétaires" : "Bank of Canada Hikes to 2.75% (Prime 4.95%): What It Means for Prospective Buyers & Existing Homeowners"}</a></li>
          <li><a href="${prefix}/insights/2027-ccpc-salary-vs-dividends-lower-cpp-rate">${isFr ? "Rémunération SPCC en 2027 : salaire vs dividendes avec un RPC réduit à 5,75 %" : "2027 CCPC Pay Strategy: How the 5.75% CPP Rate & $70,800 EI Cap Shift Salary vs. Dividends"}</a></li>
          <li><a href="${prefix}/insights/2027-2029-immigration-plan-pr-transition-money-checklist">${isFr ? "Plan d'immigration 2027–2029 : guide financier pour travailleurs et nouveaux arrivants" : "Canada's 2027–2029 Immigration Plan: Financial Checklist for In-Canada Workers & Newcomers"}</a></li>
          <li><a href="${prefix}/insights/warren-buffett-legacy-timeless-investing-lessons">${isFr ? "Warren Buffett (1930–2026) : quatre leçons durables que la plupart oublient" : "Warren Buffett (1930–2026): Four Structural Lessons Most Investors Missed"}</a></li>
          <li><a href="${prefix}/insights/after-tax-investing-tfsa-rrsp-vs-taxable-gic-yield">${isFr ? "Placements après impôt au Canada : pourquoi les CPG imposables perdent la moitié du rendement" : "After-Tax Investing in Canada: Why Taxable GICs Lose Half Their Yield"}</a></li>
          <li><a href="${prefix}/insights/probate-free-investing-named-beneficiaries-canada">${isFr ? "Investir sans homologation : réduire les frais et délais grâce aux bénéficiaires" : "Probate-Free Investing: How Beneficiary Structure Cuts Estate Delays & Fees"}</a></li>
          <li><a href="${prefix}/insights/corporate-surplus-investing-50000-passive-income-rules">${isFr ? "Surplus en société SPCC : équilibrer croissance, impôt passif et liquidité" : "Corporate Surplus Investing: Balancing Growth, Passive Tax & Liquidity"}</a></li>
          <li><a href="${prefix}/ontario">${isFr ? "Ontario : Impôts, homologation & placements" : "Ontario Wealth & Tax-Sheltered Investing Hub"}</a></li>
          <li><a href="${prefix}/calculators/amt">${isFr ? "Calculateur d'Impôt Minimum de Remplacement (IMR)" : "Alternative Minimum Tax (AMT) Calculator Canada"}</a></li>
          <li><a href="${prefix}/costly-blindspots">${isFr ? "Pièges financiers coûteux au Canada" : "Costly Canadian Money Blindspots"}</a></li>
        </ul>
      </section>
    `;
  }

  if (basePath === "/education" || basePath === "/insights") {
    const items = basePath === "/education" ? guides : insights;
    return `
      <section>
        <h2>${isFr ? "Tous les articles publiés" : "Published Guides & Analysis"}</h2>
        <ul>
          ${items
            .map((a) => {
              const title = isFr ? ARTICLE_FR_SEO[a.slug]?.title || a.title : a.title;
              const desc = isFr ? ARTICLE_FR_SEO[a.slug]?.description || a.description : a.description;
              return `<li><h3><a href="${prefix}${a.url}">${escapeHtml(title)}</a></h3><p>${escapeHtml(desc)}</p></li>`;
            })
            .join("\n          ")}
        </ul>
      </section>
    `;
  }

  if (basePath === "/how-i-help") {
    const topics = isFr ? howIHelpTopicsFr : howIHelpTopics;
    return `
      <section>
        <h2>${isFr ? "Les 7 questions financières essentielles" : "Seven Core Financial Questions"}</h2>
        ${topics
          .map(
            (t) => `
        <article>
          <h3>${escapeHtml(t.question)}</h3>
          <p>${escapeHtml(t.why)}</p>
          <ul>
            ${t.tradeoffs.map((tr) => `<li>${escapeHtml(tr)}</li>`).join("\n            ")}
          </ul>
          <p>${t.next.map((n) => `<a href="${escapeAttr(n.href)}">${escapeHtml(n.label)}</a>`).join(" | ")}</p>
        </article>`
          )
          .join("")}
      </section>
    `;
  }

  if (basePath === "/costly-blindspots") {
    return `
      <section>
        <h2>${isFr ? "Règles financières statutaires et subventions méconnues" : "Verified Statutory Blindspots & Unclaimed Benefits"}</h2>
        ${BLINDSPOTS_DATA.map(
          (item) => `
        <article id="${escapeAttr(item.id)}">
          <h3>${escapeHtml(isFr ? item.titleFr : item.titleEn)}</h3>
          <p><strong>${escapeHtml(isFr ? item.costStakeFr : item.costStakeEn)}</strong></p>
          <p>${escapeHtml(isFr ? item.summaryFr : item.summaryEn)}</p>
          <p><strong>${isFr ? "Démarche :" : "Action:"}</strong> ${escapeHtml(isFr ? item.actionFr : item.actionEn)}</p>
        </article>`
        ).join("")}
      </section>
    `;
  }

  if (basePath === "/what-changed") {
    return `
      <section>
        <h2>${isFr ? "Mises à jour réglementaires et économiques 2026" : "Verified Regulatory & CRA Rule Updates (2026)"}</h2>
        ${RULE_CHANGES.map(
          (u) => `
        <article id="${escapeAttr(u.id)}">
          <h3>${escapeHtml(isFr ? u.titleFr : u.titleEn)}</h3>
          <p>${escapeHtml(isFr ? u.summaryFr : u.summaryEn)}</p>
          <p><strong>${isFr ? "Impact :" : "Practical Impact:"}</strong> ${escapeHtml(isFr ? u.ahmedAnalysisFr : u.ahmedAnalysisEn)}</p>
          <p><a href="${escapeAttr(u.officialSource.url)}">${escapeHtml(u.officialSource.label)}</a></p>
        </article>`
        ).join("")}
      </section>
    `;
  }

  if (basePath === "/about") {
    return `
      <section>
        <h2>${isFr ? "Parcours et indépendance professionnelle" : "Independent Financial Education Across Canada"}</h2>
        <p>${
          isFr
            ? "Ahmed Bello aide les familles, propriétaires d'entreprises (SPCC), professionnels de la santé et nouveaux arrivants à travers le Canada — depuis Dieppe (Nouveau-Brunswick) — à structurer leurs comptes enregistrés (CELI, REER, CELIAPP, REEE, REEI), leur gestion de dette et leur protection du revenu."
            : "Based in Dieppe, New Brunswick, Ahmed Bello helps Canadian households, CCPC business owners, healthcare professionals, and newcomers build tax-efficient registered account strategies (TFSA, RRSP, FHSA, RESP, RDSP) and practical family income protection."
        }</p>
        <ul>
          <li><a href="${prefix}/how-i-help">${isFr ? "Méthodologie et 7 questions clés" : "How I Help: 7 Core Decisions"}</a></li>
          <li><a href="${prefix}/education">${isFr ? "Bibliothèque de guides canadiens" : "Canadian Education Library"}</a></li>
          <li><a href="${prefix}/disclosures">${isFr ? "Divulgations et cadre réglementaire" : "Regulatory Disclosures & Scope"}</a></li>
        </ul>
      </section>
    `;
  }

  if (basePath === "/contact") {
    return `
      <section>
        <h2>${isFr ? "Coordonnées directes de la pratique" : "Direct Practice Contact Channels"}</h2>
        <ul>
          <li><strong>${isFr ? "Courriel :" : "Email:"}</strong> <a href="mailto:${escapeAttr(siteConfig.publicEmail)}">${escapeHtml(siteConfig.publicEmail)}</a></li>
          <li><strong>${isFr ? "Téléphone direct :" : "Direct Telephone:"}</strong> ${escapeHtml(siteConfig.publicPhone)}</li>
          <li><strong>${isFr ? "Secteur :" : "Location:"}</strong> ${isFr ? "Dieppe, Nouveau-Brunswick, Canada" : "Dieppe, New Brunswick, Canada"}</li>
          <li><a href="${escapeAttr(siteConfig.schedulingUrl)}">${escapeHtml(getCtaLabel(isFr))}</a></li>
        </ul>
      </section>
    `;
  }

  if (basePath === "/careers") {
    return `
      <section>
        <h2>${isFr ? "Préparation PQAP / LLQP et mentorat de pratique" : "Provincial LLQP Licensing & Independent Practice Mentorship"}</h2>
        <p>${
          isFr
            ? "Accompagnement structuré pour les candidats qui souhaitent préparer l'examen provincial du PQAP (LLQP), co-analyser des dossiers réels (CELI, REER, CELIAPP, assurance) et bâtir une pratique financière indépendante au Canada."
            : "Structured mentorship for aspiring Canadian financial professionals preparing for provincial LLQP licensing, case co-planning across registered accounts and income protection, and independent client practice management."
        }</p>
        <ul>
          <li>${isFr ? "Orientation complète sur le parcours réglementaire provincial (PQAP / LLQP)" : "End-to-end provincial LLQP examination preparation and licensing roadmap"}</li>
          <li>${isFr ? "Co-planification pratique : analyse de bilan familial, besoins d'assurance et comptes enregistrés" : "Live case co-planning on household protection, TFSA/RRSP/FHSA integration, and corporate solutions"}</li>
          <li>${isFr ? "Normes déontologiques canadiennes axées sur l'éducation financière" : "Education-first Canadian compliance and transparent practice standards"}</li>
        </ul>
        <p><a href="${prefix}/contact?topic=mentorship">${isFr ? "Poser une question sur le parcours" : "Send a Career or Mentorship Enquiry"}</a></p>
      </section>
    `;
  }

  if (basePath === "/calculators/amt") {
    const amtFaqs = isFr
      ? [
          {
            question: "Qu'est-ce que l'impôt minimum de remplacement (IMR) au Canada ?",
            answer: "L'impôt minimum de remplacement (IMR), prévu aux articles 127.5 à 127.55 de la Loi de l'impôt sur le revenu, est un calcul fiscal parallèle au régime d'imposition ordinaire. Le contribuable paie le montant le plus élevé des deux régimes.",
          },
          {
            question: "Quels changements majeurs les lois C-59 et C-69 ont-elles apportés à l'IMR ?",
            answer: "Le taux fédéral fixe est passé de 15 % à 20,5 %, l'exemption de base est indexée au 4e palier fédéral (173 205 $ en 2024, 177 882 $ en 2025, 181 440 $ en 2026) et l'inclusion des gains en capital est de 100 %, avec un crédit de dons à 80 % (C-69).",
          },
          {
            question: "Puis-je récupérer l'IMR payé au cours des années d'imposition futures ?",
            answer: "Oui. En vertu de l'article 120.2 de la LIR, l'IMR fédéral payé constitue un crédit reportable sur les 7 années d'imposition subséquentes lorsque votre impôt régulier dépasse votre IMR.",
          },
          {
            question: "Pourquoi ce simulateur n'inclut-il pas l'IMR provincial ?",
            answer: "La plupart des provinces ajoutent une quote-part de l'IMR fédéral (environ 33,67 % en Ontario ou 33,7 % en Colombie-Britannique), tandis que le Québec applique ses propres barèmes. Ce simulateur modélise le calcul fédéral officiel.",
          },
          {
            question: "Comment la planification financière peut-elle atténuer ou éviter l'IMR ?",
            answer: "Échelonnez les gains en capital sur plusieurs années, utilisez des réserves pour gains en capital (art. 40(1)a)(iii)), coordonnez les dons avec des années à revenu ordinaire élevé ou utilisez les déductions REER.",
          },
        ]
      : [
          {
            question: "What is the Alternative Minimum Tax (AMT) in Canada?",
            answer: "The Alternative Minimum Tax (AMT), codified under Sections 127.5 to 127.55 of the Income Tax Act, is a parallel tax system that runs alongside regular Canadian Part I tax. Taxpayers pay whichever amount is higher.",
          },
          {
            question: "What major changes took effect under Bills C-59 and C-69?",
            answer: "Bill C-59 raised the federal AMT rate from 15.0% to 20.5%, indexed the basic exemption to the 4th federal bracket ($173,205 in 2024, $177,882 in 2025, $181,440 in 2026), and lifted capital gains inclusion to 100%, while Bill C-69 preserved 80% charitable donation tax credits.",
          },
          {
            question: "Can I recover the AMT I pay in future tax years?",
            answer: "Yes. Under Section 120.2 of the Income Tax Act, federal AMT paid generates a carry-forward credit deductible against excess regular federal Part I tax over the next 7 taxation years.",
          },
          {
            question: "Why doesn't this calculator include provincial AMT?",
            answer: "Most provinces apply an additional percentage of federal AMT (such as ~33.67% in Ontario and ~33.7% in BC), while Quebec runs a separate schedule. This tool models the official CRA federal formula.",
          },
          {
            question: "How can tax planning help prevent or mitigate AMT exposure?",
            answer: "Multi-year capital gains staging, capital gains reserves under Section 40(1)(a)(iii), pairing charitable gifts with higher ordinary income years, and RRSP deductions can materially reduce AMT triggers.",
          },
        ];
    return `
      <section>
        <h2>${isFr ? "Paramètres fédéraux de l'IMR (2024–2026)" : "Federal AMT Statutory Parameters (2024–2026)"}</h2>
        <p>${
          isFr
            ? "Modélise la formule fédérale officielle issue des projets de loi C-59 et C-69 : taux de 20,5 %, exemption indexée à 181 440 $ (2026), inclusion des gains en capital à 100 % et récupération sur 7 ans en vertu de l'art. 120.2 LIR."
            : "Models the official federal Income Tax Act formula enacted via Bills C-59 and C-69: 20.5% minimum rate, $181,440 indexed 2026 exemption, 100% AMT capital gains inclusion, 80% charitable credit allowance, and 7-year recovery under Section 120.2."
        }</p>
        <p><a href="${prefix}/education/canadian-alternative-minimum-tax-amt-high-earners-guide">${isFr ? "Lire le guide complet sur l'IMR au Canada →" : "Read the complete Canadian AMT guide →"}</a></p>
      </section>
      <section id="faqs">
        <h2>${isFr ? "Questions fréquentes sur l'IMR" : "Frequently Asked Questions on Canadian AMT"}</h2>
        ${amtFaqs
          .map(
            (faq) => `
        <div>
          <h3>${escapeHtml(faq.question)}</h3>
          <p>${escapeHtml(faq.answer)}</p>
        </div>`
          )
          .join("")}
      </section>
    `;
  }

  if (basePath === "/calculators" || basePath.startsWith("/calculators/")) {
    return `
      <section>
        <h2>${isFr ? "Outils de planification canadiens" : "Canadian Planning Simulators"}</h2>
        <p>${
          isFr
            ? "Basé sur les chiffres officiels publiés par l'ARC : plafond CELI 7 000 $ (7 500 $ en 2027), plafond REER 33 810 $ (35 390 $ en 2027), plafond annuel CELIAPP 8 000 $ (40 000 $ à vie), taux directeur BdC à 2,75 % (préférentiel 4,95 %), exemption de base de l'IMR de 181 440 $ (2026) à 20,5 %."
            : "Based on published CRA & Bank of Canada figures: $7,000 TFSA annual limit ($7,500 for 2027), $33,810 RRSP ceiling ($35,390 for 2027), $8,000 FHSA annual / $40,000 lifetime cap, 2.75% BoC policy rate (4.95% prime), and 20.5% federal AMT above the $181,440 2026 exemption."
        }</p>
        <ul>
          <li><a href="${prefix}/calculators/newcomer-runway">${isFr ? "Planificateur de réserve de 1re année" : "Newcomer First-Year Cash Runway Simulator"}</a></li>
          <li><a href="${prefix}/calculators/mortgage-renewal">${isFr ? "Simulateur de renouvellement hypothécaire" : "Mortgage Renewal Shock Analyzer"}</a></li>
          <li><a href="${prefix}/calculators/tfsa-vs-rrsp">${isFr ? "Comparateur fiscal CELI vs REER" : "TFSA vs. RRSP Tax Arbitrage Calculator"}</a></li>
          <li><a href="${prefix}/calculators/ccpc-passive-income">${isFr ? "Analyseur de revenus passifs SPCC (seuil 50 k$)" : "CCPC $50k Passive Income Limit Analyzer"}</a></li>
          <li><a href="${prefix}/calculators/amt">${isFr ? "Calculateur fédéral d'IMR (2024–2026)" : "Federal Alternative Minimum Tax (AMT) Calculator"}</a></li>
        </ul>
      </section>
    `;
  }

  if (basePath === "/investing/islamic-equity") {
    return `
      <section>
        <h2>${isFr ? "Double filtre de conformité AAOIFI" : "Two-Tier AAOIFI Screening Methodology"}</h2>
        <p>${
          isFr
            ? "Exclusions sectorielles strictes (banques conventionnelles à intérêt/Riba, alcool, porc, jeux de hasard, tabac, armement) et limites de bilan comptable (dette totale / actif < 33,33 %, liquidités à intérêt / actif < 33,33 %, revenus accessoires < 5 % avec purification)."
            : "Strict business sector exclusions (interest banking/Riba, alcohol, pork, gambling, tobacco, weapons) and quantitative balance-sheet thresholds (total debt / total assets < 33.33%, interest-bearing cash & securities / assets < 33.33%, non-permissible revenue < 5% with quarterly purification)."
        }</p>
        <p>${
          isFr
            ? "Admissible dans vos comptes enregistrés canadiens : CELI, REER, CELIAPP, REEE et sociétés par actions (SPCC), avec comparaison par rapport à l'indice MSCI ACWI Islamic Index."
            : "Eligible inside Canadian registered accounts: TFSA, RRSP, FHSA, RESP, and corporate CCPC holding structures, benchmarked against the MSCI ACWI Islamic Index."
        }</p>
        <ul>
          <li><a href="${prefix}/education/halal-tfsa-rrsp-fhsa-investing-canada">${isFr ? "Investir sans intérêt (Halal) dans vos comptes CELI, REER et CELIAPP" : "Halal Investing Inside Canadian TFSA, RRSP & FHSA Accounts"}</a></li>
          <li><a href="${prefix}/calculators?tab=tfsa-rrsp">${isFr ? "Comparer croissance enregistrée vs imposable" : "Compare Tax-Sheltered vs. Taxable Growth"}</a></li>
        </ul>
      </section>
    `;
  }

  if (basePath === "/atlantic-canada") {
    return `
      <section>
        <h2>${isFr ? "Quatre règles provinciales du Nouveau-Brunswick, Nouvelle-Écosse et Atlantique" : "Four Atlantic Canada Rules That Change Household Math"}</h2>
        <ul>
          <li><strong>${isFr ? "Nouveau-Brunswick (Dieppe / Moncton) :" : "New Brunswick Property Transfer Tax:"}</strong> ${isFr ? "Droit provincial de transfert immobilier de 1,0 % sans exemption générale pour premier acheteur." : "1.0% provincial Real Property Transfer Tax with no general first-time buyer rebate."}</li>
          <li><strong>${isFr ? "Impôt des sociétés (SPCC) N.-B. & Nouvelle-Écosse :" : "NB & Nova Scotia CCPC Corporate Tax:"}</strong> ${isFr ? "11,5 % combinés au N.-B. (2,5 % jusqu'à 500 k$) et plafond unique de 700 000 $ en Nouvelle-Écosse (10,5 % <= 500 k$ / 16,5 % 500 k$–700 k$), face à 52,67 % sur les revenus passifs en N.-É." : "11.5% combined in NB up to $500k and Nova Scotia's unique $700,000 limit (10.5% <=$500k; 16.5% $500k–$700k), vs. 52.67% passive corporate tax in NS."}</li>
          <li><strong>${isFr ? "Frais d'homologation :" : "Estate Probate Fees:"}</strong> ${isFr ? "0,5 % au Nouveau-Brunswick (5 $ par 1 000 $ > 20 000 $) contre ~1,695 % en Nouvelle-Écosse (> 100 000 $)." : "~0.5% in New Brunswick ($5 per $1,000 over $20,000) vs. ~1.695% in Nova Scotia (over $100,000)."}</li>
          <li><strong>${isFr ? "Nouvelle-Écosse & PICA :" : "Nova Scotia Personal Tax & AIP:"}</strong> ${isFr ? "Palier de 21,0 % en N.-É. dès 157 124 $ (54,00 % combinés), TVH à 14 % et réserves PICA réalistes à Moncton ou Halifax." : "Nova Scotia hits its 21.0% top bracket at $157,124 (54.00% combined), levies 14% HST, and requires realistic 90-day settlement reserves."}</li>
        </ul>
      </section>
      <section>
        <h2>${isFr ? "Guides spécialisés pour l'Atlantique" : "Targeted Regional & Investment Guides"}</h2>
        <ul>
          <li><a href="${prefix}/insights/after-tax-investing-tfsa-rrsp-vs-taxable-gic-yield">${isFr ? "Placements après impôt au Canada : pourquoi les CPG imposables perdent la moitié du rendement" : "After-Tax Investing in Canada: Why Taxable GICs Lose Half Their Yield"}</a></li>
          <li><a href="${prefix}/insights/probate-free-investing-named-beneficiaries-canada">${isFr ? "Investir sans homologation : réduire les frais et délais grâce aux bénéficiaires" : "Probate-Free Investing: How Beneficiary Structure Cuts Estate Delays & Fees"}</a></li>
          <li><a href="${prefix}/insights/corporate-surplus-investing-50000-passive-income-rules">${isFr ? "Surplus en société SPCC : équilibrer croissance, impôt passif et liquidité" : "Corporate Surplus Investing: Balancing Growth, Passive Tax & Liquidity"}</a></li>
          <li><a href="${prefix}/education/dieppe-moncton-first-time-homebuyer-fhsa-nb-rebates">${isFr ? "Premier achat immobilier à Dieppe et Moncton (CELIAPP, RAP et taxe de 1 %)" : "First-Time Homebuyer Strategy in Dieppe, Moncton & Atlantic Canada"}</a></li>
        </ul>
      </section>
    `;
  }

  if (basePath === "/ontario") {
    return `
      <section>
        <h2>${isFr ? "Quatre règles ontariennes qui changent le rendement net des placements" : "Four Ontario Rules That Decide Investment Net Returns"}</h2>
        <ul>
          <li><strong>${isFr ? "Surtaxe ontarienne (jusqu'à 53,53 %) :" : "Ontario Surtax Brackets (Up to 53.53%):"}</strong> ${isFr ? "Les surtaxes de 20 % (> 5 818 $) et 36 % (> 7 446 $) réduisent de moitié le rendement des CPG non enregistrés comparé au CELI (7 500 $ en 2027), CELIAPP et REER." : "20% and 36% provincial surtaxes push combined interest tax to 43%–53.53% (> $258,482), cutting taxable 4.5% GIC returns to ~2.09% unless sheltered in TFSA, FHSA, or RRSP."}</li>
          <li><strong>${isFr ? "Impôt sur l'administration successorale (1,5 %) :" : "Ontario Estate Administration Tax (1.5% Probate):"}</strong> ${isFr ? "0 $ sur les premiers 50 000 $ et 15 $ par 1 000 $ au-delà, évitables par désignation valide de bénéficiaires (titulaire remplaçant CELI, REER, assurances, fonds distincts)." : "$0 on first $50,000 and $15 per $1,000 above $50,000 ($14,250 on a $1M probated estate), bypassed via valid beneficiary designations and segregated funds."}</li>
          <li><strong>${isFr ? "SPCC Ontario (11,2 % actif vs 50,17 % passif) :" : "Ontario CCPC Tax (11.2% Active vs. 50.17% Passive):"}</strong> ${isFr ? "Le taux PME combiné est passé à 11,2 % le 1er juillet 2026 alors que les placements passifs subissent 50,17 % et érodent la DPE dès 50 000 $." : "Combined SBD rate dropped to 11.2% effective July 1, 2026, while passive corporate investment returns face 50.17% initial tax plus the $50k AAII SBD grind."}</li>
          <li><strong>${isFr ? "Premier achat immobilier Ontario & Toronto :" : "Ontario & Toronto First-Home Stacking:"}</strong> ${isFr ? "Cumulez CELIAPP (40 k$), RAP (60 k$), rabais ON (4 000 $) et Toronto (4 475 $). Délai de 10 jours sur le neuf reporté au 1er janv. 2028 (Règl. 343/26)." : "Stack $40k FHSA + $60k HBP + up to $4,000 Ontario LTT rebate ($8,475 total in Toronto); freehold 10-day cooling-off deferred to Jan 1, 2028 (O. Reg 343/26)."}</li>
        </ul>
      </section>
      <section>
        <h2>${isFr ? "Guides essentiels pour les épargnants et dirigeants de l'Ontario" : "Core Investment & Tax Guides"}</h2>
        <ul>
          <li><a href="${prefix}/insights/after-tax-investing-tfsa-rrsp-vs-taxable-gic-yield">${isFr ? "Placements après impôt au Canada : pourquoi les CPG imposables perdent la moitié du rendement" : "After-Tax Investing in Canada: Why Taxable GICs Lose Half Their Yield"}</a></li>
          <li><a href="${prefix}/insights/probate-free-investing-named-beneficiaries-canada">${isFr ? "Investir sans homologation : réduire les frais et délais grâce aux bénéficiaires" : "Probate-Free Investing: How Beneficiary Structure Cuts Estate Delays & Fees"}</a></li>
          <li><a href="${prefix}/insights/corporate-surplus-investing-50000-passive-income-rules">${isFr ? "Surplus en société SPCC : équilibrer croissance, impôt passif et liquidité" : "Corporate Surplus Investing: Balancing Growth, Passive Tax & Liquidity"}</a></li>
          <li><a href="${prefix}/education/fhsa-vs-hbp-first-time-home-buyer-stacking">${isFr ? "Jusqu'à 100 000 $ pour une maison : cumuler CELIAPP et RAP" : "Stacking FHSA ($40k) + RRSP HBP ($60k) for Your First Home"}</a></li>
        </ul>
      </section>
    `;
  }

  if (basePath.startsWith("/for/")) {
    return `
      <section>
        <h2>${isFr ? "Guides essentiels recommandés" : "Essential Guides & Tools for Your Situation"}</h2>
        <ul>
          ${guides
            .slice(0, 6)
            .map(
              (a) =>
                `<li><a href="${prefix}${a.url}">${escapeHtml(isFr ? ARTICLE_FR_SEO[a.slug]?.title || a.title : a.title)}</a></li>`
            )
            .join("\n          ")}
        </ul>
      </section>
    `;
  }

  if (basePath === "/disclosures" || basePath === "/standards" || basePath === "/privacy" || basePath === "/terms") {
    const legalMap = isFr
      ? {
          "/disclosures": disclosuresDataFr,
          "/standards": standardsDataFr,
          "/privacy": privacyDataFr,
          "/terms": termsDataFr,
        }
      : {
          "/disclosures": disclosuresData,
          "/standards": standardsData,
          "/privacy": privacyData,
          "/terms": termsData,
        };
    const legal = legalMap[basePath];
    if (legal) {
      return `
        <section>
          <p>${escapeHtml(legal.lede)}</p>
          ${legal.sections
            .slice(0, 4)
            .map(
              (s) =>
                `<h2>${escapeHtml(s.title)}</h2>${s.content.slice(0, 2).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}`
            )
            .join("")}
        </section>
      `;
    }
  }

  return "";
}

// Dynamically build English + French article routes with full localized SEO
const dynamicArticleRoutes = [];

for (const art of articles) {
  const enUrl = art.url;
  const enTitle = formatStrictTitle(art.seoTitle || art.title);
  const frSeo = ARTICLE_FR_SEO[art.slug];
  const frTitle = formatStrictTitle(frSeo?.seoTitle || art.seoTitle || art.title);

  dynamicArticleRoutes.push({
    path: enUrl,
    basePath: enUrl,
    title: enTitle,
    description: art.description,
    lang: "en-CA",
    ogType: "article",
    heading: art.title,
    summary: art.problem,
    faqs: art.faqs,
    article: art,
    noIndex: false,
  });

  const isFrTranslated = isFrenchArticleTranslated(art.slug);
  const frArt = isFrTranslated ? localizeArticle(art, true) : art;
  dynamicArticleRoutes.push({
    path: `/fr${enUrl}`,
    basePath: enUrl,
    title: frTitle,
    description: frSeo?.description || frArt.description,
    lang: "fr-CA",
    ogType: "article",
    heading: frSeo?.title || frArt.title,
    summary: frSeo?.description || frArt.description,
    faqs: frArt.faqs,
    article: frArt,
    noIndex: !isFrTranslated,
    robotsDirective: isFrTranslated ? undefined : "noindex, follow",
    canonicalOverride: isFrTranslated ? undefined : `${SITE_URL}${enUrl}`,
  });
}

const allRoutes = [...CORE_ROUTES_SEO, ...dynamicArticleRoutes];

function renderRouteHtml(r) {
  const isFrench = r.lang === "fr-CA" || r.path.startsWith("/fr");
  const basePath = r.basePath || getBasePath(r.path);
  const altPath = isFrench ? basePath : basePath === "/" ? "/fr" : `/fr${basePath}`;
  const { enUrl, frUrl, canonicalUrl } = getLanguageUrls(r.path);
  const effectiveCanonicalUrl = r.canonicalOverride || canonicalUrl;
  const hasFrAlt = hasTranslatedFrenchAlternate(r.path);
  const ogImageUrl = getOgImageForPath(r.path, SITE_URL);
  const robotsValue = r.robotsDirective
    ? r.robotsDirective
    : r.noIndex
    ? "noindex, nofollow, noarchive"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  const roleLabel = isFrench
    ? "Ahmed Bello &bull; Professionnel en solutions financières agréé"
    : "Ahmed Bello &bull; Licensed Financial Solutions Professional";
  const ctaLabel = getCtaLabel(isFrench);
  const contactHeading = isFrench
    ? "Contact et demandes directes"
    : "Contact & Direct Practice Enquiries";
  const profLabel = isFrench ? "Professionnel :" : "Professional:";
  const profValue = isFrench
    ? "Ahmed Bello, professionnel en solutions financières agréé"
    : "Ahmed Bello, Licensed Financial Solutions Professional";
  const licensingLabel = isFrench ? "Pratique :" : "Practice:";
  const licensingValue = isFrench
    ? "Pratique indépendante &bull; Dieppe (N.-B.), Canada"
    : "Independent Practice &bull; Dieppe, NB, Canada";
  const telLabel = isFrench ? "Téléphone direct :" : "Direct Telephone:";
  const emailLabel = isFrench ? "Courriel :" : "Email:";
  const footerNote = isFrench
    ? "Ressource éducative pour les résidents canadiens."
    : "Educational practice resource for Canadian residents.";

  const frBannerHtml =
    r.article && isFrench && !isFrenchArticleTranslated(r.article.slug)
      ? `<div style="margin-bottom:1.25rem;padding:0.9rem 1rem;background:#fcfaf5;border:1px solid #d6cebd;font-size:0.92rem;color:#46423a;">
          <strong>Note linguistique :</strong> le corps technique détaillé de ce guide est actuellement publié en anglais.
          <a href="${escapeAttr(r.article.url)}" style="color:#2e4a3b;text-decoration:underline;font-weight:600;">Lire la version anglaise originale &rarr;</a>
        </div>`
      : "";

  const mainBodyHtml = r.article
    ? `${frBannerHtml}${renderArticleBody(r.article, isFrench)}`
    : `<p>${escapeHtml(r.summary !== r.description ? r.summary : r.description)}</p>${renderCoreBody(r, isFrench)}`;

  const semanticBody = `
    <div style="max-width:860px;margin:2rem auto;padding:1.5rem;font-family:Georgia,serif;color:#1c1b18;line-height:1.65;">
      ${renderSiteNav(isFrench, altPath)}
      <header style="border-bottom:1px solid #d6cebd;padding-bottom:1rem;margin-bottom:1.5rem;">
        <p style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.1em;color:#75581f;font-weight:600;margin:0 0 0.5rem 0;">${roleLabel}</p>
        <h1 style="font-size:2rem;margin:0 0 0.5rem 0;color:#1c1b18;">${escapeHtml(r.heading)}</h1>
        <p style="font-size:1.05rem;color:#46423a;margin:0;">${escapeHtml(r.description)}</p>
      </header>
      <main>
        ${mainBodyHtml}
        <aside style="margin-top:2rem;padding:1rem;background:#fcfaf5;border:1px solid #d6cebd;border-radius:2px;">
          <h2 style="font-size:1.15rem;margin-top:0;">${contactHeading}</h2>
          <p><strong>${profLabel}</strong> ${profValue} &middot; <strong>${licensingLabel}</strong> ${licensingValue}</p>
          <p><strong>${telLabel}</strong> ${escapeHtml(siteConfig.publicPhone)} &middot; <strong>${emailLabel}</strong> ${escapeHtml(siteConfig.publicEmail)}</p>
          <p><a href="${escapeAttr(siteConfig.schedulingUrl)}">${escapeHtml(ctaLabel)}</a></p>
        </aside>
      </main>
      <footer style="margin-top:2rem;padding-top:1rem;border-top:1px solid #d6cebd;font-size:0.8rem;color:#625d52;">
        <p>&copy; ${new Date().getFullYear()} Ahmed Bello. ${footerNote}</p>
      </footer>
    </div>
  `;

  // Build unified Schema.org JSON-LD graph for this specific route
  let collectionItems;
  if (basePath === "/education") {
    collectionItems = articles
      .filter((a) => a.kind === "guide")
      .map((a) => ({
        name: isFrench ? ARTICLE_FR_SEO[a.slug]?.title || a.title : a.title,
        url: `${isFrench ? "/fr" : ""}${a.url}`,
      }));
  } else if (basePath === "/insights") {
    collectionItems = articles
      .filter((a) => a.kind === "insight")
      .map((a) => ({
        name: isFrench ? ARTICLE_FR_SEO[a.slug]?.title || a.title : a.title,
        url: `${isFrench ? "/fr" : ""}${a.url}`,
      }));
  } else if (basePath === "/costly-blindspots") {
    collectionItems = BLINDSPOTS_DATA.map((item) => ({
      name: isFrench ? item.titleFr : item.titleEn,
      description: isFrench ? item.summaryFr : item.summaryEn,
      url: `${isFrench ? "/fr" : ""}/costly-blindspots#${item.id}`,
    }));
  } else if (basePath === "/atlantic-canada") {
    r.faqs = isFrench
      ? [
          {
            question: "Les acheteurs d'une première maison au Nouveau-Brunswick ont-ils droit à une exemption de droits de mutation ?",
            answer: "Non. Le Nouveau-Brunswick perçoit un impôt provincial sur le transfert de biens réels de 1,0 % sans remboursement provincial général pour les premiers acheteurs.",
          },
          {
            question: "Comment l'impôt des particuliers et des sociétés en Nouvelle-Écosse affecte-t-il vos placements en 2026 ?",
            answer: "En Nouvelle-Écosse, le palier provincial supérieur de 21,0 % débute à 157 124 $ (54,00 % combinés), tandis que le taux PME de 1,5 % s'étend jusqu'à 700 000 $ (10,5 % / 16,5 %) contre 52,67 % sur les revenus passifs.",
          },
        ]
      : [
          {
            question: "Do first-time home buyers in Dieppe, Moncton, or New Brunswick receive a transfer tax rebate?",
            answer: "No. New Brunswick charges a 1.0% provincial Real Property Transfer Tax with no general first-time buyer exemption.",
          },
          {
            question: "How do Nova Scotia tax brackets and the $700,000 CCPC limit change investing decisions?",
            answer: "Nova Scotia's 21.0% personal bracket starts at $157,124 (54.00% combined top rate), while its 1.5% CCPC small business rate spans $700,000 (10.5% <=$500k; 16.5% $500k–$700k) vs. 52.67% initial tax on corporate passive returns.",
          },
        ];
  } else if (basePath === "/ontario") {
    r.faqs = isFrench
      ? [
          {
            question: "Pourquoi la surtaxe de l'Ontario rend-elle les CPG non enregistrés moins rentables ?",
            answer: "Avec les surtaxes de 20 % et 36 %, le taux marginal maximal en Ontario atteint 53,53 % (> 258 482 $), réduisant un CPG imposable de 4,50 % à ~2,09 % net.",
          },
          {
            question: "Quel est le montant de l'impôt sur l'administration successorale (homologation) en Ontario ?",
            answer: "L'Ontario exonère les premiers 50 000 $ et prélève 15 $ par tranche de 1 000 $ (1,5 %) au-delà de 50 000 $, évitables via bénéficiaires directs (CELI, REER, assurances, fonds distincts).",
          },
        ]
      : [
          {
            question: "Why does Ontario's provincial surtax punish non-registered GICs and interest savings?",
            answer: "Ontario's 20% and 36% surtaxes push combined ordinary interest tax to 53.53% above $258,482, reducing a 4.50% taxable GIC to ~2.09% after tax compared to TFSA, FHSA, and RRSP accounts.",
          },
          {
            question: "How much does Ontario Estate Administration Tax (probate) cost on investment accounts?",
            answer: "Ontario exempts the first $50,000 and assesses $15 per $1,000 (1.5%) above $50,000. Naming valid beneficiaries on TFSA, RRSP, life insurance, and segregated funds bypasses probate.",
          },
        ];
  } else if (basePath === "/calculators/amt") {
    r.faqs = isFrench
      ? [
          {
            question: "Qu'est-ce que l'impôt minimum de remplacement (IMR) au Canada ?",
            answer: "L'impôt minimum de remplacement (IMR), prévu aux articles 127.5 à 127.55 de la Loi de l'impôt sur le revenu, est un calcul fiscal parallèle au régime d'imposition ordinaire.",
          },
          {
            question: "Quels changements majeurs les lois C-59 et C-69 ont-elles apportés à l'IMR ?",
            answer: "Le taux fédéral fixe est passé à 20,5 %, l'exemption de base est indexée (181 440 $ en 2026) et l'inclusion des gains en capital est de 100 % sous l'IMR, avec crédit de dons à 80 %.",
          },
          {
            question: "Puis-je récupérer l'IMR payé au cours des années d'imposition futures ?",
            answer: "Oui. En vertu de l'article 120.2 de la LIR, l'IMR fédéral payé constitue un crédit reportable sur les 7 années d'imposition subséquentes.",
          },
          {
            question: "Pourquoi ce simulateur n'inclut-il pas l'IMR provincial ?",
            answer: "La plupart des provinces ajoutent une quote-part de l'IMR fédéral (environ 33,67 % en Ontario ou 33,7 % en C.-B.), tandis que le Québec applique ses propres barèmes. Ce calculateur modélise la formule fédérale officielle.",
          },
          {
            question: "Comment la planification financière peut-elle atténuer ou éviter l'IMR ?",
            answer: "Échelonnez les gains en capital sur plusieurs années, utilisez des réserves pour gains en capital (art. 40(1)a)(iii)) et coordonnez les dons avec des revenus ordinaires élevés.",
          },
        ]
      : [
          {
            question: "What is the Alternative Minimum Tax (AMT) in Canada?",
            answer: "The Alternative Minimum Tax (AMT), codified under Sections 127.5 to 127.55 of the Income Tax Act, is a parallel tax system that runs alongside regular Canadian Part I tax. Taxpayers pay whichever amount is higher.",
          },
          {
            question: "What major changes took effect under Bills C-59 and C-69?",
            answer: "Bill C-59 raised the federal AMT rate from 15.0% to 20.5%, indexed the basic exemption ($181,440 in 2026), and set AMT capital gains inclusion to 100%, while Bill C-69 restored 80% charitable donation tax credits.",
          },
          {
            question: "Can I recover the AMT I pay in future tax years?",
            answer: "Yes. Under Section 120.2 of the Income Tax Act, federal AMT paid can be carried forward for up to 7 subsequent taxation years to offset regular Part I tax exceeding AMT.",
          },
          {
            question: "Why doesn't this calculator include provincial AMT?",
            answer: "Most provinces add a share of federal AMT (such as ~33.67% in Ontario and ~33.7% in BC), while Quebec runs its own schedule. This calculator models the official CRA federal formula.",
          },
          {
            question: "How can tax planning help prevent or mitigate AMT exposure?",
            answer: "Staging capital gains across calendar years, claiming Section 40(1)(a)(iii) reserves, timing major donations, and maximizing RRSP deductions help reduce AMT exposure.",
          },
        ];
  }

  const routeJsonLd = buildRouteJsonLd({
    pathname: r.path,
    title: r.title,
    description: r.description,
    heading: r.heading,
    isFr: isFrench,
    noIndex: Boolean(r.noIndex),
    article: r.article,
    faqs: r.faqs,
    collectionItems,
  });

  let html = template;

  html = html.replace(/<html\s+lang="[^"]*"/i, `<html lang="${r.lang}"`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(r.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="description" content="${escapeAttr(r.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="robots" content="${robotsValue}" />`
  );
  const canonicalTags = hasFrAlt
    ? `<link rel="canonical" href="${effectiveCanonicalUrl}" />\n    <link rel="alternate" hreflang="en-CA" href="${enUrl}" />\n    <link rel="alternate" hreflang="fr-CA" href="${frUrl}" />\n    <link rel="alternate" hreflang="x-default" href="${enUrl}" />`
    : `<link rel="canonical" href="${effectiveCanonicalUrl}" />\n    <link rel="alternate" hreflang="en-CA" href="${enUrl}" />\n    <link rel="alternate" hreflang="x-default" href="${enUrl}" />`;

  html = html.replace(
    /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/?>/i,
    canonicalTags
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:title" content="${escapeAttr(r.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:description" content="${escapeAttr(r.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:type" content="${r.ogType || "website"}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:url" content="${effectiveCanonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:locale" content="${isFrench ? "fr_CA" : "en_CA"}" />`
  );
  if (isFrench || hasFrAlt) {
    html = html.replace(
      /<meta\s+property="og:locale:alternate"\s+content="[\s\S]*?"\s*\/?>/i,
      `<meta property="og:locale:alternate" content="${isFrench ? "en_CA" : "fr_CA"}" />`
    );
  } else {
    html = html.replace(/<meta\s+property="og:locale:alternate"\s+content="[\s\S]*?"\s*\/?>\n?\s*/i, "");
  }
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:image" content="${ogImageUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:secure_url"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:image:secure_url" content="${ogImageUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeAttr(r.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(r.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(r.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:image" content="${ogImageUrl}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeAttr(r.title)}" />`
  );

  // Strip base index.html JSON-LD block before injecting clean single @graph JSON-LD + article dates
  html = html.replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "");

  let extraHead = "";
  const gscVerification = process.env.VITE_GSC_VERIFICATION?.trim();
  if (gscVerification) {
    extraHead += `\n    <meta name="google-site-verification" content="${escapeAttr(gscVerification)}" />`;
  }
  if (r.article) {
    extraHead += `\n    <meta property="article:published_time" content="${escapeAttr(r.article.datePublished || "2025-01-15T08:00:00-05:00")}" />`;
    extraHead += `\n    <meta property="article:modified_time" content="${escapeAttr(r.article.dateModified || "2026-11-05T09:00:00-05:00")}" />`;
  }
  extraHead += `\n    <script type="application/ld+json" data-prerender-jsonld="true">${escapeJsonLd(routeJsonLd)}</script>`;
  html = html.replace("</head>", `${extraHead}\n  </head>`);

  html = html.replace('<div id="root"></div>', `<div id="root">${semanticBody}</div>`);
  return html;
}

// Preserve untouched clean template shell before dist/index.html receives homepage fallback HTML
fs.writeFileSync(path.join(distDir, "_shell.html"), template, "utf-8");

let count = 0;
for (const r of allRoutes) {
  const html = renderRouteHtml(r);
  const targetDir = r.path === "/" ? distDir : path.join(distDir, r.path.replace(/^\//, ""));
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  fs.writeFileSync(path.join(targetDir, "index.html"), html, "utf-8");
  count++;
}

// Pre-render dedicated 404.html with clean noindex, nofollow & zero duplicate JSON-LD
let notFoundHtml = template
  .replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "")
  .replace(/<title>[\s\S]*?<\/title>/i, `<title>Page Not Found (404) | Ahmed Bello</title>`)
  .replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="description" content="The page you requested could not be found. Explore Canadian financial education guides or return to the homepage." />`
  )
  .replace(
    /<meta\s+name="robots"\s+content="[\s\S]*?"\s*\/?>/i,
    `<meta name="robots" content="noindex, nofollow, noarchive" />`
  )
  .replace(
    /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/?>/i,
    `<link rel="canonical" href="${SITE_URL}/404" />`
  )
  .replace(
    '<div id="root"></div>',
    `<div id="root">
      <main style="max-width:700px;margin:4rem auto;padding:2rem;font-family:Georgia,serif;text-align:center;color:#1c1b18;">
        <h1 style="font-size:2.5rem;margin-bottom:1rem;">Page Not Found (404)</h1>
        <p style="font-size:1.1rem;color:#46423a;margin-bottom:2rem;">The page you requested does not exist or may have moved.</p>
        <p><a href="/" style="color:#2e4a3b;text-decoration:underline;font-weight:600;">Return to Ahmed Bello Financial Education &rarr;</a></p>
      </main>
    </div>`
  );

fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf-8");

console.log(
  `[Static Pre-rendering Complete] Generated ${count} rich pre-rendered HTML routes and 404.html.`
);
