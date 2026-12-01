import cheatSheet from "../data/cheat-sheet.json";
import { getCollection, render } from "astro:content";
import { articleKeywords, type SearchArticle } from "../features/search/search-index";

export const prerender = true;

const clean = (text: string) => text
  .replace(/<\/?(?:div|span|a|img|br|p|strong|em|ul|li|section|code|pre|table|thead|tbody|tr|th|td|details|summary|Aside|CheatSheet)(?:\s[^>]*)?\s*\/?>/g, " ")
  .replace(/!?(?:\[([^\]]*)\])\([^)]*\)/g, "$1")
  .replace(/^[\s#>|*-]+/gm, "")
  .replace(/[`*_]/g, "")
  .replace(/\s+/g, " ")
  .trim();

const sectionsOf = (body: string, headings: { text: string; slug: string }[]) => {
  const sections: SearchArticle["sections"] = [];
  const source = body.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, " ")
    .replace(/^import .*$/gm, "")
    .replace(/<ExampleFrame[\s\S]*?<\/ExampleFrame>/g, "");
  let title = "";
  let lines: string[] = [];
  const flush = () => {
    const blocks = lines.join("\n").split(/\n\s*\n|\n(?=\s*(?:[-*+] |\d+\. |\|))/)
      .flatMap(block => block.trim().startsWith("|") ? block.split("|") : [block])
      .map(clean).filter(Boolean);
    const text = blocks.join(" ");
    if (text || title) sections.push({ title, text, blocks, anchor: headings.find((heading) => clean(heading.text) === title)?.slug });
    lines = [];
  };
  for (const line of source.split("\n")) {
    const heading = line.match(/^#{2,6}\s+(.+)$/);
    if (heading) {
      flush();
      title = clean(heading[1]);
    } else lines.push(line);
  }
  flush();
  return sections;
};

const groups = [
  { ids: ["ch0-intro","ch1-mental-model"], en: "Getting started", ko: "시작하기" },
  { ids: ["ch2-syntax","ch3-ownership","ch10-cargo"], en: "Core language", ko: "핵심 언어" },
  { ids: ["ch6-enums","ch7-collections","ch8-iterators","ch9-traits","ch12-smart-pointers","ch13-concurrency"], en: "Type system", ko: "타입 시스템" },
  { ids: ["ch4-practical","ch11-testing","ch5-roadmap"], en: "Practical", ko: "실전 응용" },
  { ids: ["cheat-sheet","glossary"], en: "Reference", ko: "레퍼런스" },
];

export const GET = async () => {
  const articles = await getCollection("docs", ({ id, data }) => Boolean(articleKeywords[id.replace(/^ko\//, "")]) && !data.draft);
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const index: SearchArticle[] = await Promise.all(articles.map(async (entry) => {
    const { id, data, body } = entry;
    const { headings } = await render(entry);
    const ko = id.startsWith("ko/");
    const slug = id.replace(/^ko\//, "");
    return {
      id,
      title: data.title,
      description: data.description ?? "",
      category: groups.find(group => group.ids.includes(slug))?.[ko ? "ko" : "en"] ?? "",
      url: base + "/" + id + "/",
      keywords: articleKeywords[slug]?.[ko ? 1 : 0] ?? [],
      sections: slug === "cheat-sheet" ? cheatSheet.map(group => {
        const title = String(group[ko ? 2 : 1]);
        const rows = group[4] as string[][];
        const blocks = rows.flatMap(row => [row[ko ? 1 : 0], row[ko ? 5 : 4], row[2], row[3]]);
        return { title, text: blocks.join(" "), blocks, anchor: headings.find(heading => heading.text === title)?.slug };
      }) : sectionsOf(body ?? "", headings),
    };
  }));
  return new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
