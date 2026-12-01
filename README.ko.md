# Rust with TypeScript

[English](./README.md) · 한국어

**TypeScript 개발자가 익숙한 코드에서 출발해 Rust를 배우는 가이드입니다.**

Rust의 소유권, 타입 시스템, 오류 처리, 동시성을 TypeScript와 비교하며 익힙니다. C/C++ 경험은 필요하지 않습니다.

[한국어로 학습 시작하기](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch0-intro/) · [전체 챕터](https://rust-with-typescript.qtaghdi.workers.dev/ko/) · [English guide](https://rust-with-typescript.qtaghdi.workers.dev/)

## 학습 방식

- TypeScript와 Rust 코드 비교: 익숙한 문법에서 출발해 서로 다른 실행 방식과 설계 원리를 이해합니다.
- 실제로 검증한 예제: 빌드 시 Rust 컴파일러로 실행한 결과를 브라우저에서 바로 확인합니다.
- 개념 시각 자료: 소유권 이동, 빌림, 상태 전환, 이터레이터, 참조 카운팅, 동시성을 그림으로 살펴봅니다.
- 각 챕터의 연습 문제: 먼저 출력이나 오류를 예상하고, 필요한 경우 풀이 방향을 확인합니다.

### 예시: 값을 빌리면 소유권은 어떻게 되나요?

```rust
fn length(text: &str) -> usize {
    text.len()
}

fn main() {
    let name = String::from("Alice");
    println!("length = {}", length(&name));
    println!("owner = {name}");

    let new_owner = name;
    println!("new owner = {new_owner}");
}
```

```text
length = 5
owner = Alice
new owner = Alice
```

`&name`으로 빌려주면 기존 소유자가 그대로 값을 사용할 수 있습니다. 반면 값을 `new_owner`로 이동한 뒤에는 기존 `name`을 사용할 수 없습니다.

<img src="public/diagrams/move-and-borrow-ko.svg" width="360" alt="빌리면 name의 소유권이 유지되고, 이동하면 new_owner로 소유권이 이전됩니다." />

[소유권과 빌림 자세히 읽기](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch3-ownership/)

## 학습 순서

| 단계 | 챕터 |
| --- | --- |
| 시작하기 | [1. 들어가며](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch0-intro/) · [2. Rust의 동작 원리](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch1-mental-model/) |
| 핵심 언어 | [3. 문법 기초](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch2-syntax/) · [4. 소유권과 빌림](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch3-ownership/) · [5. Cargo와 모듈](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch10-cargo/) |
| 타입 시스템 | [6. 열거형과 패턴 매칭](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch6-enums/) · [7. 컬렉션](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch7-collections/) · [8. 이터레이터와 클로저](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch8-iterators/) · [9. 트레이트](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch9-traits/) |
| 실전 응용 | [10. 스마트 포인터](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch12-smart-pointers/) · [11. 동시성](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch13-concurrency/) · [12. 실전 예제](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch4-practical/) · [13. 테스트](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch11-testing/) · [14. 학습 로드맵](https://rust-with-typescript.qtaghdi.workers.dev/ko/ch5-roadmap/) |

[용어 사전](https://rust-with-typescript.qtaghdi.workers.dev/ko/glossary/)도 참고할 수 있습니다.

## 로컬 개발

[Bun](https://bun.sh/)과 안정 버전의 [Rust 도구 체인](https://rustup.rs/)(`rustc`)이 필요합니다.

```bash
git clone https://github.com/qtaghdi/rust-with-typescript.git
cd rust-with-typescript
bun install --frozen-lockfile
bun run dev
```

개발 서버는 `http://localhost:4321`에서 실행됩니다.

| 명령어 | 설명 |
| --- | --- |
| `bun run prepare:docs` | Rust 예제 검증 및 클라이언트 에셋 생성 |
| `bun run astro check` | 타입 및 문서 검사 (prepare:docs 이후) |
| `bun run build` | 예제를 검증하고 프로덕션 빌드 |
| `bun run preview` | 빌드 결과 미리보기 |

웹사이트는 실시간 실행 서버에 의존하지 않습니다. `runnable`로 표시된 예제를 빌드 시 실행하고 저장된 결과를 보여줍니다.

## 프로젝트 구조

| 경로 | 역할 |
| --- | --- |
| `src/content/docs/` | 영어 챕터 및 문서 |
| `src/content/docs/ko/` | 한국어 챕터 및 문서 |
| `public/diagrams/` | 다국어 개념 시각 자료 |
| `src/expressive-code/` | 예제 출력 표시 플러그인 |
| `scripts/` | 예제 검증 및 빌드 에셋 생성 |

[Astro](https://astro.build/)와 [Starlight](https://starlight.astro.build/)로 구축하고, [Juliya](https://github.com/Oddmash/juliya)로 본문 줄바꿈을 개선합니다. [Cloudflare Workers](https://workers.cloudflare.com/)에 배포됩니다.

## 기여 및 라이선스

오류 제보와 문서 개선을 환영합니다. [기여 가이드](./CONTRIBUTING.md)에서 한영 문서와 예제의 검증 방법을 확인하세요.

[CC BY-NC-ND 4.0](./LICENSE)
