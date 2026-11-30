/**
 * The claim checker on the built site (R1, D1 of SPEC-WEB-2026-11-28-001; R2, R4 of SPEC-NOOKBAR-2026-11-30-001):
 * every page's text is scanned for phrases no page may carry, for links into NookBar's repository other than its latest
 * release, for Vietnamese on English pages, and for figures that the truth list (`src/data/facts.ts`) does not hold;
 * each home page must carry the download section. The text is what a visitor sees or hears: the text between tags,
 * the labels and titles of elements, the page's description and social card, and its JSON-LD.
 */
import { NOOKBAR_RELEASE, RELEASE_CHIPS } from "../data/facts.ts";

export interface ClaimViolation {
  readonly page: string;
  readonly rule: string;
  readonly excerpt: string;
}

export interface ForbiddenPhrase {
  readonly id: string;
  readonly pattern: RegExp;
  readonly reason: string;
  /** A negation just before the match, in its own clause, makes it true ("not notarized"). */
  readonly negatable?: boolean;
}

/** Phrases no page carries (R1.a of SPEC-WEB-2026-11-28-001, R4 of SPEC-NOOKBAR-2026-11-30-001). */
export const FORBIDDEN_PAGE_PHRASES: readonly ForbiddenPhrase[] = [
  { id: "developer-id", pattern: /developer\s*id/i, reason: "NookBar has no Developer ID: its builds are signed ad hoc" },
  // "công chứng" is how Vietnamese copy says notarized (validate.ts refuses it in the data too).
  {
    id: "notarized",
    pattern: /notari[sz]|công\s+chứng/i,
    reason: "NookBar's builds are not notarized: only a negated mention is true",
    negatable: true,
  },
  {
    id: "scanner-read-only",
    pattern:
      /NookBarScanner[^.!?\n]{0,80}(?:read-only|chỉ đọc)|(?:read-only|chỉ đọc)[^.!?\n]{0,80}NookBarScanner/i,
    reason: "NookBarScanner reads other apps and also presses an item that has no room",
  },
];

/**
 * Links into NookBar's repository under any owner, its former name `Lucasvu-Labs/nookbar` included: only its latest
 * release may be linked (R4.c of SPEC-NOOKBAR-2026-11-30-001), and no policy contact links it (R2.a).
 */
export const NOOKBAR_REPO_HREF = /^https?:\/\/github\.com\/[^/?#]+\/nookbar(?:[/?#.]|$)/i;

const NEGATION = /\b(?:not|never|no|without|isn't|doesn't|won't|zero)\b|không|chưa|chẳng/i;
/** What ends a clause, so a negation before it reaches no claim after it ("Not notarized today, notarized later"). */
const CLAUSE_BREAK = /[,;:.!?·()—–\n]/;

/** Whether one of the three words before `index`, in the same clause, negates what stands there. */
function negatedAt(text: string, index: number): boolean {
  const before = text.slice(0, index).split(CLAUSE_BREAK).pop()!;
  return NEGATION.test(before.trim().split(/\s+/).slice(-3).join(" "));
}

/** Where `pattern` first states its claim in `text`: a match, not negated when the claim may be negated. */
export function claimIndex(pattern: RegExp, negatable: boolean, text: string): number | undefined {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  for (const match of text.matchAll(new RegExp(pattern.source, flags))) {
    if (!negatable || !negatedAt(text, match.index)) return match.index;
  }
  return undefined;
}

/** Letters only Vietnamese uses, which an English page must not show (R5.a). */
const VIETNAMESE_LETTERS =
  /[ăâđêôơưạảãấầẩẫậắằẳẵặẹẻẽếềểễệỉịĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i;

/** The Vietnamese an English page may show: the language's own name in the locale switch. */
const VIETNAMESE_ALLOWED_ON_ENGLISH = ["Tiếng Việt"];

const ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  middot: "·",
  rarr: "→",
  larr: "←",
  ndash: "–",
  mdash: "—",
  times: "×",
  hellip: "…",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name.startsWith("#x") || name.startsWith("#X")) return String.fromCodePoint(parseInt(name.slice(2), 16));
    if (name.startsWith("#")) return String.fromCodePoint(parseInt(name.slice(1), 10));
    return ENTITIES[name.toLowerCase()] ?? whole;
  });
}

