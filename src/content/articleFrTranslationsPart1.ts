import type { Article } from "./types.ts";

export type ArticleFrTranslation = Partial<
  Pick<
    Article,
    | "title"
    | "question"
    | "figuresAsOf"
    | "problem"
    | "overview"
    | "sections"
    | "checklist"
    | "faqs"
    | "example"
    | "misunderstandings"
    | "tradeoffs"
    | "questions"
    | "invitationAbout"
    | "tags"
  >
> & {
  sourceNotes?: string[];
};

export const ARTICLE_FR_TRANSLATIONS_PART_1: Record<string, ArticleFrTranslation> = {
  "tfsa-vs-rrsp": {
    title: "CELI vs REER : une décision au-delà de la déduction fiscale",
    question: "Dans quel compte devrais-je déposer mon prochain dollar, et que faut-il réellement comparer ?",
    figuresAsOf: "Année d'imposition 2026–2027, selon les données officielles de l'ARC",
    problem:
      "« Quel compte économise le plus d'impôt ? » est la première question que l'on pose, mais elle est incomplète. Les deux régimes vous imposent à des moments opposés et diffèrent par leur flexibilité, leurs règles de droits et leur impact sur vos prestations à la retraite.",
    overview: [
      "Le REER (Régime enregistré d'épargne-retraite) vous permet de déduire vos cotisations de votre revenu imposable afin de payer moins d'impôt aujourd'hui. Vos placements fructifient à l'abri de l'impôt annuel, puis les retraits s'ajoutent à votre revenu et sont imposés l'année où vous les effectuez.",
      "Le CELI (Compte d'épargne libre d'impôt) fonctionne en sens inverse. Vos cotisations ne sont pas déductibles, mais la croissance et les retraits ne sont jamais imposés et n'entrent pas dans le calcul de votre revenu. Malgré son nom, le CELI n'est pas limité aux comptes d'épargne : il peut détenir les mêmes placements que les autres comptes enregistrés.",
      "Chacun possède ses propres droits de cotisation. Les droits au CELI s'accumulent dès l'année de vos 18 ans (si vous résidez au Canada). Le plafond annuel est de 7 000 $ pour 2024, 2025 et 2026 (puis 7 500 $ au 1er janvier 2027), et tout retrait s'ajoute à vos droits le 1er janvier de l'année suivante. Les droits au REER équivalent généralement à 18 % du revenu gagné l'année précédente jusqu'au plafond annuel (33 810 $ pour 2026 ; 35 390 $ pour 2027), moins tout facteur d'équivalence, plus les droits inutilisés reportés."
    ],
    example: {
      title: "Même revenu avant impôt, taux d'imposition différent au retrait",
      intro:
        "Chiffres hypothétiques. Vous disposez de 5 000 $ de revenu avant impôt pour un horizon de 20 ans. Supposons un rendement annuel constant de 5 %, aucuns frais, un taux marginal de 30 % aujourd'hui et un dépôt au CELI du montant net après impôt de 3 500 $.",
      table: {
        head: ["Taux d'imposition au retrait", "REER après impôt", "CELI net"],
        rows: [
          ["20 %", "10 613 $", "9 287 $"],
          ["30 %", "9 287 $", "9 287 $"],
          ["40 %", "7 960 $", "9 287 $"],
        ],
      },
      notes: [
        "Dans ce scénario simplifié, le gagnant dépend uniquement de votre taux marginal à la retraite par rapport à aujourd'hui. À taux égal, les deux régimes donnent exactement le même résultat net.",
        "Les rendements réels fluctuent, et cet exemple ignore les plafonds de cotisation, la récupération des prestations (SV/SRG) ainsi que le calendrier de décaissement."
      ],
    },
    misunderstandings: [
      {
        myth: "Le REER élimine toujours l'impôt.",
        reality:
          "La déduction REER reporte l'impôt, elle ne le supprime pas. L'avantage net dépend de l'écart entre votre taux d'imposition au dépôt et celui au retrait."
      },
      {
        myth: "Le CELI est simplement un compte d'épargne à faible intérêt.",
        reality:
          "Le CELI est une enveloppe fiscale. Il peut contenir des liquidités, des CPG, des fonds négociés en bourse (FNB) ou des actions mondiales."
      },
      {
        myth: "Retirer de l'argent d'un CELI détruit définitivement l'espace utilisé.",
        reality:
          "Vos retraits s'ajoutent à vos droits le 1er janvier de l'année suivante. Attention toutefois : recotiser au cours de la même année sans marge disponible déclenche une pénalité de 1 % par mois."
      },
      {
        myth: "Il faut choisir exclusivement l'un ou l'autre.",
        reality:
          "La plupart des ménages canadiens utilisent les deux de manière complémentaire : la vraie stratégie consiste à déterminer l'ordre de priorité."
      },
      {
        myth: "Le remboursement d'impôt REER est un revenu gratuit.",
        reality:
          "Ce remboursement représente simplement la part d'impôt reportée qui revient temporairement ; le réinvestir est indispensable pour maintenir l'équivalence mathématique avec le CELI."
      },
    ],
    tradeoffs: [
      "Flexibilité : les fonds du CELI peuvent être retirés en tout temps sans impôt et le droit de cotisation revient l'an suivant. Les retraits REER sont imposables et l'espace est généralement perdu (sauf dans le cadre du RAP ou du REEP).",
      "Prestations basées sur le revenu : les retraits REER/FERR entrent dans le revenu net imposable et peuvent réduire la Sécurité de la vieillesse (SV) ou le Supplément de revenu garanti (SRG). Les retraits CELI n'ont aucun impact sur ces seuils.",
      "Conversion obligatoire : tout REER doit être converti en FERR ou en rente au plus tard le 31 décembre de l'année de vos 71 ans.",
      "Incertitude fiscale : vos taux d'imposition futurs restent des estimations susceptibles d'évoluer selon les lois fiscales et les revenus du couple.",
      "Arbitrage budgétaire : chaque dollar dirigé ici concurrence le remboursement des dettes coûteuses, le coussin d'urgence et l'épargne CELIAPP."
    ],
    questions: [
      "Mon revenu imposable à la retraite sera-t-il supérieur, égal ou inférieur à mon revenu actuel ?",
      "Ai-je une forte probabilité d'avoir besoin de ces liquidités avant la retraite ?",
      "Mon employeur offre-t-il une cotisation de contrepartie dans un REER collectif ou un RPCD ?",
      "Ai-je vérifié mes droits exacts dans Mon dossier de l'ARC et mon journal personnel ?",
      "Les placements choisis à l'intérieur du compte correspondent-ils réellement à mon horizon de retrait ?"
    ],
    faqs: [
      {
        question: "Quels sont les plafonds du CELI et du REER pour 2026 et 2027 ?",
        answer:
          "Le plafond annuel du CELI est de 7 000 $ pour 2026 et passe à 7 500 $ au 1er janvier 2027 (plus les droits inutilisés et retraits d'années antérieures). Le plafond annuel REER équivaut à 18 % du revenu gagné de l'année précédente jusqu'à 33 810 $ pour 2026 et 35 390 $ pour 2027, moins le facteur d'équivalence."
      },
      {
        question: "Puis-je redéposer dans mon CELI la même année après un retrait ?",
        answer:
          "Non, pas sans marge inutilisée préexistante. Tout montant retiré d'un CELI ne réintègre vos droits de cotisation que le 1er janvier de l'année civile suivante. Recotiser plus tôt expose à une pénalité de l'ARC de 1 % par mois sur l'excédent."
      },
      {
        question: "Quel est l'impact du CELI et du REER sur la Sécurité de la vieillesse (SV) ?",
        answer:
          "Les retraits REER ou FERR augmentent votre revenu net mondial (ligne 23400), risquant de déclencher l'impôt de récupération de 15 % de la SV ou de réduire le SRG. Les retraits CELI sont 100 % exclus du revenu imposable."
      },
      {
        question: "À quel âge faut-il obligatoirement fermer son REER ?",
        answer:
          "En vertu des règles de l'ARC, vous devez convertir votre REER (généralement en FERR ou en rente) au plus tard le 31 décembre de l'année civile au cours de laquelle vous atteignez 71 ans."
      },
    ],
    invitationAbout: "l'arbitrage entre le CELI et le REER selon votre tranche d'imposition",
    sourceNotes: [
      "Plafonds annuels du CELI, règles de report et pénalités de cotisation excédentaire.",
      "Plafonds annuels officiels du REER, du CELI, du MGAP et du MGA.",
      "Règles de cotisation, de retrait et d'échéance à 71 ans."
    ],
  },

  "fhsa-explained": {
    title: "Le CELIAPP expliqué : plafonds, règles 2026 et retrait sans impôt",
    question: "Comment fonctionne le compte d'épargne libre d'impôt pour l'achat d'une première propriété (CELIAPP) en 2026 et quels pièges éviter ?",
    figuresAsOf: "Plafonds statutaires de l'ARC 2026 et remboursement de TPS pour premiers acheteurs (mars 2026)",
    problem:
      "Beaucoup assimilent le CELIAPP au CELI en croyant que les droits s'accumulent automatiquement en attendant d'épargner. En réalité, l'horloge du CELIAPP demeure figée à zéro tant que le compte n'est pas officiellement ouvert, aucun coussin de tolérance de 2 000 $ n'existe en cas d'excédent, et les dépôts de janvier ou février ne sont jamais déductibles pour l'année précédente.",
    overview: [
      "Deux amies ont eu 25 ans la même semaine. Maya a ouvert un CELIAPP sans frais en décembre avec 100 $ placés dans un FNB d'épargne. Son amie a attendu deux ans avant d'ouvrir le sien. Au moment d'acheter, Maya disposait déjà de 16 000 $ de droits disponibles, tandis que son amie avait définitivement perdu deux années de report.",
      "Le CELIAPP réunit les meilleurs avantages fiscaux du REER et du CELI : vos cotisations sont déductibles de votre revenu imposable, les rendements croissent à l'abri de l'impôt et les retraits admissibles pour une première maison sont 100 % libres d'impôt sans aucune obligation de remboursement.",
      "Le plafond annuel est de 8 000 $ et le plafond à vie atteint 40 000 $. Pour ouvrir un CELIAPP, vous devez résider au Canada, avoir au moins 18 ans (et la majorité dans votre province pour signer un contrat) et être un acheteur d'une première habitation (vous et votre conjoint ne devez pas avoir habité une propriété dont l'un d'entre vous était propriétaire au cours de l'année civile ni des quatre années civiles précédentes).",
      "Pour un premier achat en 2026, trois leviers fédéraux se cumulent : jusqu'à 40 000 $ de capital (+ croissance libre d'impôt) du CELIAPP, jusqu'à 60 000 $ par acheteur via le RAP du REER (100 000 $ seul / 200 000 $ en couple avant rendements) et le remboursement de TPS pour les premiers acheteurs adopté en mars 2026 (jusqu'à 50 000 $ sur les constructions neuves admissibles jusqu'à 1 M$)."
    ],
    sections: [
      {
        id: "opening-clock",
        h2: "1. Ouvrez votre compte tôt, même avec un dépôt symbolique",
        paragraphs: [
          "Contrairement au CELI où les droits s'accumulent automatiquement dès 18 ans, aucun droit CELIAPP n'existe avant l'année civile où vous ouvrez votre tout premier compte.",
          "Ouvrir un CELIAPP sans frais avant le 31 décembre avec 10 $ ou 100 $ débloque immédiatement les 8 000 $ de droits de participation de l'année en cours. La portion inutilisée se reporte jusqu'à concurrence de 8 000 $, vous donnant accès à 16 000 $ dès le 1er janvier suivant."
        ],
      },
      {
        id: "carry-forward-and-overcontributions",
        h2: "2. Plafonds de report et tolérance zéro sur les excédents",
        paragraphs: [
          "Le report inutilisé provenant des années antérieures où le compte était ouvert est strictement plafonné à 8 000 $. La capacité maximale dans une seule année civile est donc de 16 000 $ (8 000 $ courants + 8 000 $ reportés), même si le compte est resté vide pendant deux ans.",
          "De plus, contrairement au coussin à vie de 2 000 $ du REER, le CELIAPP n'offre aucune marge d'erreur : chaque dollar excédentaire subit un impôt pénalité de 1 % par mois jusqu'à son retrait (formulaire RC727) ou l'ouverture des nouveaux droits le 1er janvier. Enfin, la règle des 60 premiers jours du REER ne s'applique pas au CELIAPP : seules les cotisations effectuées du 1er janvier au 31 décembre sont déductibles pour cette année civile."
        ],
      },
      {
        id: "stacking-with-hbp-gst",
        h2: "3. Cumuler CELIAPP (40 k$), RAP (60 k$) et remboursement de TPS sur le neuf",
        paragraphs: [
          "Lors d'une acquisition admissible, l'ARC permet de retirer intégralement votre CELIAPP en franchise d'impôt (sans jamais avoir à le rembourser) tout en puisant jusqu'à 60 000 $ dans votre REER grâce au Régime d'accession à la propriété (RAP).",
          "Si vous achetez une habitation neuve ou en construction d'au plus 1 million $ (réduction graduelle jusqu'à 1,5 M$), vérifiez également votre admissibilité au remboursement fédéral élargi de la TPS pouvant atteindre 50 000 $. Notez enfin que vous devez transmettre le formulaire RC725 à votre institution et occuper le logement comme résidence principale dans l'année suivant l'acquisition."
        ],
      },
      {
        id: "if-you-never-buy",
        h2: "4. Que faire si vous décidez finalement de ne pas acheter ?",
        paragraphs: [
          "Un CELIAPP peut demeurer ouvert pendant 15 ans (ou jusqu'au 31 décembre de l'année de vos 71 ans). Si vous continuez de louer ou achetez bien plus tard, vous pouvez transférer la totalité du solde — cotisations et rendements inclus — directement vers votre REER ou FERR sans impôt et sans consommer vos droits de cotisation REER existants."
        ],
      },
    ],
    checklist: {
      title: "Aide-mémoire CELIAPP (ouverture, gestion et retrait)",
      items: [
        "Ouvrez un CELIAPP sans frais avant le 31 décembre (même avec 50 $ ou 100 $) pour déclencher vos 8 000 $ initiaux.",
        "Respectez le plafond maximal de 16 000 $ par année et ne dépassez jamais vos droits cumulés (pénalité de 1 %/mois sans coussin).",
        "Conservez vos fonds dans des actifs liquides à faible volatilité si l'achat est prévu d'ici 12 à 36 mois.",
        "Remplissez l'Annexe 15 avec votre déclaration T1 chaque année suivant l'ouverture, même lors des années à 0 $ de dépôt.",
        "À l'achat, soumettez le formulaire RC725 dans les 30 jours suivant la prise de possession et coordonnez tout RAP REER (séjour minimal de 90 jours requis pour le REER)."
      ],
    },
    faqs: [
      {
        question: "Puis-je ouvrir un CELIAPP avec seulement 50 $ ou 100 $ ?",
        answer:
          "Oui. La majorité des institutions canadiennes permettent l'ouverture avec 0 $ ou un dépôt minimal. L'important est d'ouvrir le compte afin que l'année d'ouverture génère vos 8 000 $ de droits."
      },
      {
        question: "Quel montant inutilisé puis-je reporter à l'année suivante ?",
        answer:
          "Jusqu'à 8 000 $ de droits inutilisés d'une année où le compte était déjà ouvert peuvent être reportés. Avec les 8 000 $ de l'année courante, le maximum cotisable en une année est de 16 000 $."
      },
      {
        question: "Puis-je cumuler CELIAPP, RAP de 60 000 $ et remboursement de TPS pour une seule maison ?",
        answer:
          "Oui. L'ARC autorise le cumul d'un retrait admissible CELIAPP et d'un retrait RAP jusqu'à 60 000 $ par acheteur sur la même propriété. Pour une construction neuve admissible, le remboursement de TPS peut aussi s'appliquer séparément."
      },
      {
        question: "Qu'arrive-t-il si je n'achète jamais de maison ?",
        answer:
          "Vous pouvez transférer tout le solde (capital + croissance) directement dans un REER ou FERR sans impôt ni perte de droits REER. Un retrait comptant non admissible serait toutefois entièrement imposable."
      },
      {
        question: "Mon conjoint possède déjà la maison où nous vivons : puis-je ouvrir un CELIAPP ?",
        answer:
          "Non. Pour ouvrir un CELIAPP, vous ne devez pas avoir habité une résidence appartenant à votre époux ou conjoint de fait comme résidence principale durant l'année d'ouverture ni les quatre années civiles précédentes."
      },
      {
        question: "Les cotisations de janvier ou février comptent-elles pour l'impôt de l'an dernier comme un REER ?",
        answer:
          "Non. Seules les cotisations effectuées entre le 1er janvier et le 31 décembre sont déductibles pour l'année d'imposition en cours."
      },
    ],
    example: {
      title: "Pourquoi ouvrir deux ans plus tôt double vos droits (16 000 $ vs 8 000 $)",
      intro:
        "Chiffres hypothétiques comparant deux résidents de 25 ans gagnant 75 000 $ (tranche marginale ~30 %) achetant à l'année 3. La personne A dépose 100 $ dès l'année 1 ; la personne B attend d'avoir économisé 16 000 $ à l'année 3.",
      table: {
        head: ["Année", "Personne A (Ouvre Année 1 avec 100 $)", "Personne B (Attend à l'Année 3)", "Impact fiscal et droits"],
        rows: [
          ["Année 1 (Déc.)", "Dépose 100 $ (7 900 $ inutilisés)", "Compte fermé (0 $ de droits)", "A sécurise 7 900 $ reportables ; B perd 8 000 $ à jamais"],
          ["Année 2", "Dépose 0 $ (report plafonné à 8 000 $)", "Compte fermé (0 $ de droits)", "A conserve 8 000 $ de report maximal ; B reste à 0 $"],
          ["Année 3 (Achat)", "Dépose 16 000 $ (8 k$ + 8 k$ reportés)", "Ouvre et dépose max 8 000 $", "A déduit 16 000 $ (~4 800 $ de retour) vs 8 000 $ (~2 400 $)"],
        ],
      },
      notes: [
        "Comme le report maximal est plafonné à 8 000 $, ouvrir tôt avec 100 $ permet d'atteindre le plafond de 16 000 $ l'année suivante.",
        "Le plafond à vie demeure de 40 000 $, peu importe le calendrier de report.",
        "Les cotisations non déduites peuvent être reportées aux années futures plus payantes ; produisez toujours l'Annexe 15."
      ],
    },
    misunderstandings: [
      {
        myth: "Inutile d'ouvrir un CELIAPP avant d'avoir économisé plusieurs milliers de dollars.",
        reality:
          "Les droits commencent uniquement l'année d'ouverture. Ouvrir en décembre avec 100 $ crée 8 000 $ qui portent votre capacité à 16 000 $ dès janvier."
      },
      {
        myth: "Je peux déposer en février avant la date limite du REER pour l'an passé.",
        reality:
          "Les déductions du CELIAPP suivent strictement l'année civile (1er janvier au 31 décembre)."
      },
      {
        myth: "J'ai droit à une marge d'excédent de 2 000 $ comme pour le REER.",
        reality:
          "Le CELIAPP comporte zéro marge de grâce : 1 % de pénalité par mois dès le premier dollar excédentaire."
      },
      {
        myth: "Si je reste locataire, l'argent du CELIAPP est bloqué ou lourdement taxé.",
        reality:
          "Vous pouvez transférer le solde total directement vers un REER ou un FERR sans impôt ni utilisation de vos droits REER."
      },
    ],
    tradeoffs: [
      "Le retrait libre d'impôt exige le respect strict des conditions de premier acheteur, le formulaire RC725, un engagement écrit avant le 1er octobre de l'année suivante et une occupation dans l'année.",
      "Concurrence votre budget face au CELI, au REER et aux dettes à taux élevé.",
      "Les déductions rapportent davantage dans les paliers élevés (même s'il est possible de reporter la déduction fiscale à plus tard).",
      "La tolérance zéro sur les surcotisations impose un suivi serré si vous détenez plusieurs CELIAPP.",
      "Un achat d'ici 1 à 3 ans exige des placements à capital protégé plutôt que des actions volatiles."
    ],
    questions: [
      "Ai-je déjà ouvert un CELIAPP sans frais cette année civile, même avec un petit montant, pour lancer le compteur ?",
      "Si j'achète d'ici 12 à 36 mois, mes fonds CELIAPP sont-ils protégés contre un recul boursier ?",
      "Dois-je réclamer la déduction cette année ou la reporter via l'Annexe 15 vers une tranche fiscale plus élevée ?",
      "Ai-je bien coordonné CELIAPP (40 000 $) et RAP REER (60 000 $ avec règle de séjour de 90 jours) avant la signature chez le notaire ?"
    ],
    invitationAbout: "le CELIAPP et le financement fiscal d'une première propriété",
    sourceNotes: [
      "Aperçu officiel de l'ARC sur l'admissibilité, les droits de participation et les retraits admissibles.",
      "Définitions légales du plafond de report et du test de premier acheteur.",
      "Conditions du formulaire RC725, règle des 30 jours et transferts directs vers un REER/FERR.",
      "Règles fédérales du remboursement de TPS pour premiers acheteurs sur les constructions neuves."
    ],
  },

  "resp-basics": {
    title: "Fondamentaux du REEE : comment fonctionne la SCEE et le BEC",
    question: "Combien le gouvernement verse-t-il dans un REEE, et que se passe-t-il si les plans changent ?",
    figuresAsOf: "Règles de subventions publiées par l'ARC et EDSC ; vérifiez les seuils familiaux actuels avant d'agir",
    problem:
      "Beaucoup de parents ouvrent un REEE pour « obtenir la subvention » sans connaître exactement les plafonds annuels de 20 %, le Bon d'études canadien (BEC) sans dépôt requis ni les conséquences fiscales si l'enfant choisit un autre parcours.",
    overview: [
      "Le Régime enregistré d'épargne-études (REEE) permet d'accumuler à l'abri de l'impôt pour les études postsecondaires d'un enfant. Les cotisations ne sont pas déductibles d'impôt, mais les rendements croissent sans impôt annuel. Lors des décaissements pour études, les subventions et la croissance (PAE) sont imposées entre les mains de l'étudiant — souvent à 0 % d'impôt grâce au montant personnel de base — tandis que votre capital initial revient libre d'impôt.",
      "La Subvention canadienne pour l'épargne-études (SCEE) de base verse 20 % sur les premiers 2 500 $ cotisés par année, jusqu'à 500 $ par an (et 1 000 $ par an lors du rattrapage d'années manquées), jusqu'à un plafond à vie de 7 200 $ par enfant. Les familles à revenu faible ou modeste peuvent aussi obtenir la SCEE bonifiée et jusqu'à 2 000 $ du Bon d'études canadien (BEC) sans même cotiser.",
      "Un plafond cumulatif total de cotisations de 50 000 $ par bénéficiaire s'applique sur l'ensemble des REEE ouverts pour un même enfant."
    ],
    sections: [
      {
        id: "cesg-clb-mechanics",
        h2: "Comment se combinent SCEE (20 %), rattrapage et Bon d'études canadien (BEC)",
        paragraphs: [
          "Le REEE offre un rendement garanti immédiat de 20 % sur les premiers 2 500 $ versés chaque année (500 $ de SCEE de base, jusqu'à 7 200 $ à vie), à l'intérieur d'un plafond maximal de 50 000 $ de cotisations par enfant.",
          "Les ménages admissibles selon le revenu familial net rajusté débloquent en plus la SCEE supplémentaire (+10 % ou +20 % sur la première tranche de 500 $) ainsi que le Bon d'études canadien (BEC) : 500 $ la première année admissible plus 100 $ par année jusqu'à 15 ans (max 2 000 $), sans aucune exigence de dépôt personnel."
        ],
        table: {
          head: ["Composante REEE", "Plafond annuel / à vie", "Règle d'admissibilité essentielle"],
          rows: [
            ["SCEE de base (20 %)", "500 $/an (1 000 $ avec rattrapage) · 7 200 $ à vie", "S'applique sur 2 500 $/an (ou 5 000 $/an en rattrapage)"],
            ["Bon d'études canadien (BEC)", "500 $ an 1 + 100 $/an · 2 000 $ à vie", "Basé sur le revenu familial ; 0 $ de cotisation personnelle requis"],
            ["Plafond de cotisation à vie", "50 000 $ par enfant (tous régimes confondus)", "Excédent pénalisé à 1 %/mois ; > 2 500 $/an sans SCEE"],
            ["Règle critique des 16–17 ans", "Subventions pour les années 16 et 17 ans", "Au moins 2 000 $ déposés OU 100 $/an sur 4 ans avant fin 15 ans"],
          ],
        },
        callout: {
          label: "Mise en garde sur les régimes collectifs",
          quote:
            "Comparez toujours un REEE familial ou individuel autogéré à faibles frais aux régimes de bourses collectifs avant de signer un contrat contraignant.",
          note: "Plusieurs régimes collectifs imposent des frais de souscription initiaux élevés et des pénalités strictes si vous interrompez les versements mensuels."
        },
      },
      {
        id: "family-vs-individual-age-15",
        h2: "Éviter la coupure des 15 ans et choisir entre régime familial et individuel",
        paragraphs: [
          "De nombreux parents qui commencent tard ratent la règle des 15 ans : un adolescent ne peut plus recevoir la SCEE à 16 ou 17 ans à moins qu'au moins 2 000 $ aient été déposés avant le 31 décembre de ses 15 ans (ou au moins 100 $ durant quatre années antérieures). Ouvrir et financer avant cette date protège jusqu'à 1 000 $ de subventions tardives.",
          "Si vous avez plusieurs enfants, un REEE familial procure nettement plus de souplesse qu'un régime individuel : si un enfant ne poursuit pas d'études, les revenus de placement et les droits (dans la limite de 7 200 $ par enfant) se partagent aisément avec un frère ou une sœur."
        ],
      },
    ],
    checklist: {
      title: "Liste de vérification pour ouvrir et financer un REEE",
      items: [
        "Obtenez le Numéro d'assurance sociale (NAS) de votre enfant dès la naissance : indispensable pour enregistrer un REEE.",
        "Ouvrez un REEE familial ou individuel sans frais cachés (évitez les régimes collectifs restrictifs mal compris).",
        "Automatisez 2 500 $/an (208,33 $/mois) par enfant pour encaisser la pleine SCEE annuelle de 500 $.",
        "Vérifiez votre admissibilité au BEC et à la SCEE bonifiée (ainsi qu'aux incitatifs provinciaux le cas échéant).",
        "Assurez un dépôt cumulatif d'au moins 2 000 $ avant le 31 décembre de l'année des 15 ans pour préserver les droits de 16 et 17 ans."
      ],
    },
    example: {
      title: "Atteindre le maximum de 7 200 $ de SCEE à vie",
      intro:
        "Chiffres hypothétiques. Vous cotisez 2 500 $ chaque année dès la naissance, sans rattrapage et hors rendement de placement.",
      table: {
        head: ["Année", "Votre cotisation", "SCEE de base reçue"],
        rows: [
          ["Années 1 à 14 (par an)", "2 500 $", "500 $"],
          ["Année 15", "2 500 $", "200 $ (atteint le plafond de 7 200 $)"],
          ["Total après 15 ans", "37 500 $", "7 200 $"],
        ],
      },
      notes: [
        "Il est permis de cotiser plus de 2 500 $ par an, mais seule la tranche de 2 500 $ génère la SCEE de base (ou 5 000 $ avec rattrapage).",
        "La SCEE supplémentaire selon le revenu compte dans le même plafond de 7 200 $."
      ],
    },
    misunderstandings: [
      {
        myth: "La subvention m'appartient quoi qu'il arrive.",
        reality:
          "Les subventions gouvernementales doivent être remboursées à l'État si aucun bénéficiaire admissible ne poursuit d'études reconnues."
      },
      {
        myth: "Si je saute une année, la subvention de cette année est perdue pour toujours.",
        reality:
          "Les droits inutilisés se reportent et permettent d'obtenir jusqu'à 1 000 $ de SCEE de base par an sur un dépôt de 5 000 $."
      },
      {
        myth: "Le REEE sert uniquement aux études universitaires.",
        reality:
          "Les cégeps, collèges techniques, écoles de métiers et certains établissements étrangers sont également admissibles."
      },
      {
        myth: "Plus je verse par année, plus je reçois de SCEE.",
        reality:
          "Sans droits reportés, seuls les premiers 2 500 $ versés chaque année reçoivent la SCEE de 20 %."
      },
    ],
    tradeoffs: [
      "Fonds dédiés aux études : si l'enfant n'étudie pas, les subventions retournent au gouvernement et les gains (PRA) subissent l'impôt + pénalité de 20 %, sauf transfert admissible (jusqu'à 50 000 $) dans votre REER s'il reste des droits.",
      "Aucun avantage fiscal à l'entrée : le REEE concurrence le CELI, le REER et le remboursement des dettes.",
      "L'allocation d'actifs doit devenir plus prudente à l'approche des 16–18 ans afin d'éviter un krach juste avant les droits de scolarité.",
      "Les régimes individuels et familiaux diffèrent quant aux bénéficiaires admis."
    ],
    questions: [
      "Quel montant annuel réaliste puis-je verser sans compromettre mon fonds d'urgence ?",
      "Quels autres objectifs familiaux concurrencent ce capital ?",
      "Quelle solution utiliserons-nous si notre enfant choisit de ne pas faire d'études postsecondaires ?",
      "Le fournisseur REEE choisi applique-t-il des frais d'adhésion ou des restrictions de retrait ?"
    ],
    faqs: [
      {
        question: "Combien verse la SCEE chaque année dans un REEE ?",
        answer:
          "La SCEE de base ajoute 20 % sur les premiers 2 500 $ cotisés par an et par enfant (max 500 $/an et 7 200 $ à vie). En cas d'années antérieures manquées, il est possible de recevoir jusqu'à 1 000 $ par année sur un versement de 5 000 $."
      },
      {
        question: "Jusqu'à quel âge un enfant peut-il recevoir la SCEE ?",
        answer:
          "Jusqu'au 31 décembre de l'année civile de ses 17 ans — à condition toutefois d'avoir déposé au moins 2 000 $ avant la fin de ses 15 ans (ou 100 $/an pendant quatre années antérieures) pour débloquer les subventions à 16 et 17 ans."
      },
      {
        question: "Quel est le plafond de cotisation à vie par enfant ?",
        answer:
          "Le plafond cumulatif est de 50 000 $ par bénéficiaire sur l'ensemble des REEE confondus, sans limite annuelle autre que le seuil d'optimisation des subventions."
      },
      {
        question: "Que devient l'argent si mon enfant ne poursuit pas d'études ?",
        answer:
          "Votre capital initial revient 100 % libre d'impôt, les subventions inutilisées sont retournées au gouvernement et les rendements peuvent être transférés jusqu'à 50 000 $ dans votre REER si vous disposez de droits inutilisés."
      },
    ],
    invitationAbout: "l'épargne-études REEE, la SCEE et les retraits PAE/PSE",
    sourceNotes: [
      "Taux de subvention SCEE, plafonds annuels et à vie, règles d'âge et report.",
      "Plafond à vie de 50 000 $ et traitement fiscal des cotisations REEE."
    ],
  },

  "how-to-calculate-tfsa-contribution-room-avoid-cra-penalty": {
    title: "Comment calculer vos droits de cotisation CELI exacts (et éviter la pénalité de 1 %)",
    question: "Comment calculer avec certitude vos droits de cotisation au CELI pour 2026 et 2027 sans vous fier au chiffre souvent en retard de Mon dossier de l'ARC ?",
    figuresAsOf: "Plafond CELI 2026 (7 000 $) et plafond 2027 confirmé à 7 500 $, selon l'ARC",
    problem:
      "Chaque printemps, des milliers de Canadiens reçoivent un avis de cotisation pour excédent CELI (pénalité de 1 % par mois) après s'être fiés au chiffre affiché dans Mon dossier de l'ARC entre janvier et mars, avoir redéposé un retrait durant la même année civile ou transféré un compte manuellement.",
    overview: [
      "Le CELI est le compte le plus souple au Canada, mais son suivi administratif repose souvent sur un malentendu coûteux : le portail Mon dossier de l'ARC ne met pas à jour vos droits en temps réel.",
      "Avec un plafond annuel de 7 000 $ en 2026 et une hausse confirmée à 7 500 $ dès le 1er janvier 2027 (portant le total cumulatif depuis 2009 à 116 500 $ pour un résident admissible dès 2009), une simple erreur de calcul de 10 000 $ coûte 100 $ d'impôt pénalité chaque mois où l'excédent demeure dans le compte.",
      "Appliquer la formule exacte à quatre variables — et connaître le délai de déclaration printanier de l'ARC — protège définitivement vos comptes contre les pénalités du formulaire RC243."
    ],
    sections: [
      {
        id: "exact-cra-tfsa-formula",
        h2: "Étape 1 : la formule officielle à quatre éléments de l'ARC",
        paragraphs: [
          "L'ARC calcule votre marge CELI au 1er janvier selon une équation fixe. Plutôt que de deviner, additionnez vos droits à partir de votre propre historique bancaire :",
          "1. Vos droits inutilisés reportés à la fin de l'année civile précédente (accumulés uniquement pour les années où vous aviez 18 ans ou plus ET étiez résident fiscal canadien).",
          "2. PLUS le total de TOUS les retraits admissibles effectués durant l'année civile précédente (les retraits restaurent l'espace le 1er janvier de l'année SUIVANTE, jamais immédiatement).",
          "3. PLUS le nouveau plafond annuel de l'année en cours (7 000 $ en 2026 ; 7 500 $ dès le 1er janvier 2027).",
          "4. MOINS chaque dollar déjà cotisé cette année civile dans TOUS vos CELI, toutes banques et maisons de courtage confondues."
        ],
        callout: {
          label: "Règle du gel pour non-résident",
          quote:
            "Vous accumulez des droits CELI uniquement pour les années où vous êtes résident fiscal du Canada — jamais pendant une année complète de non-résidence.",
          note: "Si vous avez immigré au Canada en 2023 à 30 ans, vous ne recevez pas 109 000 $ rétroactivement jusqu'en 2009. Vos droits débutent à l'année d'arrivée (2023 à 2026 = 27 500 $ au total fin 2026)."
        },
      },
      {
        id: "why-cra-my-account-lags",
        h2: "Étape 2 : méfiez-vous du décalage de déclaration de janvier à avril",
        paragraphs: [
          "Chaque année, l'ARC avertit que les droits affichés au 1er janvier dans Mon dossier peuvent exclure vos dépôts et retraits de l'année précédente jusqu'à ce que toutes les banques aient transmis leurs déclarations T4TFSA — souvent entre fin mars et avril.",
          "Si vous avez déposé 7 000 $ en juillet dernier et que le portail affiche encore « 7 000 $ disponibles » en février, y déposer un autre 7 000 $ crée aussitôt un excédent pénalisé de 7 000 $."
        ],
        table: {
          head: ["Période", "Plafond annuel CELI", "Cumul maximal (résident 18+ depuis 2009)"],
          rows: [
            ["2009–2012", "5 000 $ / an", "20 000 $"],
            ["2013–2014", "5 500 $ / an", "31 000 $"],
            ["2015", "10 000 $", "41 000 $"],
            ["2016–2018", "5 500 $ / an", "57 500 $"],
            ["2019–2022", "6 000 $ / an", "81 500 $"],
            ["2023", "6 500 $", "88 000 $"],
            ["2024–2026", "7 000 $ / an", "109 000 $"],
            ["2027 (Confirmé)", "7 500 $", "116 500 $"],
          ],
        },
      },
      {
        id: "same-year-withdrawal-trap",
        h2: "Étape 3 : éviter le piège du redépôt la même année et du transfert manuel",
        paragraphs: [
          "Deux gestes courants provoquent l'immense majorité des pénalités CELI même chez des investisseurs expérimentés :"
        ],
        bullets: [
          "Piège du redépôt dans la même année : si votre CELI est plein en 2026, que vous retirez 10 000 $ en juin et les redéposez en septembre, l'ARC traite septembre comme une cotisation excédentaire de 10 000 $ jusqu'au 1er janvier 2027.",
          "Erreur du transfert maison (chèque ou virement) : sortir des fonds d'une banque A vers votre compte courant pour les déposer dans une firme B compte comme une nouvelle cotisation. Exigez toujours un transfert direct d'institution à institution.",
          "Synchroniser un retrait de décembre : si vous prévoyez avoir besoin de liquidités en janvier, retirer avant le 31 décembre restaure vos droits dès le 1er janvier suivant, en même temps que les 7 500 $ de 2027."
        ],
      },
      {
        id: "how-to-fix-overcontribution",
        h2: "Étape 4 : comment corriger immédiatement une cotisation excédentaire",
        paragraphs: [
          "Si votre vérification révèle une surcotisation accidentelle, agissez sans attendre une lettre de l'ARC :"
        ],
        bullets: [
          "1. Retirez exactement l'excédent dès aujourd'hui (n'attendez pas le 1er janvier : la taxe de 1 % frappe le solde excédentaire le plus élevé de CHAQUE mois où il demeure dans le compte).",
          "2. Conservez les captures d'écran et bordereaux prouvant la date du dépôt fautif et celle du retrait correctif rapide.",
          "3. Produisez le formulaire RC243 (Déclaration CELI) avant le 30 juin de l'année suivante et joignez une demande écrite d'annulation de pénalité (critères d'allègement RC4288) si l'erreur était raisonnable et promptement corrigée."
        ],
      },
    ],
    checklist: {
      title: "Vérification CELI en 5 minutes avant tout dépôt",
      items: [
        "Téléchargez les relevés de TOUS vos CELI dans l'ensemble de vos banques et maisons de courtage.",
        "Validez l'année exacte de vos 18 ans et de votre établissement comme résident fiscal canadien.",
        "Recalculez manuellement tous les dépôts et retraits de l'an dernier avant de vous fier à Mon dossier ARC.",
        "Exigez un transfert direct entre institutions plutôt qu'un retrait personnel suivi d'un redépôt."
      ],
    },
    faqs: [
      {
        question: "Quel est le plafond de cotisation CELI en 2026 et en 2027 ?",
        answer:
          "Le plafond annuel du CELI est de 7 000 $ pour 2026 (cumul à vie de 109 000 $ depuis 2009 pour un résident admissible de 18+ ans dès 2009) et passe à 7 500 $ le 1er janvier 2027 (cumul de 116 500 $)."
      },
      {
        question: "Si mon CELI passe de 50 000 $ à 90 000 $ et que je retire 90 000 $, combien d'espace revient-il ?",
        answer:
          "Le 1er janvier de l'année civile suivante, l'intégralité du retrait de 90 000 $ s'ajoute à vos droits CELI — la croissance retirée augmente donc durablement votre abri fiscal futur."
      },
      {
        question: "À l'inverse, si mon CELI chute de 50 000 $ à 30 000 $ et que je retire 30 000 $, est-ce que je récupère 50 000 $ ?",
        answer:
          "Non. Seuls les 30 000 $ réellement retirés s'ajoutent à vos droits le 1er janvier suivant. Une perte boursière réalisée dans un CELI réduit définitivement la capacité d'abri perdue."
      },
      {
        question: "L'ARC envoie-t-elle toujours un avertissement gratuit avant la pénalité de 1 % par mois ?",
        answer:
          "Pas toujours. Bien qu'une première erreur mineure reçoive parfois une lettre éducative si elle est corrigée rapidement, l'ARC possède le plein pouvoir légal de facturer 1 % par mois immédiatement (plus 1 % additionnel en cas de cotisation durant une période de non-résidence)."
      },
    ],
    example: {
      title: "Cas pratique : éviter le piège du redépôt dans la même année",
      intro:
        "Maya, 34 ans, réside au Canada depuis 2015 et a maximisé son CELI jusqu'en 2025. En janvier 2026, elle dispose de 7 000 $ de nouveaux droits.",
      table: {
        head: ["Date en 2026", "Opération", "Droits disponibles après opération", "Pénalité ARC"],
        rows: [
          ["1er janv. 2026", "Ajout du nouveau plafond annuel", "7 000 $", "0 $"],
          ["10 févr. 2026", "Cotise 7 000 $", "0 $ restant", "0 $"],
          ["15 mai 2026", "Retire 12 000 $ pour une voiture", "0 $ (attendre le 1er janv. 2027 !)", "0 $"],
          ["4 août 2026 (Erreur)", "Redépose 12 000 $ de prime au CELI", "-12 000 $ (SURCOTISATION)", "120 $/mois (1 % × 12 k$) jusqu'au retrait ou 1er janv."],
          ["1er janv. 2027 (Correctif)", "Attendre le 1er janv. au lieu d'août", "19 500 $ (12 000 $ restaurés + 7 500 $ 2027)", "0 $ de pénalité"],
        ],
      },
      notes: [
        "Chiffres hypothétiques à titre éducatif. Attendre le 1er janvier 2027 permet à Maya de redéposer légalement ses 12 000 $ plus la nouvelle tranche de 7 500 $ sans aucune pénalité."
      ],
    },
    misunderstandings: [
      {
        myth: "Mon dossier de l'ARC affiche toujours mes droits CELI exacts en temps réel.",
        reality:
          "Les institutions ne déclarent les mouvements annuels qu'au printemps ; le chiffre de janvier à avril est fréquemment incomplet."
      },
      {
        myth: "Retirer de mon CELI me permet de remettre cette même somme plus tard dans l'année.",
        reality:
          "Tout retrait ne libère de la marge que le 1er janvier suivant. Un redépôt anticipé crée une surcotisation immédiate."
      },
      {
        myth: "Ouvrir un CELI dans une deuxième banque me donne un autre 7 000 $.",
        reality:
          "Vos droits annuels et cumulatifs s'appliquent à l'ensemble de tous vos comptes CELI réunis."
      },
    ],
    tradeoffs: [
      "Utiliser un CELI comme compte de dépenses courantes multiplie les retraits/dépôts accidentels la même année ; gardez plutôt la trésorerie quotidienne dans un compte épargne régulier.",
      "Attendre le 2 janvier pour redéposer un retrait de l'année précédente fait renoncer à quelques mois de rendement libre d'impôt mais élimine tout risque de formulaire RC243."
    ],
    questions: [
      "Tenez-vous un registre simple de chacun de vos dépôts et retraits CELI toutes banques confondues depuis votre arrivée ou vos 18 ans ?",
      "Si vous planifiez un retrait CELI cet hiver, pouvez-vous l'effectuer avant le 31 décembre afin que la marge revienne dès le 1er janvier avec les 7 500 $ de 2027 ?"
    ],
    invitationAbout: "le calcul exact de vos droits CELI et la prévention des pénalités RC243",
    sourceNotes: [
      "Formule officielle de droits CELI et avertissements sur les délais de mise à jour de Mon dossier.",
      "Indexation confirmée de l'ARC portant le plafond CELI de 2027 à 7 500 $.",
      "Règles de pénalité de 1 % par mois et déclaration RC243."
    ],
  },

  "halal-tfsa-rrsp-fhsa-investing-canada": {
    title: "Investir conforme à la charia au Canada : CELI, REER, CELIAPP et Zakat",
    question: "Comment les musulmans au Canada peuvent-ils investir dans un CELI, REER, CELIAPP ou REEE sans intérêt (Riba) et calculer justement la Zakat ?",
    figuresAsOf: "Norme AAOIFI 21 et plafonds des comptes enregistrés de l'ARC 2026–2027",
    problem:
      "Lorsque les banques canadiennes proposent un CELI, CELIAPP ou REEE « sécuritaire », elles offrent presque toujours un CPG, un fonds d'obligations ou un compte à intérêt élevé — tous porteurs d'intérêt (Riba). Faute de connaître le filtrage conforme à la charia et le traitement de la Zakat, bien des familles laissent des dizaines de milliers de dollars perdre leur pouvoir d'achat face à l'inflation dans un compte courant à 0 %.",
    overview: [
      "La loi fiscale canadienne n'oblige nullement vos comptes CELI, REER, CELIAPP ou REEE à détenir des obligations ou des dépôts à intérêt : ces régimes sont simplement des statuts fiscaux prévus par la Loi de l'impôt sur le revenu.",
      "À l'intérieur de ces mêmes abris fiscaux de l'ARC, les familles, médecins et entrepreneurs musulmans peuvent investir dans des actions mondiales filtrées selon les normes internationales AAOIFI (Accounting and Auditing Organization for Islamic Financial Institutions), notamment via des mandats indiciels comparés à l'indice MSCI ACWI Islamic Index ou des fonds distincts conformes.",
      "Maîtriser le double filtre AAOIFI, la purification des dividendes et le calcul cohérent de la Zakat permet de bâtir son patrimoine durablement tout en respectant pleinement ses convictions."
    ],
    sections: [
      {
        id: "two-tier-aaoifi",
        h2: "À l'intérieur du double filtre conforme AAOIFI",
        paragraphs: [
          "Le filtrage des actions islamiques écarte les secteurs interdits tout en tenant compte de la réalité des grandes entreprises cotées dans l'économie contemporaine. Des comités de charia indépendants appliquent deux filtres trimestriels consécutifs :",
          "Niveau 1 (Filtrage sectoriel qualitatif) : toute société dont l'activité principale touche aux banques ou assurances conventionnelles basées sur l'intérêt (Riba), aux jeux de hasard, à l'alcool, au porc, à l'industrie du tabac, aux contenus adultes ou à certains armements est strictement exclue.",
          "Niveau 2 (Ratios financiers quantitatifs — règle du < 33,33 %) : les sociétés restantes doivent garder leur dette totale portant intérêt sous 33,33 %, leurs liquidités/titres à intérêt sous 33,33 %, et toute fraction résiduelle fortuite de revenus d'intérêt strictement sous 5 % du chiffre d'affaires total."
        ],
      },
      {
        id: "purification-zakah",
        h2: "Purification des dividendes et calcul de la Zakat selon les comptes canadiens",
        paragraphs: [
          "Deux obligations distinctes s'appliquent et ne doivent pas être confondues : la purification des dividendes et la Zakat annuelle.",
          "La purification retire la minuscule fraction (par exemple 0,2 % à 1,5 %) d'intérêts bancaires accessoires perçus par une société par ailleurs licite sur sa trésorerie. Les gestionnaires publient périodiquement le ratio exact à reverser directement en don pour assainir la distribution.",
          "La Zakat annuelle (2,5 % par année lunaire Hawl au-dessus du Nisab) s'applique à votre richesse zakatable nette. Pour un CELI ou compte non enregistré liquide sans impôt de sortie, la Zakat se calcule annuellement (soit sur la valeur marchande totale selon l'avis simplifié, soit selon la proportion d'actifs courants sous-jacents des sociétés pour l'investissement à long terme). Pour un REER, puisque tout retrait déclenche immédiatement 20 % à 50 % d'impôt marginal canadien, les conseils contemporains de Fiqh autorisent le calcul uniquement sur la valeur nette après impôt (ou au décaissement pour les fonds immobilisés comme un CRI/RRI)."
        ],
      },
      {
        id: "account-matching",
        h2: "Harmoniser véhicules conformes à la charia, CELI, CELIAPP, REER et fonds distincts",
        paragraphs: [
          "L'horizon de placement demeure déterminant : un CELI ou CELIAPP destiné à acheter une maison dans 18 mois ne doit pas être investi à 100 % en actions mondiales volatiles, même conformes AAOIFI. Privilégiez pour le court terme une garde en espèces sans intérêt ou une alternative commerciale licite.",
          "Pour une retraite à 15–30 ans, des études (REEE) ou des surplus d'entreprise, des actions mondiales filtrées AAOIFI fructifient dans un CELI, REER ou REEE sans frottement fiscal annuel. Lorsque les familles recherchent également des garanties à l'échéance et l'évitement des frais d'homologation grâce à la désignation directe de bénéficiaires, des contrats de fonds distincts d'assureurs (tels que l'option conforme à la charia sous-conseillée par BlackRock chez iA Groupe financier) combinent filtrage institutionnel et protection successorale."
        ],
      },
    ],
    checklist: {
      title: "Aide-mémoire d'investissement conforme à la charia au Canada",
      items: [
        "Déterminez pour chaque compte ARC (CELI, REER, CELIAPP, REEE) s'il sert un besoin à 1–3 ans ou une croissance à 7+ ans.",
        "Confirmez que les fonds ou FNB choisis suivent un filtrage AAOIFI supervisé par un comité de charia reconnu.",
        "Pour transférer un REER ou CELI bancaire existant vers un placement licite sans perdre de droits, exigez le formulaire T2033 (REER) ou transfert direct (CELI).",
        "Fixez un rappel annuel aligné sur le Ramadan ou votre date de Hawl pour calculer purification des dividendes et Zakat.",
        "Consultez un savant ou conseiller compétent concernant votre méthode de Zakat entre comptes liquides (CELI) et régimes immobilisés (CRI/retraite)."
      ],
    },
    example: {
      title: "Comparaison sur 15 ans : espèces à 0 % vs actions mondiales filtrées dans un CELI",
      intro:
        "Prenons Nadia, pharmacienne à Moncton, avec 20 000 $ initiaux plus 450 $/mois dans son CELI pendant 15 ans (101 000 $ épargnés). Voyons l'effet d'une inflation annuelle de 2,5 % entre un compte courant à 0 % et un portefeuille d'actions filtrées AAOIFI au rendement net hypothétique de 6,0 %.",
      table: {
        head: ["Approche CELI sur 15 ans", "Capital déposé", "Valeur nominale", "Pouvoir d'achat réel (après 2,5 % d'inflation)", "Impôt annuel CELI"],
        rows: [
          ["Compte sans intérêt (0 %)", "101 000 $", "101 000 $", "~69 700 $ (érodé par l'inflation)", "0 $ (aucune croissance)"],
          ["Actions filtrées AAOIFI (6,0 % net hyp.)", "101 000 $", "~177 700 $", "~122 700 $ (gain réel protégé)", "0 $ (abri fiscal CELI)"],
        ],
      },
      notes: [
        "Les rendements ci-dessus sont strictement hypothétiques à titre éducatif (taux composé annuel effectif de 6,0 %). Les actions fluctuent à court terme.",
        "Laisser 15 ans d'épargne à 0 % protège le chiffre nominal tout en sacrifiant environ 31 % de pouvoir d'achat réel face à une inflation de 2,5 %."
      ],
      conclusion:
        "Éviter le Riba n'oblige pas à subir passivement l'érosion de l'inflation : le filtrage conforme AAOIFI permet d'utiliser pleinement les abris fiscaux canadiens."
    },
    misunderstandings: [
      {
        myth: "Tous les placements boursiers ou fonds communs canadiens contiennent du Riba.",
        reality:
          "Les actions représentent une copropriété dans des entreprises réelles (santé, technologie, industrie). Sous le double filtre AAOIFI (< 33,33 % d'endettement), l'investissement en actions est permis tout en excluant prêts et obligations."
      },
      {
        myth: "Un fonds conforme à la charia garantit des gains positifs chaque année.",
        reality:
          "Aucun fonds d'actions ne garantit le capital à court terme ; les marchés demeurent volatils, d'où l'importance d'un horizon d'au moins 3 à 5 ans."
      },
      {
        myth: "Je dois payer 2,5 % de Zakat même sur une rente employeur à prestations déterminées inaccessible.",
        reality:
          "Les montants bloqués sur lesquels vous n'avez aucun droit légal de retrait avant la retraite ne sont généralement pas zakatables avant d'être encaissés."
      },
    ],
    tradeoffs: [
      "Exclure les banques et assureurs conventionnels entraîne une pondération plus élevée vers la technologie, la santé et l'industrie par rapport au TSX ou au S&P 500.",
      "Détenir un mandat conforme au sein d'un fonds distinct d'assurance comporte des frais de gestion plus élevés qu'un FNB autogéré, en contrepartie de garanties au décès/échéance et d'un règlement hors homologation."
    ],
    questions: [
      "Combien de pouvoir d'achat vos liquidités dormantes à 0 % ont-elles perdu depuis cinq ans ?",
      "Savez-vous utiliser un transfert direct T2033 ou CELI-à-CELI plutôt que de retirer manuellement vos fonds d'une banque conventionnelle ?",
      "Disposez-vous d'une méthode claire et annuelle pour la purification des dividendes et la Zakat ?"
    ],
    faqs: [
      {
        question: "Un CELI, REER ou CELIAPP au Canada peut-il être halal sans CPG ni obligations ?",
        answer:
          "Oui. Ce sont uniquement des enveloppes fiscales enregistrées auprès de l'ARC. Y détenir des fonds d'actions conformes AAOIFI ou des espèces sans intérêt respecte l'absence de Riba tout en profitant de l'abri fiscal."
      },
      {
        question: "Est-ce que je perds mes droits CELI en quittant un CPG conventionnel pour un fonds halal ?",
        answer:
          "Non, à condition d'effectuer un transfert direct d'institution à institution (ou formulaire T2033 pour un REER) sans retirer l'argent dans votre compte bancaire personnel."
      },
      {
        question: "Dois-je payer la Zakat chaque année sur mon REER et mon CELI ?",
        answer:
          "Selon l'avis contemporain majoritaire, un CELI liquide accessible en tout temps est zakatable annuellement (avec votre méthode de valorisation choisie). Pour le REER, la majorité des savants autorisent de déduire l'impôt de retrait latent pour calculer la Zakat sur le montant net réel accessible."
      },
      {
        question: "Existe-t-il des options REEE conformes à la charia recevant la SCEE de 20 % ?",
        answer:
          "Oui. La subvention fédérale SCEE (20 % jusqu'à 500 $/an) s'applique normalement à un REEE détenant des actions islamiques filtrées ou des liquidités non rémunérées, en vérifiant qu'aucun balayage automatique vers un marché monétaire à intérêt n'est activé."
      },
    ],
    invitationAbout: "l'investissement conforme à la charia dans les comptes CELI, REER, CELIAPP et REEE",
    sourceNotes: [
      "Normes internationales de gouvernance et de filtrage financier islamique AAOIFI (Norme 21).",
      "Règles de l'ARC régissant les placements admissibles et transferts directs dans les régimes enregistrés.",
      "Méthodologie publique d'indices islamiques mondiaux et ratios trimestriels de purification."
    ],
  },
};
