export type SearchArticle = {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
  keywords: string[];
  sections: { title: string; text: string; blocks?: string[]; anchor?: string }[];
};

export const isSearchIndex = (value: unknown): value is SearchArticle[] =>
  Array.isArray(value) && value.every(article =>
    article && ["id", "title", "description", "category", "url"].every(key => typeof article[key] === "string") &&
    Array.isArray(article.keywords) && article.keywords.every((keyword: unknown) => typeof keyword === "string") &&
    Array.isArray(article.sections) && article.sections.every((section: SearchArticle["sections"][number]) =>
      section && typeof section.title === "string" && typeof section.text === "string" &&
      (section.anchor === undefined || typeof section.anchor === "string") &&
      (section.blocks === undefined || (Array.isArray(section.blocks) && section.blocks.every(block => typeof block === "string")))
    )
  );

export const recommendedQueries = { en: ["Ownership", "Option", "Result", "Traits", "Async", "Cargo"], ko: ["소유권", "Option", "Result", "트레이트", "비동기", "Cargo"] };
export const articleKeywords: Record<string, [string[], string[]]> = {
  "ch0-intro": [
    [
      "Rust",
      "TypeScript",
      "JavaScript",
      "why Rust"
    ],
    [
      "Rust",
      "TypeScript",
      "입문",
      "러스트"
    ]
  ],
  "ch1-mental-model": [
    [
      "memory",
      "garbage collection",
      "GC",
      "stack",
      "heap",
      "compile time"
    ],
    [
      "메모리",
      "가비지 컬렉션",
      "GC",
      "스택",
      "힙",
      "컴파일"
    ]
  ],
  "ch2-syntax": [
    [
      "let",
      "mut",
      "functions",
      "Option",
      "Result",
      "syntax",
      "types",
      "Option<T>",
      "Result<T, E>"
    ],
    [
      "변수",
      "함수",
      "문법",
      "Option",
      "Result",
      "가변성",
      "타입",
      "Option<T>",
      "Result<T, E>"
    ]
  ],
  "ch3-ownership": [
    [
      "ownership",
      "borrowing",
      "lifetime",
      "move",
      "reference",
      "borrow checker"
    ],
    [
      "소유권",
      "빌림",
      "참조",
      "라이프타임",
      "이동",
      "borrow checker"
    ]
  ],
  "ch10-cargo": [
    [
      "Cargo",
      "npm",
      "crates",
      "modules",
      "dependencies"
    ],
    [
      "Cargo",
      "npm",
      "크레이트",
      "모듈",
      "의존성"
    ]
  ],
  "ch6-enums": [
    [
      "enum",
      "match",
      "pattern matching",
      "union",
      "Option",
      "Option<T>"
    ],
    [
      "열거형",
      "패턴 매칭",
      "enum",
      "match",
      "Union",
      "Option",
      "Option<T>"
    ]
  ],
  "ch7-collections": [
    [
      "Vec",
      "HashMap",
      "String",
      "array",
      "collections"
    ],
    [
      "컬렉션",
      "벡터",
      "배열",
      "문자열",
      "Vec",
      "HashMap",
      "String"
    ]
  ],
  "ch8-iterators": [
    [
      "iterator",
      "closure",
      "map",
      "filter",
      "collect"
    ],
    [
      "이터레이터",
      "클로저",
      "map",
      "filter",
      "collect"
    ]
  ],
  "ch9-traits": [
    [
      "trait",
      "interface",
      "generic",
      "generics",
      "impl"
    ],
    [
      "트레이트",
      "인터페이스",
      "제네릭",
      "trait",
      "impl"
    ]
  ],
  "ch12-smart-pointers": [
    [
      "Box",
      "Rc",
      "Arc",
      "RefCell",
      "smart pointers"
    ],
    [
      "스마트 포인터",
      "Box",
      "Rc",
      "Arc",
      "RefCell"
    ]
  ],
  "ch13-concurrency": [
    [
      "async",
      "await",
      "Future",
      "Tokio",
      "thread",
      "Mutex",
      "concurrency"
    ],
    [
      "비동기",
      "동시성",
      "병렬성",
      "스레드",
      "Tokio",
      "Future",
      "Mutex"
    ]
  ],
  "ch4-practical": [
    [
      "Serde",
      "Leptos",
      "React",
      "Zod",
      "API",
      "practical"
    ],
    [
      "실전",
      "Serde",
      "Leptos",
      "React",
      "Zod",
      "API"
    ]
  ],
  "ch11-testing": [
    [
      "test",
      "cargo test",
      "unit test",
      "doc test"
    ],
    [
      "테스트",
      "단위 테스트",
      "cargo test",
      "문서 테스트"
    ]
  ],
  "ch5-roadmap": [
    [
      "roadmap",
      "learning",
      "practice"
    ],
    [
      "로드맵",
      "학습",
      "공부"
    ]
  ],
  "cheat-sheet": [
    [
      "cheat sheet",
      "reference",
      "syntax",
      "PDF",
      "Option<T>",
      "Result<T, E>"
    ],
    [
      "치트시트",
      "문법 비교",
      "PDF",
      "레퍼런스",
      "Option<T>",
      "Result<T, E>"
    ]
  ],
  "glossary": [
    [
      "glossary",
      "terms",
      "reference"
    ],
    [
      "용어",
      "사전",
      "레퍼런스"
    ]
  ]
};