/** The page without its comments and without the elements that hold a live value, such as a scroll progress. */
function withoutLiveValues(html: string): string {
  return (
    html
      .replace(/<!--[\s\S]*?-->/g, " ")
      // A live value the page computes is no claim: its element says so, and its attributes go with it.
      .replace(/<(\w+)\b[^>]*\bdata-claims-ignore\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
  );
}

const fold = (text: string) => decodeEntities(text).replace(/\s+/g, " ").trim();

/** A page's visible text: scripts, styles, templates, comments and tags removed, entities decoded, spaces folded. */
export function visibleText(html: string): string {
  const stripped = withoutLiveValues(html)
    .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return fold(stripped);
}

/**
 * The text a visitor reads or hears outside the text between tags (fx-22): the labels, alternatives, titles and
 * placeholders of elements, the description and social card meta values, and every string of the JSON-LD that is
 * not a link or a type. A policy's hashes and other machine values are no copy.
 */
export function attributeTexts(html: string): string[] {
  const kept = withoutLiveValues(html);
  const texts: string[] = [];
  const markup = kept.replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, " ");
  for (const match of markup.matchAll(/<[^>]+>/g)) {
    const tag = match[0];
    for (const attribute of tag.matchAll(/\s(aria-label|alt|title|placeholder)\s*=\s*"([^"]*)"/gi)) {
      texts.push(fold(attribute[2] ?? ""));
    }
    if (/^<meta\b/i.test(tag) && /\s(?:name|property)\s*=\s*"(?:description|og:[\w:]+|twitter:[\w:]+)"/i.test(tag)) {
      const content = /\scontent\s*=\s*"([^"]*)"/i.exec(tag)?.[1];
      if (content !== undefined) texts.push(fold(content));
    }
  }
  for (const block of kept.matchAll(/<script\b[^>]*type\s*=\s*"application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    texts.push(...jsonStrings(block[1] ?? ""));
  }
  return texts.filter((text) => text !== "");
}

function jsonStrings(source: string): string[] {
  let value: unknown;
  try {
    value = JSON.parse(source);
  } catch {
    return [source];
  }
  const found: string[] = [];
  const visit = (node: unknown, key: string) => {
    if (typeof node === "string") {
      if (!key.startsWith("@") && !/^(?:https?:|mailto:|\/)/.test(node)) found.push(fold(node));
    } else if (Array.isArray(node)) {
      for (const item of node) visit(item, key);
    } else if (node && typeof node === "object") {
      for (const [name, item] of Object.entries(node)) visit(item, name);
    }
  };
  visit(value, "");
  return found;
}

/** Every link target on the page. */
export function hrefs(html: string): string[] {
  return [...html.matchAll(/\bhref\s*=\s*"([^"]*)"/gi)].map((match) => decodeEntities(match[1] ?? ""));
}

/**
 * Each unit the checker reads and the short unit its figure is written with, so "5 seconds", "5-second" and "5 giây"
 * all read "5 s" (fx-20).
 */
const UNIT_SPELLINGS: Readonly<Record<string, string>> = {
  milliseconds: "ms",
  millisecond: "ms",
  "mili giây": "ms",
  ms: "ms",
  seconds: "s",
  second: "s",
  secs: "s",
  sec: "s",
  giây: "s",
  s: "s",
  minutes: "min",
  minute: "min",
  mins: "min",
  phút: "min",
  min: "min",
  hours: "h",
  hour: "h",
  hrs: "h",
  hr: "h",
  giờ: "h",
  h: "h",
  points: "pt",
  point: "pt",
  pt: "pt",
  pixels: "px",
  pixel: "px",
  px: "px",
  bytes: "byte",
  byte: "byte",
  kb: "kb",
  mb: "mb",
  gb: "gb",
  inches: "inch",
  inch: "inch",
  // An inch mark, straight or typographic: "MacBook Pro 14\"" states 14 inch (fx-20).
  '"': "inch",
  "″": "inch",
  hz: "hz",
  fps: "fps",
  k: "k",
  "%": "%",
  "°": "°",
};

