import { describe, expect, test } from "bun:test";
import { searchArticles, getMatchRanges, relatedQueries, type SearchArticle } from "../src/features/search/search-index";

const docs: SearchArticle[] = [
  { id: "ko/ch3-ownership", title: "소유권과 빌림", description: "Rust 메모리 관리", category: "Rust", url: "/ko/ch3-ownership/", keywords: ["소유권", "빌림", "lifetime"], sections: [{ title: "공유 빌림", text: "데이터를 변경하지 않고 읽습니다. 소유권은 유지됩니다.", blocks: ["데이터를 변경하지 않고 읽습니다.", "소유권은 유지됩니다."], anchor: "공유-빌림" }] },
  { id: "ch2-syntax", title: "Syntax basics", description: "Learn types", category: "Rust", url: "/ch2-syntax/", keywords: ["Option", "Result", "functions"], sections: [{ title: "Error handling", text: "Result returns a value.", blocks: ["Result returns a value."], anchor: "error-handling" }] },
];
describe("document search", () => {
  test("Korean initial consonants and spacing", () => {
    expect(searchArticles(docs, "ㅅㅇㄱ")[0]?.article.id).toBe("ko/ch3-ownership");
    expect(getMatchRanges("소유권과 빌림", "소유 권")).toEqual([{start:0,end:3}]);
  });
  test("case-insensitive keyword and body matching", () => {
    expect(searchArticles(docs, "OPTION")[0]?.article.id).toBe("ch2-syntax");
    expect(searchArticles(docs, "returns a value")[0]?.target).toBe("error-handling");
  });
  test("does not invent matches across separate paragraphs", () => {
    expect(searchArticles(docs, "읽습니다. 소유권은")).toHaveLength(0);
  });
  test("a matching heading outranks an incidental roadmap mention", () => {
    const roadmap = { ...docs[1], id: "roadmap", title: "A roadmap", keywords: [], sections: [{ title: "Learning steps", text: "Result returns a value.", blocks: ["Result returns a value."] }] };
    const syntax = { ...docs[1], keywords: [], sections: [{ title: "Result returns a value", text: "Result returns a value.", blocks: ["Result returns a value."] }] };
    expect(searchArticles([roadmap, syntax], "returns a value")[0]?.article.id).toBe("ch2-syntax");
  });
  test("related queries exclude the active query", () => {
    expect(relatedQueries(docs, "Option")).toContain("Result");
    expect(relatedQueries(docs, "Option")).not.toContain("Option");
  });
});
