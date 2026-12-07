import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const origin = process.argv[2];
assert(origin, 'Pass the Worker origin as the first argument.');

async function check(path, status, contentType) {
	const response = await fetch(new URL(path, origin), { redirect: 'manual' });
	assert.equal(response.status, status, path);
	assert.match(response.headers.get('content-type') ?? '', contentType, path);
	console.log(`${response.status} ${path}`);
	return response.text();
}

const verificationFile = 'google7498a185989e0ccc.html';
const verification = await readFile(new URL(`../src/verification/${verificationFile}`, import.meta.url), 'utf8');

await Promise.all([
	check('/', 200, /^text\/html/),
	check('/ko/ch3-ownership/', 200, /^text\/html/),
	check('/search-index.json', 200, /json/),
	check('/robots.txt', 200, /^text\/plain/).then((body) => {
		assert.match(body, /\/sitemap-index\.xml/);
	}),
	check('/sitemap-index.xml', 200, /xml/).then((body) => {
		assert.match(body, /<sitemapindex\b/);
		assert.match(body, /\/sitemap-0\.xml/);
	}),
	check('/sitemap-0.xml', 200, /xml/).then((body) => {
		assert.match(body, /<urlset\b/);
	}),
	check(`/${verificationFile}`, 200, /^text\/html/).then((body) => {
		assert.equal(body, verification);
	}),
	check('/routing-smoke-missing-en/', 404, /^text\/html/),
	check('/ko/routing-smoke-missing-ko/', 404, /^text\/html/),
	check('/sitemap.xml', 404, /^text\/html/),
]);
