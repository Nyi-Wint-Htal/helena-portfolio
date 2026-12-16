/**
 * All site content lives here. Edit this file to update the portfolio —
 * no component changes needed.
 */

export const profile = {
  name: "Shwe Yamin Oo",
  preferredName: "Helena",
  role: "Aspiring Data Analyst",
  email: "shweyaminoo842006@gmail.com",
  linkedin: "https://www.linkedin.com/in/shwe-yamin-oo-172b18328/",
  location: "Thailand",
  /**
   * CV: drop the PDF at /public/cv/shwe-yamin-oo-cv.pdf and set this to
   * "/cv/shwe-yamin-oo-cv.pdf". While it is null, the CV button becomes a
   * "Request CV" email link instead.
   */
  cvUrl: null as string | null,
};

export const education = {
  institution: "Rangsit University",
  country: "Thailand",
  degree: "B.Sc. Computer Science",
  expectedGraduation: "2029",
  gpa: "3.96",
  gpaScale: "4.00",
};

export type SkillStage = "using" | "learning" | "next";

export type Skill = {
  name: string;
  stage: SkillStage;
  /** Honest, plain-language note shown with the skill. */
  note: string;
};

export type SkillGroup = { category: string; skills: Skill[] };

export const stageLabels: Record<SkillStage, { label: string; detail: string }> = {
  using: { label: "Using", detail: "Intermediate, used regularly" },
  learning: { label: "Learning", detail: "Studying and practising now" },
  next: { label: "Next up", detail: "No practical experience yet" },
};

export const skillGroups: SkillGroup[] = [
  {
    category: "Data & Spreadsheets",
    skills: [
      { name: "Google Sheets", stage: "using", note: "Formulas, sorting, filtering and organising data." },
      { name: "Microsoft Excel", stage: "learning", note: "Interface, core features and formulas, through two Coursera certificates." },
    ],
  },
  {
    category: "Data Querying",
    skills: [{ name: "SQL", stage: "learning", note: "Learning how to select, filter and join tables." }],
  },
  {
    category: "Programming",
    skills: [
      { name: "Python", stage: "learning", note: "Learning the language basics, with data work as the goal." },
      { name: "Java", stage: "learning", note: "Part of the Computer Science coursework." },
    ],
  },
  {
    category: "Visualisation",
    skills: [
      { name: "Power BI", stage: "next", note: "On the roadmap. Not started yet." },
      { name: "Tableau", stage: "next", note: "On the roadmap. Not started yet." },
    ],
  },
];

export type Project = {
  id: string;
  title: string;
  /** "planned" renders as an open slot; "complete" renders as a full project entry. */
  status: "planned" | "complete";
  focus: string;
  tools: string[];
  description?: string;
  link?: string;
};

/**
 * Add real projects here. Change status to "complete" and fill in
 * description/link once a project is finished.
 */
export const projects: Project[] = [
  {
    id: "PRJ-01",
    title: "Spreadsheet analysis",
    status: "planned",
    focus: "Cleaning a public dataset and summarising it with formulas and pivot tables.",
    tools: ["Google Sheets", "Excel"],
  },
  {
    id: "PRJ-02",
    title: "Querying with SQL",
    status: "planned",
    focus: "Asking specific questions of a relational dataset and documenting the answers.",
    tools: ["SQL"],
  },
  {
    id: "PRJ-03",
    title: "Exploratory analysis in Python",
    status: "planned",
    focus: "A first notebook: load, clean, explore and describe what the data shows.",
    tools: ["Python"],
  },
];

/** Real, dated milestones only. */
export const milestones = [
  { date: "Nov 2026", label: "Started in HR at My Way English language center" },
  { date: "27 Nov 2026", label: "Completed Foundations: Data, Data, Everywhere (Google)" },
  { date: "04 Dec 2026", label: "Completed Introduction to Microsoft Excel (project)" },
  { date: "13 Dec 2026", label: "Completed Excel Interface and Basic Features (Microsoft)" },
];

export const experience = [
  {
    role: "HR",
    organization: "My Way English language center",
    start: "Nov 2026",
    end: "Present",
    summary:
      "Working in HR at a language centre, gaining day-to-day exposure to how an organisation runs from the people side.",
    /** Add confirmed responsibilities here; the list is hidden while empty. */
    responsibilities: [] as string[],
  },
];

export type Certificate = {
  title: string;
  issuer: string;
  platform: string;
  type: string;
  date: string;
  isoDate: string;
  verifyUrl: string;
  pdf: string;
  preview: string;
};

export const certificates: Certificate[] = [
  {
    title: "Foundations: Data, Data, Everywhere",
    issuer: "Google",
    platform: "Coursera",
    type: "Course certificate",
    date: "27 Nov 2026",
    isoDate: "2026-11-27",
    verifyUrl: "https://coursera.org/verify/F4NASP06LEFS",
    pdf: "/certificates/google-foundations-data.pdf",
    preview: "/certificates/google-foundations-data.webp",
  },
  {
    title: "Introduction to Microsoft Excel",
    issuer: "Coursera",
    platform: "Coursera",
    type: "Project certificate",
    date: "04 Dec 2026",
    isoDate: "2026-12-04",
    verifyUrl: "https://coursera.org/verify/1YEUS11V079J",
    pdf: "/certificates/introduction-to-microsoft-excel.pdf",
    preview: "/certificates/introduction-to-microsoft-excel.webp",
  },
  {
    title: "Excel Interface and Basic Features",
    issuer: "Microsoft",
    platform: "Coursera",
    type: "Course certificate",
    date: "13 Dec 2026",
    isoDate: "2026-12-13",
    verifyUrl: "https://coursera.org/verify/MYN8S2ZIYSGW",
    pdf: "/certificates/microsoft-excel-interface.pdf",
    preview: "/certificates/microsoft-excel-interface.webp",
  },
];

/** The four stages the page moves through, shown in the stage readout. */
export const stages = ["Raw data", "Explore", "Pattern", "Insight"] as const;
