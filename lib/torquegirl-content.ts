export type ArticleSummary = {
  slug: string;
  path: string;
  title: string;
  seoTitle?: string;
  description: string;
  category: string;
  topics: string[];
  date: string;
  updatedDate?: string;
  readingTime: string;
  heroImage: string;
  heroWidth: number;
  heroHeight: number;
  heroAlt: string;
};

export const nascarV8Article: ArticleSummary = {
  slug: "how-a-nascar-v8-engine-works",
  path: "/engines/how-a-nascar-v8-engine-works",
  title: "How a NASCAR V8 Engine Works",
  description: "Explore how a NASCAR-style V8 racing engine works, from airflow and combustion to torque, cooling, lubrication and race-ready durability.",
  category: "Engines",
  topics: ["Motorsport", "V8", "Powertrain"],
  date: "2026-09-21",
  updatedDate: "2026-12-14",
  readingTime: "9 min read",
  heroImage: "/images/articles/torquegirl-nascar-v8-hero.webp",
  heroWidth: 1672,
  heroHeight: 941,
  heroAlt: "TorqueGirl presenting the V8 engine bay of a stock car in a motorsport workshop.",
};

export const turboVsSuperchargerArticle: ArticleSummary = {
  slug: "turbocharger-vs-supercharger",
  path: "/engines/turbocharger-vs-supercharger",
  title: "Turbocharger vs Supercharger: What’s the Difference?",
  description: "Learn how turbochargers and superchargers work, where their driving energy comes from, and how boost, response, heat and efficiency differ.",
  category: "Engines",
  topics: ["Technology", "Performance"],
  date: "2026-09-21",
  updatedDate: "2026-10-03",
  readingTime: "10 min read",
  heroImage: "/images/articles/torquegirl-turbo-vs-supercharger-hero.webp",
  heroWidth: 1672,
  heroHeight: 941,
  heroAlt: "TorqueGirl comparing a turbocharger and supercharger on a performance workshop bench.",
};

export const toyota2JzArticle: ArticleSummary = {
  slug: "toyota-2jz-gte-tuning-legend",
  path: "/engines/toyota-2jz-gte-tuning-legend",
  title: "Toyota 2JZ-GTE: Why This 30-Year-Old Engine Is Still a Tuning Legend",
  seoTitle: "Toyota 2JZ-GTE: Why It’s a Tuning Legend",
  description: "Discover the engineering, durability, tuning headroom and Supra connection that made Toyota's 2JZ-GTE a lasting performance legend.",
  category: "Engine Legends",
  topics: ["Toyota", "2JZ", "Supra"],
  date: "2026-09-22",
  updatedDate: "2026-10-03",
  readingTime: "12 min read",
  heroImage: "/images/articles/torquegirl-2jz-gte-hero.webp",
  heroWidth: 1672,
  heroHeight: 941,
  heroAlt: "TorqueGirl standing beside a Toyota 2JZ-GTE engine on a workshop stand.",
};

export const formulaDownforceArticle: ArticleSummary = {
  slug: "how-formula-1-car-creates-downforce",
  path: "/technology/how-formula-1-car-creates-downforce",
  title: "How a Formula 1 Car Creates Downforce",
  description: "Learn how Formula 1 cars use wings, ground-effect floors, diffusers and aerodynamic balance to turn airflow into cornering performance.",
  category: "Technology",
  topics: ["Motorsport", "Aerodynamics", "Formula Racing"],
  date: "2026-09-22",
  readingTime: "13 min read",
  heroImage: "/images/articles/torquegirl-formula-downforce-hero.webp",
  heroWidth: 1672,
  heroHeight: 941,
  heroAlt: "TorqueGirl examining a Formula-style race car and its aerodynamic surfaces in a motorsport workshop.",
};

export const obd2Article: ArticleSummary = {
  slug: "what-is-an-obd2-scanner",
  path: "/technology/what-is-an-obd2-scanner",
  title: "What Is an OBD2 Scanner? A Beginner’s Guide to Diagnosing Your Car",
  seoTitle: "What Is an OBD2 Scanner? A Beginner’s Guide",
  description: "Learn what an OBD2 scanner does, where it plugs in, how diagnostic trouble codes work, and how to use scan data without guessing at parts.",
  category: "Technology",
  topics: ["OBD2", "Diagnostics", "Automotive Technology"],
  date: "2026-09-22",
  updatedDate: "2026-10-03",
  readingTime: "14 min read",
  heroImage: "/images/articles/torquegirl-obd2-scanner-hero.webp",
  heroWidth: 1672,
  heroHeight: 941,
  heroAlt: "TorqueGirl using an OBD2 scanner to diagnose a car.",
};

export const obd2ComparisonArticle: ArticleSummary = {
  slug: "obd2-scanner-vs-code-reader",
  path: "/technology/obd2-scanner-vs-code-reader",
  title: "OBD2 Scanner vs Code Reader: What’s the Difference?",
  description: "Compare a basic OBD2 code reader with an advanced scan tool, from generic trouble codes and live data to ABS, SRS, service functions, and bidirectional controls.",
  category: "Technology",
  topics: ["OBD2", "Diagnostics", "Scan Tools"],
  date: "2026-09-22",
  updatedDate: "2026-10-03",
  readingTime: "12 min read",
  heroImage: "/images/articles/torquegirl-obd2-scanner-vs-code-reader-hero.webp",
  heroWidth: 1672,
  heroHeight: 941,
  heroAlt: "TorqueGirl comparing a basic OBD2 code reader with an advanced automotive scan tool.",
};

