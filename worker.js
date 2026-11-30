export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. 处理邮箱订阅 API 请求
    if (url.pathname === '/api/subscribe' && request.method === 'POST') {
      try {
        const body = await request.json();
        const email = (body.email || '').trim().toLowerCase();
        const lang = (body.lang || 'en').slice(0, 10);

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return Response.json({ ok: false, error: 'Invalid email' }, { status: 400 });
        }

        // 写入 Cloudflare D1 数据库（若邮箱已存在则更新语言偏好）
        await env.DB.prepare(
          'INSERT INTO waitlist (email, lang) VALUES (?1, ?2) ON CONFLICT(email) DO UPDATE SET lang = excluded.lang'
        )
          .bind(email, lang)
          .run();

        return Response.json({ ok: true });
      } catch (err) {
        return Response.json({ ok: false, error: 'Database error' }, { status: 500 });
      }
    }

    // 2. 防止外部直接访问源代码文件
    if (url.pathname === '/worker.js' || url.pathname === '/wrangler.jsonc') {
      return new Response('Not Found', { status: 404 });
    }

    // 3. 其他所有请求正常返回 index.html 网页
    return env.ASSETS.fetch(request);
  }
};
