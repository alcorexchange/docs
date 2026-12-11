// Tells Bing, Yandex and the other IndexNow engines which pages changed, so a new or edited page is crawled within
// hours instead of whenever the crawler comes by. The key is public by design: it is served at /<key>.txt.
//
//   node scripts/indexnow.mjs --all                          every page in the live sitemap
//   node scripts/indexnow.mjs content/docs/list-a-token.mdx  the pages of these content files
//
// Run it once the deploy is live: an engine that fetches the page before then reads the old version.
const SITE = 'https://docs.alcor.exchange';
const KEY = '69d4dc899daf02697865930f9eb91650';

const args = process.argv.slice(2);
const urls = args[0] === '--all' ? await sitemapUrls() : args.map(pageUrl).filter(Boolean);
if (urls.length === 0) {
  console.log('No docs pages changed: nothing to submit.');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
});
// 200 and 202 both mean accepted; anything else is the engine refusing, and the job should say so.
console.log(`IndexNow answered ${res.status} for ${urls.length} URL(s):\n  ${urls.join('\n  ')}`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}

/** content/docs/a/b.mdx → /a/b, content/docs/a/index.mdx → /a; anything else is not a page. */
function pageUrl(file) {
  const m = file.match(/^content\/docs\/(.+)\.mdx$/);
  if (!m) return null;
  const path = m[1].replace(/(^|\/)index$/, '');
  return path ? `${SITE}/${path}` : SITE;
}

async function sitemapUrls() {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
