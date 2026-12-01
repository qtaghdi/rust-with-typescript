import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

const site = 'https://rust-with-typescript.qtaghdi.workers.dev';
const image = site + '/og-image.png';
const titles: Record<string, string> = {
  "/": "Learn Rust for TypeScript developers",
  "/ko/": "TypeScript 개발자를 위한 Rust 입문",
  "/ch0-intro/": "Why learn Rust as a TypeScript developer?",
  "/ko/ch0-intro/": "TypeScript 개발자가 Rust를 배우는 이유",
  "/ch1-mental-model/": "How Rust works: GC, ownership and type safety",
  "/ko/ch1-mental-model/": "Rust의 동작 원리: GC, 소유권, 타입 안전성",
  "/ch2-syntax/": "Rust syntax for TypeScript developers",
  "/ko/ch2-syntax/": "Rust 문법 기초: 변수, 함수, Option과 Result",
  "/ch3-ownership/": "Rust ownership, borrowing and lifetimes",
  "/ko/ch3-ownership/": "Rust 소유권, 빌림과 라이프타임",
  "/ch10-cargo/": "Rust Cargo and modules: from npm to crates",
  "/ko/ch10-cargo/": "Rust Cargo와 모듈: npm과 비교",
  "/ch6-enums/": "Rust enums and pattern matching vs TypeScript unions",
  "/ko/ch6-enums/": "Rust 열거형과 패턴 매칭: TypeScript Union 비교",
  "/ch7-collections/": "Rust collections: Vec, HashMap and String",
  "/ko/ch7-collections/": "Rust 컬렉션: Vec, HashMap, String",
  "/ch8-iterators/": "Rust iterators and closures vs JavaScript arrays",
  "/ko/ch8-iterators/": "Rust 이터레이터와 클로저: map, filter, collect",
  "/ch9-traits/": "Rust traits vs TypeScript interfaces",
  "/ko/ch9-traits/": "Rust 트레이트와 TypeScript 인터페이스",
  "/ch12-smart-pointers/": "Rust smart pointers: Box, Rc, Arc and RefCell",
  "/ko/ch12-smart-pointers/": "Rust 스마트 포인터: Box, Rc, Arc, RefCell",
  "/ch13-concurrency/": "Rust concurrency: threads, Mutex and Tokio",
  "/ko/ch13-concurrency/": "Rust 동시성과 병렬성: 스레드, Mutex, Tokio",
  "/ch4-practical/": "Practical Rust examples for TypeScript developers",
  "/ko/ch4-practical/": "Rust 실전 예제: React와 Leptos, Zod와 Serde",
  "/ch11-testing/": "Rust testing: cargo test, unit tests and doc tests",
  "/ko/ch11-testing/": "Rust 테스트: cargo test, 단위·문서 테스트",
  "/ch5-roadmap/": "Rust learning roadmap for TypeScript developers",
  "/ko/ch5-roadmap/": "TypeScript 개발자를 위한 Rust 학습 로드맵",
  "/cheat-sheet/": "Rust cheat sheet for TypeScript developers",
  "/ko/cheat-sheet/": "Rust 치트시트: TypeScript 개발자를 위한 문법 비교표",
  "/glossary/": "Rust and TypeScript glossary",
  "/ko/glossary/": "Rust와 TypeScript 핵심 용어 사전",
  "/contributing/": "Contributing to Rust with TypeScript",
  "/ko/contributing/": "Rust with TypeScript 기여하기"
};

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const path = context.url.pathname.endsWith('/') ? context.url.pathname : context.url.pathname + '/';
  const title = titles[path];
  if (!title || route.isFallback) return;

  // Cloudflare's public beacon identifier is scoped to the production hostname.
  if (context.url.hostname === 'rust-with-typescript.qtaghdi.workers.dev') {
    route.head.push({
      tag: 'script',
      attrs: {
        type: 'module',
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        'data-cf-beacon': JSON.stringify({ token: '496e73a57f464779a81239591ef5b5cf' }),
      },
    });
  }

  const lang = path.startsWith('/ko/') ? 'ko' : 'en';
  const description = route.entry.data.description ?? '';
  const homepage = path === '/' || path === '/ko/';
  const url = site + path;
  const fullTitle = title + ' | Rust with TypeScript';
  const alt = lang === 'ko' ? 'TypeScript 개발자를 위한 Rust 학습 가이드' : 'Learn Rust from the TypeScript you already know';

  const updateMeta = (key: 'name' | 'property', value: string, content: string) => {
    const existing = route.head.find((tag) => tag.tag === 'meta' && tag.attrs?.[key] === value);
    if (existing) existing.attrs = { ...existing.attrs, content };
    else route.head.push({ tag: 'meta', attrs: { [key]: value, content } });
  };

  const titleTag = route.head.find((tag) => tag.tag === 'title');
  if (titleTag) titleTag.content = fullTitle;
  updateMeta('name', 'description', description);
  updateMeta('property', 'og:title', title);
  updateMeta('property', 'og:description', description);
  updateMeta('property', 'og:type', homepage ? 'website' : 'article');
  updateMeta('property', 'og:site_name', 'Rust with TypeScript');
  updateMeta('property', 'og:locale', lang === 'ko' ? 'ko_KR' : 'en_US');
  updateMeta('property', 'og:locale:alternate', lang === 'ko' ? 'en_US' : 'ko_KR');
  updateMeta('property', 'og:image', image);
  updateMeta('property', 'og:image:width', '1200');
  updateMeta('property', 'og:image:height', '630');
  updateMeta('property', 'og:image:alt', alt);
  updateMeta('name', 'twitter:card', 'summary_large_image');
  updateMeta('name', 'twitter:title', title);
  updateMeta('name', 'twitter:description', description);
  updateMeta('name', 'twitter:image', image);
  updateMeta('name', 'twitter:image:alt', alt);

  const structured = homepage ? {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Rust with TypeScript',
    url,
    description,
    inLanguage: lang,
  } : {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    image,
    inLanguage: lang,
    author: { '@type': 'Person', name: 'qtaghdi', url: 'https://github.com/qtaghdi' },
    isPartOf: { '@type': 'WebSite', name: 'Rust with TypeScript', url: site + '/' },
  };

  route.head.push({ tag: 'script', attrs: { type: 'application/ld+json' }, content: JSON.stringify(structured).replace(/</g, '\\u003c') });
});
