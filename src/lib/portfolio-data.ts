export type ProjectType = "mobile" | "web";

export type ProjectVisualMode = "phones" | "desktop";

export type ProjectI18nKey =
  | "siac"
  | "delikatessen"
  | "prizio"
  | "petlab"
  | "folium"
  | "equine"
  | "arca";

export type Project = {
  id: string;
  slug: string;
  name: string;
  year: string;
  i18nKey: ProjectI18nKey;
  stack: string[];
  image: string;
  image2: string;
  gallery: string[];
  mobileGallery?: string[];
  type: ProjectType;
  mode: ProjectVisualMode;
  /** Dominio público del deploy, sin protocolo (ej. "folium-labs.com"); `null` si no está desplegado. */
  url: string | null;
  featured: boolean;
};

export const portfolio = {
  name: "Douglas Hedman",
  handle: "douglashedman",
  role: "Full-Stack Developer",
  location: "Tegucigalpa, Honduras",
  email: "douglashedman@yahoo.es",
  phone: "+504 8904 1949",
  whatsapp: "+504 8904 1949",
  social: {
    github: "PickleRickHND",
    linkedin: "douglashedman",
    twitter: "DouglasHedman10",
    instagram: "douglashedman10",
  },
  // Ids de la sección "Experiencia y educación"; los textos viven en messages
  // (`experience.items.<id>`), en orden cronológico inverso.
  experience: ["aduanas", "decorilla", "freelance"],
  education: ["unitec", "ujcv", "codecademy"],
  // Isotipo de cada organización (PNG cuadrado y transparente en `public/img/logos/`,
  // se muestra sobre un recuadro blanco); `null` usa el ícono genérico de trabajo propio.
  logos: {
    aduanas: "/img/logos/aduanas.png",
    decorilla: "/img/logos/decorilla.png",
    freelance: null,
    unitec: "/img/logos/unitec.png",
    ujcv: "/img/logos/ujcv.png",
    codecademy: "/img/logos/codecademy.png",
  },
  resume: {
    en: "/resume/Douglas_Hedman_CV_2026_EN.pdf",
    es: "/resume/Douglas_Hedman_CV_2026_ES.pdf",
  },
  stats: [
    { n: "5+", labelKey: "projectsBuilt" as const },
    { n: "300+", labelKey: "automatedTests" as const },
    { n: "4+", labelKey: "yearsExperience" as const },
    { n: "5", labelKey: "languages" as const },
  ],
  stack: {
    Languages: ["TypeScript", "JavaScript", "Java", "Dart", "Python", "PHP"],
    Frontend: ["Next.js", "React", "Angular", "Flutter", "Tailwind", "Three.js", "Leaflet"],
    Backend: ["Laravel", "Livewire", "Filament", "Spring Boot", "Struts", "Node.js", "FastAPI", "Firebase", "Supabase", "Drizzle"],
    Databases: ["PostgreSQL", "MySQL", "Redis"],
    Testing: ["Cypress", "Playwright", "Vitest", "Pest", "Jest", "Flutter Test"],
    Observability: ["Sentry"],
    DevOps: ["Git", "GitHub Actions", "Vercel", "GCP", "AWS", "Docker", "Terraform"],
    AI: ["Claude Code", "Codex", "Cursor"],
  } satisfies Record<string, string[]>,
} as const;

