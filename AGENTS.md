# Rust with TypeScript

- Preserve English and Korean chapter parity, existing routes, headings and code samples.
- Avoid em dashes in prose; keep source code and diagrams intact.
- Use Juliya on reading prose and headings only; exclude code blocks, output, tables and navigation. Verify links and inline code remain accessible.
- Keep the learning interface compact, with native controls and theme tokens. Verify both locales, both themes, narrow and wide layouts, keyboard access and code copy.
- Mark only deterministic, self-contained, reviewed Rust programs `runnable`. The build compiles and executes them; the browser reveals verified outputs without a runtime sandbox. Never present cached output as a live run.
- Use Bun and a stable Rust toolchain; run `bun run prepare:docs`, `bun run astro check`, and `bun run build` before delivery.

- Preserve indexable public locale URLs and reciprocal hreflang. Do not automatically redirect based on language headers; update search titles and descriptions for both languages when adding chapters.