export const obd2DtcArticle: ArticleSummary = {
  slug: "how-to-read-obd2-codes",
  path: "/technology/how-to-read-obd2-codes",
  title: "How to Read OBD2 Codes: P, B, C and U Codes Explained",
  seoTitle: "How to Read OBD2 Codes: P, B, C and U",
  description: "Learn how to read OBD2 diagnostic trouble codes, understand P, B, C and U code families, and use code information as the beginning of diagnosis—not a parts list.",
  category: "Technology",
  topics: ["OBD2", "DTC", "Diagnostics"],
  date: "2026-09-22",
  updatedDate: "2026-10-03",
  readingTime: "13 min read",
  heroImage: "/images/articles/torquegirl-read-obd2-codes-hero.webp",
  heroWidth: 1672,
  heroHeight: 941,
  heroAlt: "TorqueGirl reading OBD2 diagnostic trouble codes on an automotive scan tool.",
};

export const obd2LiveDataArticle: ArticleSummary = {
  slug: "how-to-analyze-obd2-live-data-and-logs",
  path: "/technology/how-to-analyze-obd2-live-data-and-logs",
  title: "How to Analyze OBD2 Live Data and Logs",
  description: "Learn how to record and read OBD2 live-data logs, compare RPM, throttle, fuel trims, coolant and oxygen-sensor data, and find useful patterns without jumping to conclusions.",
  category: "Technology",
  topics: ["OBD2", "Live Data", "Diagnostics"],
  date: "2026-09-23",
  updatedDate: "2026-12-14",
  readingTime: "12 min read",
  heroImage: "/images/articles/meter2.webp",
  heroWidth: 1400,
  heroHeight: 788,
  heroAlt: "Torque Girl reviewing synchronized OBD2 live-data graphs on a laptop in a workshop.",
};

export const obd2RecordingArticle: ArticleSummary = {
  slug: "how-to-record-and-export-obd2-logs",
  path: "/technology/how-to-record-and-export-obd2-logs",
  title: "How to Record and Export OBD2 Logs",
  description: "Prepare a useful OBD2 recording: choose channels, capture safe operating context, preserve timestamps and units, and export a log for local analysis.",
  category: "Technology",
  topics: ["OBD2", "Data Logging", "Live Data"],
  date: "2026-10-03",
  updatedDate: "2026-12-14",
  readingTime: "8 min read",
  heroImage: "/images/articles/meter1.webp",
  heroWidth: 1400,
  heroHeight: 788,
  heroAlt: "Torque Girl preparing an OBD2 recording beside a vehicle in a workshop.",
};

export const offTrackGolfDay: ArticleSummary = {
  slug: "golf-day",
  path: "/off-track/golf-day",
  title: "Off Track: Torque Girl’s Golf Day",
  description: "Torque Girl steps away from machines for a day on the golf course—a short story about curiosity, focus, learning and enjoying something new.",
  category: "Off Track",
  topics: ["Golf", "Off Track", "Curiosity"],
  date: "2026-09-24",
  readingTime: "3 min read",
  heroImage: "/images/articles/golf1.webp",
  heroWidth: 1400,
  heroHeight: 933,
  heroAlt: "Torque Girl choosing a golf club beside her golf bag on a quiet course.",
};

export const offTrackStories: ArticleSummary[] = [offTrackGolfDay];

export const articles: ArticleSummary[] = [toyota2JzArticle, turboVsSuperchargerArticle, nascarV8Article];
export const technologyArticles: ArticleSummary[] = [obd2RecordingArticle, obd2LiveDataArticle, obd2DtcArticle, obd2ComparisonArticle, obd2Article, formulaDownforceArticle];

// Category arrays remain the registry; labels such as Engine Legends are not URL roots.
export const allArticles: ArticleSummary[] = [...articles, ...technologyArticles, ...offTrackStories];

/** ISO publication dates sort newest first; equal dates retain registry order. Never mutate the source. */
export function getLatestArticles(source: readonly ArticleSummary[] = allArticles, limit = 3): ArticleSummary[] {
  return [...source].sort((a, b) => b.date.localeCompare(a.date)).slice(0, Math.max(0, Math.floor(limit)));
}

// Product discovery shares the editorial registry; tools are not published stories.
export const obd2AnalyzerTool = {
  action: 'Analyze OBD2 logs', title: 'OBD2 Log Analyzer', path: '/tools/obd2-log-analyzer', label: 'Analyze / Observe / Retest',
  description: 'Inspect recorded signals, timing and quality. Compare runs and save observations, compact evidence and next tests in a browser-local notebook.',
  image: obd2LiveDataArticle.heroImage, imageAlt: obd2LiveDataArticle.heroAlt,
};
export const torquePowerExplorerTool = {
  action: 'Calculate torque & power', title: 'Torque-Power Explorer', path: '/tools/torque-power-explorer', label: 'Explore / Torque / Power / RPM',
  description: 'Calculate torque or power at an RPM. Plot supplied samples, inspect the numbers and see why sampled torque and power peaks can differ.',
  image: nascarV8Article.heroImage, imageAlt: nascarV8Article.heroAlt,
};
export const tools = [obd2AnalyzerTool, torquePowerExplorerTool] as const;
