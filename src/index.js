import { template } from './template_html.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 0. 支援 HEAD 請求 (Uptime Monitor 探測專用)
    if (request.method === 'HEAD') {
      return new Response(null, { status: 200 });
    }

    // 1. 回傳首頁 HTML
    if (request.method === 'GET' && url.pathname === '/') {
      return new Response(template, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' },
      });
    }

    // 2. 處理產生短網址的 API
    if (request.method === 'POST' && url.pathname === '/api/shorten') {
      try {
        const { longUrl } = await request.json();
        
        // 驗證網址格式並標準化 (Standardize URL)
        const parsedLongUrl = new URL(longUrl); 
        const normalizedUrl = parsedLongUrl.toString();

        // 防呆：禁止將本站的短網址再次縮短
        if (parsedLongUrl.hostname === url.hostname) {
          return new Response(JSON.stringify({ error: '無法為本站的短網址再次產生短網址' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        // 檢查是否已經縮短過 (反向索引查詢)
        const reverseKey = `url:${normalizedUrl}`;
        const existingSlug = await env.TINY_URL_KV.get(reverseKey);
        if (existingSlug) {
          const shortUrl = `${url.protocol}//${url.host}/${existingSlug}`;
          return new Response(JSON.stringify({ shortUrl, slug: existingSlug, isExisting: true }), {
            headers: { 'Content-Type': 'application/json' },
          });
        }

        // 生成 6 碼隨機字串做為 Slug (短代碼)
        let slug = generateSlug(6);
        
        // 檢查 KV 中是否已存在該短代碼，避免碰撞 (Collision Prevention)
        let existing = await env.TINY_URL_KV.get(slug);
        while (existing) {
          slug = generateSlug(6);
          existing = await env.TINY_URL_KV.get(slug);
        }

        // 取得 wrangler.toml 設定的預設過期時間 (TTL)，若無設定則預設永久
        const ttl = env.DEFAULT_TTL ? parseInt(env.DEFAULT_TTL, 10) : null;
        
        // 將短代碼與長網址寫入 KV (正向與反向索引)
        if (ttl && !isNaN(ttl) && ttl >= 60) {
          await env.TINY_URL_KV.put(slug, normalizedUrl, { expirationTtl: ttl });
          await env.TINY_URL_KV.put(reverseKey, slug, { expirationTtl: ttl });
        } else {
          await env.TINY_URL_KV.put(slug, normalizedUrl);
          await env.TINY_URL_KV.put(reverseKey, slug);
        }

        // 回傳完整的短網址
        const shortUrl = `${url.protocol}//${url.host}/${slug}`;
        return new Response(JSON.stringify({ shortUrl, slug }), {
          headers: { 'Content-Type': 'application/json' },
        });

      } catch (error) {
        // 若發生錯誤，通常為網址格式不合法或無法解析 JSON
        return new Response(JSON.stringify({ error: '無效的網址格式' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // 3. 處理短網址重新導向 (Redirect)
    if (request.method === 'GET') {
      const slug = url.pathname.slice(1); // 取得路徑做為 slug (例如 /aB3dE 變成 aB3dE)
      
      if (slug) {
        // 基本防護：過濾掉非短代碼格式的請求 (防爬蟲掃描，節省 KV 讀取)
        if (!/^[a-zA-Z0-9]{6}$/.test(slug)) {
          return new Response('Not Found', { status: 404 });
        }

        // 至 KV 中透過短代碼查詢長網址
        const longUrl = await env.TINY_URL_KV.get(slug);
        if (longUrl) {
          // 找到對應的長網址，執行 302 重新導向 (Redirect)
          return Response.redirect(longUrl, 302);
        }
      }
      
      // 查無資料或路徑錯誤，導回首頁
      return Response.redirect(`${url.protocol}//${url.host}/`, 302);
    }

    return new Response('Not Found', { status: 404 });
  },
};

/**
 * 產生隨機短代碼的函式 (英數混合)
 * @param {number} length 代碼長度
 * @returns {string} 隨機字串
 */
function generateSlug(length) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