/**
 * Nouns whose count is a product figure, and the word its token uses: "up to 200 stateful rules" reads "200 rule"
 * (fx-21). Up to two of the modifiers below, such as "optional" or "context", may stand between the number and the
 * noun; any other word ends the count, so "64-bit tagged events" or "380 pt với biểu tượng" count nothing.
 */
const COUNTED_SPELLINGS: Readonly<Record<string, string>> = {
  rules: "rule",
  rule: "rule",
  "quy tắc": "rule",
  profiles: "profile",
  profile: "profile",
  layouts: "profile",
  "hồ sơ": "profile",
  triggers: "trigger",
  trigger: "trigger",
  events: "trigger",
  "sự kiện": "trigger",
  displays: "display",
  display: "display",
  uuids: "display",
  uuid: "display",
  "màn hình": "display",
  commands: "command",
  command: "command",
  lệnh: "command",
  actions: "action",
  action: "action",
  intents: "action",
  "hành động": "action",
  routes: "route",
  route: "route",
  endpoints: "route",
  symbols: "symbol",
  symbol: "symbol",
  "biểu tượng": "symbol",
  characters: "char",
  chars: "char",
  char: "char",
  "ký tự": "char",
  panes: "pane",
  pane: "pane",
  "chuyên mục": "pane",
  "mục cài đặt": "pane",
  workspaces: "workspace",
  workspace: "workspace",
  "không gian": "workspace",
  styles: "style",
  style: "style",
  "phong cách": "style",
  stylepresets: "preset",
  presets: "preset",
  preset: "preset",
  looks: "preset",
  "bộ mẫu": "preset",
  permissions: "permission",
  permission: "permission",
  grants: "permission",
  quyền: "permission",
  features: "feature",
  feature: "feature",
  capabilities: "feature",
  "tính năng": "feature",
};

const COUNT_MODIFIERS = [
  "optional",
  "stateful",
  "context",
  "customizable",
  "top",
  "native",
  "app",
  "bluetooth",
  "curated",
  "saved",
  "nookbar",
  "loại",
  "nguồn",
];

const alternation = (spellings: Readonly<Record<string, string>>) =>
  Object.keys(spellings)
    .sort((a, b) => b.length - a.length)
    .map((spelling) => spelling.replace(/\s+/g, String.raw`\s+`))
    .join("|");
const spellingKey = (written: string) => written.toLowerCase().replace(/\s+/g, " ");

// A unit is a whole word: "3 sự kiện" holds no "3 s" (the u flag makes the letter classes Unicode). A hyphen may join
// the number and the unit: "a 5-second wait" states 5 s.
const NUMBER_WITH_UNIT = new RegExp(
  String.raw`(?<![\p{L}\p{N}_.])(\d+(?:[.,]\d+)?(?:\s?[-–/]\s?\d+(?:[.,]\d+)?)?)(?:\s|-)?(${alternation(UNIT_SPELLINGS)})(?![\p{L}\p{N}_])`,
  "giu",
);
// A clock's minutes are no count: "9:41 Màn hình" names no display.
const COUNT = new RegExp(
  String.raw`(?<![\p{L}\p{N}_.:])(\d+)(?:\s|-)(?:(?:${COUNT_MODIFIERS.join("|")})\s){0,2}(${alternation(COUNTED_SPELLINGS)})(?![\p{L}\p{N}_])`,
  "giu",
);
const SIZE = /(?<![\p{L}\p{N}_.:])(\d+)\s?×\s?(\d+)(?![\p{N}])/gu;

