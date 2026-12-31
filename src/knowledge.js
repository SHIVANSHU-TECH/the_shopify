import defaultFaq from './faq.json' with { type: 'json' };

// A custom storefront must never inherit another merchant's FAQ.
const custom = process.env.STORE_NAME?.trim() && process.env.STORE_NAME.trim() !== 'Aviva';
const faq = process.env.STORE_FAQ_JSON ? JSON.parse(process.env.STORE_FAQ_JSON) : custom ? [] : defaultFaq;
if (!Array.isArray(faq) || !faq.every(row => row && typeof row.title === 'string' &&
    typeof row.content === 'string' && typeof row.url === 'string' && /^(https:\/\/|\/(?!\/))/.test(row.url))) {
  throw new Error('Invalid store FAQ. Expected title, content and a safe URL.');
}
const cache = { expiresAt: 0, products: [] };
const clean = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

async function productsFromShopify() {
  if (!process.env.SHOPIFY_SHOP || !process.env.SHOPIFY_ADMIN_ACCESS_TOKEN) return [];
  if (cache.expiresAt > Date.now()) return cache.products;
  const response = await fetch(`https://${process.env.SHOPIFY_SHOP}/admin/api/2025-01/products.json?limit=100&fields=id,title,handle,body_html,product_type,tags,variants`, {signal:AbortSignal.timeout(5000),headers:{'X-Shopify-Access-Token':process.env.SHOPIFY_ADMIN_ACCESS_TOKEN}});
  if (!response.ok) throw new Error(`Shopify catalog lookup failed (${response.status}).`);
  const { products } = await response.json();
  cache.products = products.map(product => ({title:product.title, content:[product.product_type, product.tags, clean(product.body_html), ...(product.variants || []).map(v => v.title)].join(' '), url:`/products/${product.handle}`}));
  cache.expiresAt = Date.now() + 5 * 60 * 1000;
  return cache.products;
}

export async function relevantKnowledge(query) {
  const terms = new Set(clean(query).toLowerCase().split(/\W+/).filter(word => word.length > 2));
  const score = item => [...terms].reduce((sum, term) => sum + (item.content.toLowerCase().includes(term) ? 1 : 0), 0);
  const products = await productsFromShopify().catch(() => []);
  const sources = [...faq, ...products].map(item => ({...item, content:clean(item.content)})).filter(item => score(item) > 0).sort((a,b)=>score(b)-score(a)).slice(0,6);
  // Only the configured catalog and FAQ are approved sources.
  return sources.slice(0,6);
}
