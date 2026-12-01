# Rust with TypeScript

> A practical Rust guide written for TypeScript developers; side-by-side code comparisons, verified example outputs, and no C/C++ background required.

**Live site:** [rust-with-typescript](https://rust-with-typescript.qtaghdi.workers.dev/)
Available in English and Korean.

---

## What this is

Most Rust learning resources assume a systems programming background. This guide takes a different approach: every concept is explained through the lens of TypeScript.

- **Side-by-side code**: TypeScript and Rust examples shown together
- **Verified examples**: View real Rust output generated during the documentation build
- **Bilingual**: English and Korean
- **14 chapters** covering syntax, ownership, traits, concurrency, and more

## Project Structure

```
src/
├── content/docs/          # Documentation (Markdown/MDX)
│   ├── *.md               # English chapters
│   └── ko/                # Korean chapters
├── expressive-code/       # Custom plugin for runnable code blocks
└── styles/custom.scss      # Theme customization

sandbox-runner/            # Legacy runner source (not used by the website)
scripts/                   # Build-time example verification and assets
```

## Local Development

Install Bun and a stable Rust toolchain (`rustc`) before building. Rust examples are compiled and run during the build; no live execution server is needed.

```bash
bun install
bun run dev        # → http://localhost:4321
```

```bash
bun run build      # Verifies Rust examples and generates assets
bun run preview    # Preview production build
```

## Commands

| Command | Action |
|:--------|:-------|
| `bun run dev` | Start local dev server at `localhost:4321` |
| `bun run build` | Verify examples + production build → `./dist/` |
| `bun run preview` | Preview the production build locally |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for how to add chapters, fix errors, or translate content.

## Tech Stack

| Layer | Tech |
|:------|:-----|
| Framework | [Astro](https://astro.build) + [Starlight](https://starlight.astro.build) |
| Deployment | [Cloudflare Workers](https://workers.cloudflare.com) |
| Example verification | Rust compiler at build time |
| Typography | [Juliya](https://github.com/Oddmash/juliya) |
| i18n | Starlight built-in + `Accept-Language` middleware |

## License

[CC BY-NC-ND 4.0](./LICENSE)