/**
 * The figures in `text`: each number with a unit as "<number> <unit>" (lower case, a decimal point), each count as
 * "<number> <noun>", and each size as "<width>×<height>".
 */
export function claimNumbers(text: string): string[] {
  const found: string[] = [];
  for (const match of text.matchAll(NUMBER_WITH_UNIT)) {
    const number = (match[1] ?? "").replace(/,/g, ".").replace(/\s?([-–/])\s?/g, "$1").replace(/–/g, "-");
    found.push(`${number} ${UNIT_SPELLINGS[spellingKey(match[2] ?? "")]}`);
  }
  for (const match of text.matchAll(COUNT)) {
    found.push(`${match[1]} ${COUNTED_SPELLINGS[spellingKey(match[2] ?? "")]}`);
  }
  for (const match of text.matchAll(SIZE)) found.push(`${match[1]}×${match[2]}`);
  return found;
}

/** What the home page's download section misses: its link to the latest release, a disk image or the command. */
function downloadSectionGaps(html: string): string[] {
  const gaps: string[] = [];
  const linked = [...html.matchAll(/<a\b[^>]*>/gi)].some(([tag]) => {
    const href = /\shref\s*=\s*"([^"]*)"/i.exec(tag)?.[1];
    return /\sdata-download\b/i.test(tag) && href !== undefined && decodeEntities(href) === NOOKBAR_RELEASE.url;
  });
  if (!linked) gaps.push(`no data-download link to ${NOOKBAR_RELEASE.url}`);
  // The names as a visitor reads them: a <version> that reached the page as a tag is gone from the text.
  const shown = visibleText(html);
  for (const file of [...RELEASE_CHIPS.map((chip) => NOOKBAR_RELEASE.diskImages[chip]), NOOKBAR_RELEASE.quarantineCommand]) {
    if (!shown.includes(file)) gaps.push(`no ${file}`);
  }
  return gaps;
}

/** What is wrong on one built page, `page` being its path in the site. */
export function checkPage(page: string, html: string, allowedNumbers: ReadonlySet<string>): ClaimViolation[] {
  // Each text on its own line, so no phrase reads across a label and the text beside it.
  const text = [visibleText(html), ...attributeTexts(html)].join("\n");
  const violations: ClaimViolation[] = [];
  for (const phrase of FORBIDDEN_PAGE_PHRASES) {
    const index = claimIndex(phrase.pattern, phrase.negatable ?? false, text);
    if (index !== undefined) violations.push({ page, rule: phrase.id, excerpt: excerptAround(text, index) });
  }
  for (const href of hrefs(html)) {
    if (NOOKBAR_REPO_HREF.test(href) && href !== NOOKBAR_RELEASE.url) {
      violations.push({ page, rule: "repo-link", excerpt: href });
    }
  }
  if (/^\/?en(?:\/|$)/.test(page) || /\blang="en"/.test(html.slice(0, 400))) {
    let english = text;
    for (const allowed of VIETNAMESE_ALLOWED_ON_ENGLISH) english = english.split(allowed).join(" ");
    const match = VIETNAMESE_LETTERS.exec(english);
    if (match) violations.push({ page, rule: "vietnamese-on-english-page", excerpt: excerptAround(english, match.index) });
  }
  // Each home page links the latest release and names each disk image and the first open's command (R2 of
  // SPEC-NOOKBAR-2026-11-30-001).
  if (/^\/(?:vi|en)$/.test(page)) {
    for (const excerpt of downloadSectionGaps(html)) violations.push({ page, rule: "download-call-to-action", excerpt });
  }
  for (const number of new Set(text.split("\n").flatMap(claimNumbers))) {
    if (!allowedNumbers.has(number)) violations.push({ page, rule: "number-not-in-truth-list", excerpt: number });
  }
  return violations;
}

function excerptAround(text: string, index: number): string {
  return text.slice(Math.max(0, index - 40), index + 60).replace(/\n/g, " · ");
}
