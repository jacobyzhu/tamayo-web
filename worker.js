export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 不对外提供源代码文件
    if (url.pathname === '/worker.js' || url.pathname === '/wrangler.jsonc') {
      return new Response('Not Found', { status: 404 });
    }

    // 其他请求都返回网页（出售页）
    return env.ASSETS.fetch(request);
  }
};
