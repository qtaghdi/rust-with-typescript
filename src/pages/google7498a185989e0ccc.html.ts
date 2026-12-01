import type { APIRoute } from 'astro';
import verification from '../verification/google7498a185989e0ccc.html?raw';

export const prerender = false;

// Preserve the exact verification URL and bytes; static asset HTML handling redirects .html URLs.
export const GET: APIRoute = () => new Response(verification, {
  headers: { 'Content-Type': 'text/html; charset=utf-8' },
});
