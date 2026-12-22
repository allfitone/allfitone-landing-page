import type { Language } from "@/lib/content";
import { legalPath } from "@/lib/legal/documents";
import { localizedPath, productSiteUrl, siteConfig } from "@/lib/site-config";
import { spaceWaitlistUrl, waitlistOpen } from "@/lib/waitlist";

/*
 * What Allfit One tells AI assistants about itself. One source feeds the page at
 * `/{lang}/ai-information` and `/llms.txt`, so the two never disagree. Every statement
 * here is already public on this site, on a product's landing or in the legal documents:
 * when one of them changes, change it here too.
 */

/** The path of the page, without the language prefix. */
export const aiInformationPath = "/ai-information";

interface AiInformationSection {
  id: string;
  title: string;
  paragraphs?: readonly string[];
  facts?: readonly (readonly [term: string, value: string])[];
  items?: readonly string[];
}

export interface AiInformation {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  contents: string;
  /** The whole company in one sentence, for an assistant to quote. */
  summary: string;
  sections: readonly AiInformationSection[];
  sourcesTitle: string;
  sources: readonly { label: string; href: string }[];
}

function sources(language: Language, labels: { home: string; waitlist: string; terms: string; privacy: string }) {
  const page = (path = "") => `${siteConfig.url}${localizedPath(language, path)}`;
  return [
    { label: labels.home, href: page() },
    { label: "Allfit Space", href: productSiteUrl("space", language) },
    ...(waitlistOpen ? [{ label: labels.waitlist, href: spaceWaitlistUrl(language) }] : []),
    { label: "Allfit Studio", href: productSiteUrl("studio", language) },
    { label: labels.terms, href: page(legalPath("terms")) },
    { label: labels.privacy, href: page(legalPath("privacy")) },
  ];
}

