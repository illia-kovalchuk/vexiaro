import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../data/templates';
import { decodeConfigFromHash, encodeConfigToHash } from '../utils/shareUrl';

describe('Share URL encoding & decoding', () => {
  it('round-trips StudioConfig via lz-string hash', () => {
    const hash = encodeConfigToHash(DEFAULT_CONFIG);
    expect(hash.startsWith('#cfg=')).toBe(true);

    const decoded = decodeConfigFromHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.rules.projectName).toBe(DEFAULT_CONFIG.rules.projectName);
    expect(decoded?.platform).toBe(DEFAULT_CONFIG.platform);
    expect(decoded?.enabledMcpIds).toEqual(DEFAULT_CONFIG.enabledMcpIds);
  });

  it('returns null safely for corrupted or empty hashes', () => {
    expect(decodeConfigFromHash('')).toBeNull();
    expect(decodeConfigFromHash('#other=123')).toBeNull();
    expect(decodeConfigFromHash('#cfg=!!!not-valid-lz!!!')).toBeNull();
  });
});