export const projects: Project[] = [
  {
    id: "siac",
    slug: "siac",
    name: "SIAC",
    year: "2026",
    i18nKey: "siac",
    stack: ["Next.js 16", "Supabase", "Drizzle", "Sentry"],
    image: "/img/portfolio/siac1.png",
    image2: "/img/portfolio/siac2.png",
    gallery: [
      "/img/portfolio/siac1.png",
      "/img/portfolio/siac2.png",
      "/img/portfolio/siac3.png",
      "/img/portfolio/siac4.png",
    ],
    mobileGallery: ["/img/portfolio/siac_m1.png", "/img/portfolio/siac_m2.png"],
    type: "web",
    mode: "desktop",
    url: "sistema-siac.com",
    featured: true,
  },
  {
    id: "delikatessen",
    slug: "delikatessen",
    name: "Delikatessen Honduras",
    year: "2026",
    i18nKey: "delikatessen",
    stack: ["Next.js 16", "React 19", "Tailwind 4", "Resend"],
    image: "/img/portfolio/deli1.png",
    image2: "/img/portfolio/deli2.png",
    gallery: [
      "/img/portfolio/deli1.png",
      "/img/portfolio/deli2.png",
      "/img/portfolio/deli3.png",
      "/img/portfolio/deli4.png",
    ],
    mobileGallery: ["/img/portfolio/deli_m1.png", "/img/portfolio/deli_m2.png"],
    type: "web",
    mode: "desktop",
    url: "delikatessenhn.com",
    featured: true,
  },
  {
    id: "prizio",
    slug: "prizio",
    name: "Prizio",
    year: "2025",
    i18nKey: "prizio",
    stack: ["Flutter", "Firebase", "FastAPI", "GCP", "Sentry"],
    image: "/img/portfolio/prizio_home.png",
    image2: "/img/portfolio/prizio_busqueda.png",
    gallery: [
      "/img/portfolio/prizio_home.png",
      "/img/portfolio/prizio_busqueda.png",
      "/img/portfolio/prizio_listas.png",
      "/img/portfolio/prizio_tiendas.png",
    ],
    type: "mobile",
    mode: "phones",
    url: null,
    featured: true,
  },
  {
    id: "petlab",
    slug: "petlab",
    name: "PetLab HN",
    year: "2026",
    i18nKey: "petlab",
    stack: ["Laravel", "Livewire", "Filament", "Tailwind", "MySQL"],
    image: "/img/portfolio/petlab1.png",
    image2: "/img/portfolio/petlab2.png",
    gallery: [
      "/img/portfolio/petlab1.png",
      "/img/portfolio/petlab2.png",
      "/img/portfolio/petlab3.png",
      "/img/portfolio/petlab4.png",
      "/img/portfolio/petlab5.png",
    ],
    mobileGallery: [
      "/img/portfolio/petlab_m1.png",
      "/img/portfolio/petlab_m2.png",
      "/img/portfolio/petlab_m3.png",
    ],
    type: "web",
    mode: "desktop",
    url: null,
    featured: true,
  },
  {
    id: "folium",
    slug: "folium",
    name: "Folium Labs",
    year: "2026",
    i18nKey: "folium",
    stack: ["Next.js 16", "TypeScript", "MDX", "Resend"],
    image: "/img/portfolio/folium1.png",
    image2: "/img/portfolio/folium2.png",
    gallery: [
      "/img/portfolio/folium1.png",
      "/img/portfolio/folium2.png",
      "/img/portfolio/folium3.png",
    ],
    mobileGallery: [
      "/img/portfolio/folium4.png",
      "/img/portfolio/folium5.png",
    ],
    type: "web",
    mode: "desktop",
    url: "folium-labs.com",
    featured: false,
  },
  {
    id: "equine",
    slug: "equine",
    name: "Equine Digestive Atlas",
    year: "2026",
    i18nKey: "equine",
    stack: ["Next.js 16", "React Three Fiber", "Three.js", "Blender"],
    image: "/img/portfolio/equine1.png",
    image2: "/img/portfolio/equine2.png",
    gallery: [
      "/img/portfolio/equine1.png",
      "/img/portfolio/equine2.png",
    ],
    mobileGallery: ["/img/portfolio/equine_m1.png"],
    type: "web",
    mode: "desktop",
    url: null,
    featured: false,
  },
  {
    id: "arca",
    slug: "arca",
    name: "El Arca Honduras",
    year: "2024",
    i18nKey: "arca",
    stack: ["Next.js", "TypeScript", "Tailwind", "i18n"],
    image: "/img/portfolio/arca1.png",
    image2: "/img/portfolio/arca2.png",
    gallery: [
      "/img/portfolio/arca1.png",
      "/img/portfolio/arca2.png",
      "/img/portfolio/arca3.png",
    ],
    mobileGallery: [
      "/img/portfolio/arca_m1.png",
      "/img/portfolio/arca_m2.png",
    ],
    type: "web",
    mode: "desktop",
    url: "elarcadehonduras.org",
    featured: false,
  },
];

const BY_SLUG = new Map(projects.map((p) => [p.slug, p]));

export function getProject(slug: string): Project | undefined {
  return BY_SLUG.get(slug);
}

/** URL absoluta del sitio en producción, o `null` si el proyecto no está desplegado. */
export function getProjectHref(project: Pick<Project, "url">): string | null {
  return project.url ? `https://${project.url}` : null;
}

/** Returns the next project in ordered list, or `null` when we're at the end. */
export function getNextProject(slug: string): Project | null {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0 || i === projects.length - 1) return null;
  return projects[i + 1];
}
