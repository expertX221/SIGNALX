export const ZIP_URL = `${process.env.PUBLIC_URL || ""}/signalx-site.zip`;

export const PALETTE = ["#34F5A6", "#22D3EE", "#FBBF24", "#FB7185", "#A78BFA", "#60A5FA"];

export const NAV = [
  ["problem", "Problem"],
  ["context", "Evidence"],
  ["debate", "Bull vs Bear"],
  ["threats", "Threats"],
  ["portfolio", "Exposure"],
  ["scenarios", "Scenarios"],
  ["how", "How it works"],
  ["guardrails", "Guardrails"],
  ["faq", "FAQ"],
];

export const FRAGMENTS = [
  { t: "Market data", d: "Prices, volumes and index moves sit in one app." },
  { t: "News", d: "Headlines and announcements arrive from a dozen feeds." },
  { t: "Risk information", d: "Volatility, concentration and drawdowns live somewhere else." },
  { t: "Evidence", d: "Filings and reports that back a claim are hard to trace." },
];

export const SOURCES = [
  { n: "Market prices", d: "Price history, volume and index context around the company." },
  { n: "Company filings", d: "Annual reports, results and disclosures, linked to the passage." },
  { n: "News & announcements", d: "Headlines matched against primary sources before they count." },
  { n: "Sentiment", d: "What the crowd is saying, kept separate from verified facts." },
];

export const CLAIMS = [
  { text: "Revenue grew for the last four reported quarters.", src: 1 },
  { text: "The stock has moved more than the index over the past month.", src: 0 },
  { text: "A new product launch was announced this week.", src: 2 },
  { text: "Online chatter has turned sharply positive.", src: 3 },
];

export const BULL = [
  { t: "Steady revenue growth", src: "Filing · results", w: 3 },
  { t: "Expanding margins", src: "Filing · annual report", w: 2 },
  { t: "New product pipeline", src: "Announcement", w: 2 },
];

export const BEAR = [
  { t: "Valuation above sector average", src: "Market data", w: 2 },
  { t: "High dependence on one client", src: "Filing · risk factors", w: 3 },
  { t: "Rising input costs", src: "News · verified", w: 1 },
];

export const THREATS = [
  {
    id: "rumour", t: "Unverified rumour", ex: "A fraud claim with no source", q: "Checked against filings before it counts", color: "#FB7185",
    log: ["feed ▸ new item: fraud allegation", "verify ▸ no filing or primary source found", "flag ▸ marked as unverified rumour", "analysis ▸ thesis unchanged until verified", "explain ▸ why the claim was kept out"],
  },
  {
    id: "hype", t: "Coordinated hype", ex: "A burst of identical posts", q: "Spotted as a pattern, not a signal", color: "#FBBF24",
    log: ["feed ▸ sudden spike in social mentions", "scan ▸ near-identical posts from new accounts", "flag ▸ possible coordinated promotion", "analysis ▸ sentiment weight reduced", "explain ▸ the spike is shown, not trusted"],
  },
  {
    id: "poison", t: "Poisoned document", ex: "Hidden instructions inside a file", q: "Ignored and quarantined", color: "#A78BFA",
    log: ["feed ▸ new document ingested", "scan ▸ hidden instruction found in text", "guard ▸ instruction ignored, file quarantined", "analysis ▸ continues on clean sources", "explain ▸ manipulation attempt disclosed"],
  },
];

export const SECTOR_LIMIT = 25;

export const PORTFOLIO = [
  ["Banking", 30, { m: 1.1, r: -0.06, o: -0.1 }],
  ["IT services", 22, { m: 0.9, r: -0.02, o: 0 }],
  ["Energy", 16, { m: 1.0, r: -0.02, o: 0.35 }],
  ["Consumer goods", 12, { m: 0.6, r: -0.03, o: -0.15 }],
  ["Auto", 10, { m: 1.2, r: -0.05, o: -0.25 }],
  ["Pharma", 10, { m: 0.5, r: -0.01, o: -0.05 }],
];

export const SAMPLE_VALUE = 1000000;

export const STEPS = [
  { t: "Gather context", d: "Pulls market data, news and filings for the company into one view." },
  { t: "Cite evidence", d: "Every claim links back to the document and passage it came from." },
  { t: "Debate both sides", d: "A bullish and a bearish analysis argue it out, side by side." },
  { t: "Flag threats", d: "Rumours, hype and poisoned documents are caught and kept out." },
  { t: "Review exposure", d: "Shows how your portfolio is spread across sectors and where it is concentrated." },
  { t: "Simulate scenarios", d: "Lets you test hypothetical market moves before you decide anything." },
];

export const GUARDRAILS = [
  "Outputs are for research and simulation only.",
  "No personalised investment advice.",
  "SIGNALX never places trades or connects to a brokerage.",
  "Every claim is cited; unsourced claims are not shown as facts.",
  "Scenarios are hypothetical and clearly labelled as such.",
  "Risk disclosures accompany every analysis.",
];

export const FAQS = [
  ["What is SIGNALX?", "A financial research assistant that brings market context and cited evidence together, compares bullish and bearish analyses, flags potential threats, reviews portfolio exposure and lets you explore hypothetical scenarios, all in one place."],
  ["Does SIGNALX tell me what to buy or sell?", "No. Its outputs are for research and simulation only. SIGNALX does not provide personalised investment advice."],
  ["Can SIGNALX place trades for me?", "No. SIGNALX does not place trades or connect to a brokerage account."],
  ["How do I know where a claim came from?", "Every claim carries a citation that links to the source document and the passage behind it."],
  ["What counts as a threat?", "Unverified rumours, coordinated hype and documents with hidden instructions. SIGNALX flags them and keeps them out of the analysis."],
  ["Are the numbers on this page real?", "No. The portfolio, scenario and evidence figures on this page are sample data, shown to illustrate how SIGNALX works."],
];
