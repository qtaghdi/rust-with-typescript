# Rust with TypeScript

English · [한국어](./README.ko.md)

**Learn Rust from the TypeScript you already know.**

A free-to-read guide to Rust's ownership, type system, error handling, and concurrency, with side-by-side TypeScript comparisons. No C or C++ background required.

[Start learning in English](https://rust-with-typescript.qtaghdi.workers.dev/ch0-intro/) · [Browse all chapters](https://rust-with-typescript.qtaghdi.workers.dev/) · [한국어 가이드](https://rust-with-typescript.qtaghdi.workers.dev/ko/)

## How you learn

- **Compare familiar code.** See TypeScript and Rust examples side by side, with explanations of where their behavior differs.
- **Predict real outputs.** Reveal results verified by the Rust compiler during the documentation build.
- **Visualize concepts.** Follow diagrams of ownership, state transitions, lazy iterators, shared ownership, and concurrency.
- **Practice at every chapter.** Try an exercise before opening its suggested approach.

### Example: What happens when you borrow a value?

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

Borrowing with `&name` leaves the original owner available. Moving the value to `new_owner` transfers ownership; the original `name` can no longer be used.

<img src="public/diagrams/move-and-borrow-en.svg" width="360" alt="Borrowing preserves the original owner; moving transfers ownership to new_owner." />

[Read the ownership and borrowing chapter](https://rust-with-typescript.qtaghdi.workers.dev/ch3-ownership/)

## Curriculum

| Stage | Chapters |
| --- | --- |
| Getting started | [1. Introduction](https://rust-with-typescript.qtaghdi.workers.dev/ch0-intro/) · [2. How Rust works](https://rust-with-typescript.qtaghdi.workers.dev/ch1-mental-model/) |
| Core language | [3. Syntax basics](https://rust-with-typescript.qtaghdi.workers.dev/ch2-syntax/) · [4. Ownership and borrowing](https://rust-with-typescript.qtaghdi.workers.dev/ch3-ownership/) · [5. Cargo and modules](https://rust-with-typescript.qtaghdi.workers.dev/ch10-cargo/) |
| Type system | [6. Enums and pattern matching](https://rust-with-typescript.qtaghdi.workers.dev/ch6-enums/) · [7. Collections](https://rust-with-typescript.qtaghdi.workers.dev/ch7-collections/) · [8. Iterators and closures](https://rust-with-typescript.qtaghdi.workers.dev/ch8-iterators/) · [9. Traits](https://rust-with-typescript.qtaghdi.workers.dev/ch9-traits/) |
| Practice and advanced topics | [10. Smart pointers](https://rust-with-typescript.qtaghdi.workers.dev/ch12-smart-pointers/) · [11. Concurrency](https://rust-with-typescript.qtaghdi.workers.dev/ch13-concurrency/) · [12. Practical examples](https://rust-with-typescript.qtaghdi.workers.dev/ch4-practical/) · [13. Testing](https://rust-with-typescript.qtaghdi.workers.dev/ch11-testing/) · [14. Learning roadmap](https://rust-with-typescript.qtaghdi.workers.dev/ch5-roadmap/) |

Use the [glossary](https://rust-with-typescript.qtaghdi.workers.dev/glossary/) for quick reference.

## Local development

Install [Bun](https://bun.sh/) and a stable [Rust toolchain](https://rustup.rs/) with `rustc`.

```bash
git clone https://github.com/qtaghdi/rust-with-typescript.git
cd rust-with-typescript
bun install --frozen-lockfile
bun run dev
```

The development server runs at `http://localhost:4321`.

| Command | Purpose |
| --- | --- |
| `bun run prepare:docs` | Verify Rust examples and generate client assets |
| `bun run astro check` | Check types and content after preparing assets |
| `bun run build` | Verify examples and build for production |
| `bun run preview` | Preview the production build |

The website does not depend on a live code execution server. Examples marked `runnable` are compiled and executed at build time, and the browser reveals their stored output.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/content/docs/` | English chapters and reference |
| `src/content/docs/ko/` | Korean chapters and reference |
| `public/diagrams/` | Localized instructional diagrams |
| `src/expressive-code/` | Verified example display integration |
| `scripts/` | Example verification and asset generation |

Built with [Astro](https://astro.build/) and [Starlight](https://starlight.astro.build/), with [Juliya](https://github.com/Oddmash/juliya) for text wrapping. Deployed to [Cloudflare Workers](https://workers.cloudflare.com/).

## Contributing and license

Corrections and improvements are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the bilingual content and example verification workflow.

[CC BY-NC-ND 4.0](./LICENSE)
