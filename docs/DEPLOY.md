# 部署与迁移指南（平台无感化架构）

本项目的业务代码（`src/`）与构建产物（`dist/`）**不绑定任何云厂商 SDK**。当前配置默认面向 **Cloudflare Workers Static Assets**，同时可以零改动迁移到任意静态托管或容器环境。

---

## 1. 当前方案：Cloudflare Workers 纯静态上线（无需 R2）

当前 [wrangler.jsonc](file:///home/heath/projects/fishing/wrangler.jsonc) 仅托管 `./dist` 静态文件并开启 SPA 路由回退，静态缓存命中不消耗 Worker 请求额度，也不需要预先创建 R2 存储桶。

```bash
# 1. 首次登录 Cloudflare 账号
npx wrangler login

# 2. 本地模拟 Cloudflare Workers 环境预览
npm run preview:cf

# 3. 打包并发布到 Cloudflare Workers
npm run deploy:cf
```

> **绑定自有域名**：发布后进入 Cloudflare Dashboard → **Workers & Pages** → `fishing-3d-guide` → **Settings → Domains & Routes**，直接绑定你的域名（如 `fishing.yourdomain.com`），SSL 与全球 CDN 自动生效。

---

## 2. 未来扩展：接入 R2 存放大型 3D 模型 / 材质包 / 动画视频（方案 A）

当后续需要加载超过几 MB 的 `.glb` 模型、`.ktx2` 材质包或 `.mp4` 演示视频时：

1. 在前端代码中使用统一的平台无关路径工具：
   ```ts
   import { getAssetUrl } from '../config/assets';
   // 默认解析为 "/cdn/models/croaker-v1.glb"（与 Vite 自身的 /assets/* 不冲突）
   const url = getAssetUrl('models/croaker-v1.glb');
   ```
2. 创建 R2 存储桶并上传大文件：
   ```bash
   npx wrangler r2 bucket create fishing-3d-assets
   npx wrangler r2 object put fishing-3d-assets/models/croaker-v1.glb --file=./croaker-v1.glb
   ```
3. 在 `wrangler.jsonc` 中启用已预留的同域代理模板 [r2-cdn-worker.ts](file:///home/heath/projects/fishing/deploy/cloudflare/r2-cdn-worker.ts)（免配 CORS、原生支持视频 `Range` 拖拽与边缘强缓存）：
   ```jsonc
   {
     "name": "fishing-3d-guide",
     "compatibility_date": "2026-11-01",
     "main": "deploy/cloudflare/r2-cdn-worker.ts",
     "assets": {
       "directory": "./dist",
       "binding": "ASSETS",
       "not_found_handling": "single-page-application",
       "run_worker_first": ["/cdn/*"]
     },
     "r2_buckets": [
       {
         "binding": "FISHING_ASSETS",
         "bucket_name": "fishing-3d-assets"
       }
     ]
   }
   ```

---

## 3. 随时零改动切换到其他平台

由于所有静态资产和逻辑均是标准 Vite + React SPA，你随时可以删掉 `wrangler.jsonc` 并切换到任意平台：

- **Nginx / 自有服务器 / Docker**：
  - 把 `npm run build` 生成的 `dist/` 挂进 Nginx；
  - 配置 `try_files $uri $uri/ /index.html;`；
  - 若有大资源放在 `/data/cdn` 或第三方 OSS，加一条 `location /cdn/` 即可，前端代码一行不用改。
- **阿里云 OSS / 腾讯云 COS / AWS S3 + CDN**：
  - 将 `dist/` 同步到对象存储并把默认首页与 404 回退设为 `index.html`；
  - 如果大资源在另一域名，构建时传 `VITE_ASSET_BASE_URL=https://cdn.example.com npm run build`。
- **GitHub Pages / 子路径部署**：
  - 构建时传 `VITE_BASE_PATH=/fishing/ npm run build` 即可适配任意子路径。
