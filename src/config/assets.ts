/**
 * 平台无感的外部大资源（GLB 模型 / KTX2 材质包 / HDRI / MP4 演示动画）路径解析器。
 * - 默认走同域 `/cdn/*`（避开 Vite 自身打包产物 `/assets/*` 路径），便于由 Cloudflare Worker、Nginx 或 CDN 反代接管。
 * - 切换为独立对象存储域名（如 R2/OSS/S3）时，只需配置环境变量 `VITE_ASSET_BASE_URL`。
 */
export function getAssetUrl(
  relativePath: string,
  baseOverride?: string
): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const rawBase =
    baseOverride !== undefined
      ? baseOverride
      : import.meta.env.VITE_ASSET_BASE_URL || '/cdn';
  const cleanBase = rawBase.replace(/\/+$/, '');
  return cleanBase ? `${cleanBase}/${cleanPath}` : `/${cleanPath}`;
}