export const normalizeSearch = (value: string) =>
  value.normalize("NFKC").toLocaleLowerCase("ko").trim().replace(/\s+/g, " ");

const separators = /[\s\-‐‑–]+/gu;
const initialPattern = /^[\u1100-\u1112]+$/u;
const compact = (value: string) => value.replace(separators, "");
const initialForm = (value: string) =>
  [...value].map(char => {
    const code = char.charCodeAt(0);
    return code >= 0xac00 && code <= 0xd7a3
      ? String.fromCharCode(0x1100 + Math.floor((code - 0xac00) / 588))
      : char;
  }).join("");

const createQuery = (value: string) => {
  const normalized = normalizeSearch(value);
  const term = compact(normalized);
  const initial = initialPattern.test(term);
  return { normalized, term, initial, valid: /[\p{L}\p{N}]/u.test(term), short: [...term].length === 1 };
};

export const isMultiCharacterQuery = (query: string) => {
  const parsed = createQuery(query);
  return parsed.valid && !parsed.short;
};

type SearchQuery = ReturnType<typeof createQuery>;
const projection = (value: string, initial: boolean) => {
  const normalized = compact(normalizeSearch(value));
  return initial ? initialForm(normalized) : normalized;
};

const matchesQuery = (text: string, query: SearchQuery) =>
  query.valid && projection(text, query.initial).includes(query.term);

export type MatchRange = { start: number; end: number };

const segmenter = new Intl.Segmenter("ko", { granularity: "grapheme" });

export const getMatchRanges = (text: string, value: string): MatchRange[] => {
  const query = createQuery(value);
  if (!query.valid) return [];
  const offsets: MatchRange[] = [];
  let source = "";
  for (const { segment, index } of segmenter.segment(text)) {
    const normalized = projection(segment, query.initial);
    for (let i = 0; i < normalized.length; i++) offsets.push({ start: index, end: index + segment.length });
    source += normalized;
  }
  const ranges: MatchRange[] = [];
  let start = source.indexOf(query.term);
  while (start >= 0) {
    const range = { start: offsets[start].start, end: offsets[start + query.term.length - 1].end };
    const last = ranges.at(-1);
    if (last && last.end > range.start) last.end = Math.max(last.end, range.end);
    else ranges.push(range);
    start = source.indexOf(query.term, start + query.term.length);
  }
  return ranges;
};

export const makeSearchPreview = (text: string, query: string, limit = 160) => {
  const first = getMatchRanges(text, query)[0];
  const start = Math.max(0, (first?.start ?? 0) - 30);
  const end = Math.min(text.length, Math.max(start + limit, first?.end ?? 0));
  return (start ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
};

export const searchArticles = (articles: SearchArticle[], value: string) => {
  const query = createQuery(value);
  if (!query.valid) return [];
  const includes = (text: string) => matchesQuery(text, query);
  return articles.flatMap(article => {
    const titleMatches = includes(article.title);
    const matchedKeywords = article.keywords.filter(includes);
    const descriptionMatches = includes(article.description);
    const categoryMatches = !query.short && includes(article.category);
    const sections = query.short ? [] : article.sections.map(entry => ({
      entry,
      matchedBlock: (entry.blocks ?? [entry.text]).find(includes),
      headingMatches: includes(entry.title),
    }));
    const section = sections.filter(item => item.matchedBlock || item.headingMatches)
      .sort((a, b) => (Number(b.matchedBlock !== undefined) * 2 + Number(b.headingMatches)) - (Number(a.matchedBlock !== undefined) * 2 + Number(a.headingMatches)))[0];
    if (!titleMatches && !matchedKeywords.length && !descriptionMatches && !categoryMatches && !section) return [];
    const score = (titleMatches ? 90 : 0) + (matchedKeywords.length ? 28 : 0) +
      (matchedKeywords.some(keyword => projection(keyword, query.initial) === query.term) ? 35 : 0) +
      (descriptionMatches ? 16 : 0) + (categoryMatches ? 5 : 0) +
      (sections.some(item => item.headingMatches) ? 24 : 0) + (section ? 2 : 0) +
      Math.min(8, sections.filter(item => item.matchedBlock).length);
    const bodyMatches = Boolean(section?.matchedBlock !== undefined || section?.headingMatches);
    const snippet = section?.matchedBlock ?? (section?.headingMatches ? section.entry.title : article.description);
    const target = !titleMatches && section ? section.entry.anchor : undefined;
    return [{ article, score, snippet, target, bodyMatches, titleMatches, matchedKeywords }];
  }).sort((a, b) => b.score - a.score || a.article.title.localeCompare(b.article.title, "ko"));
};

export const relatedQueriesFromMatches = (matches: ReturnType<typeof searchArticles>, query: string, limit = 6) => {
  if (!isMultiCharacterQuery(query)) return [];
  const counts = new Map<string, number>();
  for (const { article, score } of matches.slice(0, 5)) {
    for (const keyword of article.keywords) {
      if (normalizeSearch(keyword) === normalizeSearch(query)) continue;
      counts.set(keyword, (counts.get(keyword) ?? 0) + score);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([keyword]) => keyword);
};

export const relatedQueries = (articles: SearchArticle[], query: string, limit = 6) =>
  relatedQueriesFromMatches(searchArticles(articles, query), query, limit);
