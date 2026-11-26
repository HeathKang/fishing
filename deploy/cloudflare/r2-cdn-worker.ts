/**
 * 预留模板（当前默认不启用）：未来需要向 R2 存放大型 3D 模型（.glb）、材质包（.ktx2）或动画视频（.mp4）时启用。
 *
 * 启用步骤（方案 A · 同域 /cdn/* 无 CORS 代理）：
 * 1. 创建存储桶：npx wrangler r2 bucket create fishing-3d-assets
 * 2. 在 wrangler.jsonc 中补充：
 *    "main": "deploy/cloudflare/r2-cdn-worker.ts",
 *    "assets": { "directory": "./dist", "binding": "ASSETS", "not_found_handling": "single-page-application", "run_worker_first": ["/cdn/*"] },
 *    "r2_buckets": [{ "binding": "FISHING_ASSETS", "bucket_name": "fishing-3d-assets" }]
 */

interface MinimalR2Object {
  httpEtag: string;
  body?: ReadableStream;
  writeHttpMetadata(headers: Headers): void;
}

interface MinimalEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  FISHING_ASSETS: {
    get(
      key: string,
      options?: { range?: Headers; onlyIf?: Headers }
    ): Promise<MinimalR2Object | null>;
  };
}

export default {
  async fetch(
    request: Request,
    env: MinimalEnv,
    ctx: { waitUntil(promise: Promise<unknown>): void }
  ): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/cdn/')) {
      const key = decodeURIComponent(url.pathname.slice('/cdn/'.length));
      if (!key) {
        return new Response('Missing asset key', { status: 400 });
      }

      const cache = (caches as unknown as { default: Cache }).default;
      const hasRange = request.headers.has('range');
      if (!hasRange && request.method === 'GET') {
        const cached = await cache.match(request);
        if (cached) return cached;
      }

      const object = await env.FISHING_ASSETS.get(key, {
        range: request.headers,
        onlyIf: request.headers,
      });

      if (!object) {
        return new Response('Asset not found', { status: 404 });
      }

      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set('etag', object.httpEtag);
      headers.set('accept-ranges', 'bytes');
      headers.set('cache-control', 'public, max-age=31536000, immutable');

      const hasBody = 'body' in object && object.body !== undefined;
      const status = hasRange && hasBody ? 206 : hasBody ? 200 : 304;
      const response = new Response(hasBody ? object.body : null, {
        status,
        headers,
      });

      if (!hasRange && request.method === 'GET' && status === 200) {
        ctx.waitUntil(cache.put(request, response.clone()));
      }
      return response;
    }

    return env.ASSETS.fetch(request);
  },
};
