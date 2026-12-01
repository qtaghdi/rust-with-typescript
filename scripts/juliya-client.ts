import { mountJuliyaScope, type JuliyaScopeController } from '@oddmash/juliya/dom';

let controller: JuliyaScopeController | undefined;

function mount() {
  controller?.destroy();
  controller = mountJuliyaScope(document.body, {
    locale: document.documentElement.lang.startsWith('ko') ? 'ko' : 'en',
    include: [
      '.sl-markdown-content p',
      '.sl-markdown-content li',
      '.sl-markdown-content h2',
      '.sl-markdown-content h3',
      '.hero .tagline',
    ],
    exclude: ['.expressive-code', '.ec-runnable-output', 'table', 'nav', '[data-search-highlight]', '.chapter-index', '.sl-anchor-link'],
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
else mount();
document.addEventListener('astro:before-swap', () => controller?.destroy());
document.addEventListener('astro:page-load', mount);