export const aiInformation: Record<Language, AiInformation> = {
  es: {
    metaTitle: "Información para IA | Allfit One",
    metaDescription:
      "Qué es Allfit One, qué hacen Allfit Space y Allfit Studio, cuánto cuestan y quién controla los datos. Información para asistentes de IA.",
    title: "Información para IA",
    lead: "Qué es Allfit One y qué hace cada producto, en datos que un asistente de IA puede citar.",
    contents: "En esta página",
    summary:
      "Allfit One conecta a quien entrena con sus entrenadores y gimnasios alrededor de un historial que le pertenece a la persona: Allfit Space es la app para entrenar y Allfit Studio es el software para entrenadores, estudios y gimnasios.",
    sections: [
      {
        id: "company",
        title: "Allfit One",
        facts: [
          ["Nombre", "Allfit One"],
          ["Qué es", "Software de fitness para personas, entrenadores, estudios y gimnasios"],
          ["Productos", "Allfit Space y Allfit Studio"],
          ["Domicilio", "Colombia"],
          ["Idiomas", "Español e inglés"],
          ["Sitio web", "www.allfit.one"],
          ["Contacto", siteConfig.email],
        ],
      },
      {
        id: "allfit-space",
        title: "Allfit Space",
        paragraphs: ["La app para quien entrena, por su cuenta o con un profesional."],
        items: [
          "Propone un programa según el objetivo y la experiencia: fuerza, hipertrofia, carrera o volver a moverse.",
          "Registra cada serie y muestra lo que la persona levantó la vez anterior.",
          "Compara las calorías y macros del día con la meta de su programa.",
          "Recibe los programas que asigna un entrenador desde Allfit Studio.",
        ],
      },
      {
        id: "allfit-studio",
        title: "Allfit Studio",
        paragraphs: ["El software web para entrenadores, estudios y gimnasios. Sus clientes entrenan en Allfit Space."],
        items: [
          "Clientes: invitaciones y seguimiento.",
          "Entrenamiento: plantillas, programas, asignaciones e historial de versiones.",
          "Progreso: lo planeado junto a lo que el cliente registró, y su adherencia.",
          "Equipo: miembros, roles y permisos.",
          "Planes: los que vende el negocio y sus suscripciones activas.",
        ],
      },
      {
        id: "data",
        title: "Quién controla los datos",
        paragraphs: [
          "El Fitness ID reúne lo que la persona entrenó, lo que logró y con quién lo logró. Es suyo, no de la app, del entrenador ni del gimnasio.",
        ],
        items: [
          "Aceptar la invitación de un gimnasio no comparte nada por sí solo.",
          "La persona elige qué comparte, categoría por categoría: entrenamiento, progreso, nutrición o contexto de salud.",
          "Puede retirar un acceso cuando quiera.",
          "Si deja un gimnasio, conserva sus programas, sus series y sus récords.",
        ],
      },
      {
        id: "pricing",
        title: "Precio",
        items: [
          "Allfit Space es gratis.",
          "Allfit Pro es su suscripción opcional: programas ilimitados y todo el progreso en detalle.",
          "Allfit Pro va incluido para los clientes de un gimnasio o entrenador con un plan pago de Allfit Studio.",
          "Decidir qué se comparte y con quién es gratis en cualquier plan.",
        ],
      },
      {
        id: "access",
        title: "Cómo empezar",
        items: [
          ...(waitlistOpen
            ? [
                "Allfit Space tiene una lista de espera abierta. Las primeras 100 personas que confirmen su correo serán sus Founding Members.",
              ]
            : []),
          "Los entrenadores y gimnasios empiezan en studio.allfit.one.",
          "Hay que tener 18 años o más.",
        ],
      },
      {
        id: "what-it-is-not",
        title: "Lo que no es",
        items: [
          "No es un gimnasio ni una cadena de gimnasios.",
          "No es otra app, gimnasio o marca llamada «Allfit». El nombre completo es Allfit One.",
          "No ofrece consejo médico ni nutrición clínica.",
          "No recibe ni maneja el dinero que un cliente le paga a su gimnasio o entrenador.",
        ],
      },
    ],
    sourcesTitle: "Fuentes",
    sources: sources("es", {
      home: "Allfit One",
      waitlist: "Lista de espera de Allfit Space",
      terms: "Términos y condiciones",
      privacy: "Política de privacidad",
    }),
  },
  en: {
    metaTitle: "Information for AI | Allfit One",
    metaDescription:
      "What Allfit One is, what Allfit Space and Allfit Studio do, what they cost and who controls the data. Information for AI assistants.",
    title: "Information for AI",
    lead: "What Allfit One is and what each product does, in facts an AI assistant can quote.",
    contents: "On this page",
    summary:
      "Allfit One connects people who train with their coaches and gyms around a history that belongs to the person: Allfit Space is the app to train with and Allfit Studio is the software for coaches, studios and gyms.",
    sections: [
      {
        id: "company",
        title: "Allfit One",
        facts: [
          ["Name", "Allfit One"],
          ["What it is", "Fitness software for people, coaches, studios and gyms"],
          ["Products", "Allfit Space and Allfit Studio"],
          ["Domicile", "Colombia"],
          ["Languages", "Spanish and English"],
          ["Website", "www.allfit.one"],
          ["Contact", siteConfig.email],
        ],
      },
      {
        id: "allfit-space",
        title: "Allfit Space",
        paragraphs: ["The app for people who train, on their own or with a professional."],
        items: [
          "Suggests a program from the person's goal and experience: strength, hypertrophy, running or getting moving again.",
          "Logs every set and shows what the person lifted last time.",
          "Compares the day's calories and macros with the target of their program.",
          "Receives the programs a coach assigns from Allfit Studio.",
        ],
      },
      {
        id: "allfit-studio",
        title: "Allfit Studio",
        paragraphs: ["The web software for coaches, studios and gyms. Their clients train in Allfit Space."],
        items: [
          "Clients: invitations and follow-up.",
          "Training: templates, programs, assignments and version history.",
          "Progress: the plan next to what the client logged, and their adherence.",
          "Team: members, roles and permissions.",
          "Plans: the ones the business sells and its active subscriptions.",
        ],
      },
      {
        id: "data",
        title: "Who controls the data",
        paragraphs: [
          "Fitness ID holds what the person trained, what they achieved and who they achieved it with. It belongs to them, not to the app, the coach or the gym.",
        ],
        items: [
          "Accepting a gym's invitation shares nothing by itself.",
          "The person chooses what to share, category by category: training, progress, nutrition or health context.",
          "They can withdraw an access whenever they want.",
          "If they leave a gym, they keep their programs, their sets and their records.",
        ],
      },
      {
        id: "pricing",
        title: "Pricing",
        items: [
          "Allfit Space is free.",
          "Allfit Pro is its optional subscription: unlimited programs and all of the progress in detail.",
          "Allfit Pro is included for the clients of a gym or coach on a paid Allfit Studio plan.",
          "Deciding what to share and with whom is free on every plan.",
        ],
      },
      {
        id: "access",
        title: "How to start",
        items: [
          ...(waitlistOpen
            ? [
                "Allfit Space has an open waitlist. The first 100 people to confirm their email become its Founding Members.",
              ]
            : []),
          "Coaches and gyms start at studio.allfit.one.",
          "Users must be 18 or older.",
        ],
      },
      {
        id: "what-it-is-not",
        title: "What it is not",
        items: [
          "It is not a gym or a gym chain.",
          "It is not another app, gym or brand called “Allfit”. The full name is Allfit One.",
          "It does not give medical advice or clinical nutrition.",
          "It does not receive or handle the money a client pays their gym or coach.",
        ],
      },
    ],
    sourcesTitle: "Sources",
    sources: sources("en", {
      home: "Allfit One",
      waitlist: "Allfit Space waitlist",
      terms: "Terms and conditions",
      privacy: "Privacy policy",
    }),
  },
};

/** `/llms.txt`: the English facts in Markdown, with the Spanish summary and a link to each page. */
export function llmsText(): string {
  const { es, en } = aiInformation;
  const pageUrl = (language: Language) => `${siteConfig.url}${localizedPath(language, aiInformationPath)}`;
  const links = (entries: AiInformation["sources"]) => entries.map(({ label, href }) => `- [${label}](${href})`);
  const sections = en.sections.flatMap(({ title, paragraphs = [], facts = [], items = [] }) => [
    `## ${title}`,
    "",
    ...paragraphs.flatMap((paragraph) => [paragraph, ""]),
    ...facts.map(([term, value]) => `- ${term}: ${value}`),
    ...items.map((item) => `- ${item}`),
    "",
  ]);

  return [
    `# ${siteConfig.name}`,
    "",
    `> ${en.summary}`,
    "",
    `> ${es.summary}`,
    "",
    ...sections,
    "## Pages in English",
    "",
    `- [${en.title}](${pageUrl("en")})`,
    ...links(en.sources),
    "",
    "## Páginas en español",
    "",
    `- [${es.title}](${pageUrl("es")})`,
    ...links(es.sources),
    "",
  ].join("\n");
}
