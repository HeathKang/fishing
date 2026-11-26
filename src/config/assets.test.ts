import { describe, it, expect } from 'vitest';
import { getAssetUrl } from './assets';

describe('getAssetUrl', () => {
  it('defaults to same-origin /cdn prefix and trims leading slashes', () => {
    expect(getAssetUrl('models/croaker.glb')).toBe('/cdn/models/croaker.glb');
    expect(getAssetUrl('/textures/water.ktx2')).toBe('/cdn/textures/water.ktx2');
  });

  it('supports custom CDN base URLs without trailing slash duplication', () => {
    expect(getAssetUrl('/videos/knot.mp4', 'https://assets.example.com/')).toBe(
      'https://assets.example.com/videos/knot.mp4'
    );
    expect(getAssetUrl('hdri/sea.hdr', 'https://cdn.example.com/fishing')).toBe(
      'https://cdn.example.com/fishing/hdri/sea.hdr'
    );
  });
});
