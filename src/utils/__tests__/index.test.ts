import {
  createDefaultConfig,
  validateConfig,
  isValidUrl,
  isValidColor,
  isValidWalletAddress,
  formatPrice,
  formatTimeRemaining,
  generateCheckoutUrl,
  generateUploadUrl,
  generateSlotId,
  retryAsync,
  fetchAdData,
  fetchQueueInfo,
  trackAdEvent
} from '../index';
import { Ad402Config } from '../../types';

describe('Utils', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  describe('createDefaultConfig', () => {
    it('creates config with defaults', () => {
      const config = createDefaultConfig('web-1', '0x123');
      expect(config.websiteId).toBe('web-1');
      expect(config.walletAddress).toBe('0x123');
      expect(config.apiBaseUrl).toBe('https://ad402.io');
    });

    it('merges overrides', () => {
      const config = createDefaultConfig('web-1', '0x123', { apiBaseUrl: 'http://localhost' });
      expect(config.apiBaseUrl).toBe('http://localhost');
    });
  });

  describe('Validation Utils', () => {
    it('validates config correctly', () => {
      let errors = validateConfig({} as Ad402Config);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.map(e => e.code)).toContain('MISSING_WEBSITE_ID');

      errors = validateConfig({ websiteId: 'web', walletAddress: 'invalid' });
      expect(errors.map(e => e.code)).toContain('INVALID_WALLET_ADDRESS');

      errors = validateConfig({ websiteId: 'web', walletAddress: '0x1234567890123456789012345678901234567890' });
      expect(errors.length).toBe(0);
    });

    it('isValidUrl works', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('invalid-url')).toBe(false);
    });

    it('isValidColor works', () => {
      expect(isValidColor('#fff')).toBe(true);
      expect(isValidColor('#ffffff')).toBe(true);
      expect(isValidColor('red')).toBe(false);
      expect(isValidColor('#ffff')).toBe(false);
    });

    it('isValidWalletAddress works', () => {
      const valid = '0x1234567890123456789012345678901234567890';
      expect(isValidWalletAddress(valid)).toBe(true);
      expect(isValidWalletAddress('0xinvalid')).toBe(false);
    });
  });

  describe('Formatting Utils', () => {
    it('formatPrice works', () => {
      expect(formatPrice('10')).toBe('10.00 USDC');
      expect(formatPrice('0.005')).toBe('0.005 USDC');
      expect(formatPrice('invalid')).toBe('invalid');
    });

    it('formatTimeRemaining works', () => {
      const now = Date.now();
      expect(formatTimeRemaining(now - 1000)).toBe('Expired');
      expect(formatTimeRemaining(now + 60000)).toBe('1m');
      expect(formatTimeRemaining(now + 3600000)).toBe('1h 0m');
      expect(formatTimeRemaining(now + 86400000 * 2)).toBe('2d 0h');
    });
  });

  describe('URL Generators', () => {
    it('generateCheckoutUrl', () => {
      const url = generateCheckoutUrl('slot1', '10', 'banner', 'web1', '0x123');
      expect(url).toContain('slotId=slot1');
      expect(url).toContain('price=10');
      expect(url).toContain('size=banner');
    });

    it('generateUploadUrl', () => {
      const url = generateUploadUrl('slot1', '10', 'banner', 'web1', '0x123');
      expect(url).toContain('upload?slotId=slot1');
    });
  });

  describe('generateSlotId', () => {
    it('generates unique ids', () => {
      const id1 = generateSlotId();
      const id2 = generateSlotId();
      expect(id1).not.toBe(id2);
      expect(id1.startsWith('slot-')).toBe(true);
    });
  });

  describe('retryAsync', () => {
    it('retries on failure', async () => {
      let attempts = 0;
      const fn = jest.fn().mockImplementation(async () => {
        attempts++;
        if (attempts < 3) throw new Error('fail');
        return 'success';
      });

      const result = await retryAsync(fn, { delay: 10, factor: 1 });
      expect(result).toBe('success');
      expect(attempts).toBe(3);
    });
    
    it('throws if max retries exceeded', async () => {
      const fn = jest.fn().mockRejectedValue(new Error('fail'));
      await expect(retryAsync(fn, { retries: 2, delay: 10, factor: 1 })).rejects.toThrow('fail');
      expect(fn).toHaveBeenCalledTimes(3);
    });
  });
  
  describe('API Fetch functions', () => {
    it('fetchAdData fetches and returns data', async () => {
      fetchMock.mockResponseOnce(JSON.stringify({ hasAd: true }));
      const data = await fetchAdData('slot1');
      expect(data.hasAd).toBe(true);
    });

    it('fetchQueueInfo fetches and returns data', async () => {
      fetchMock.mockResponseOnce(JSON.stringify({ isAvailable: true }));
      const data = await fetchQueueInfo('slot1');
      expect(data.isAvailable).toBe(true);
    });

    it('trackAdEvent calls API completely', () => {
      fetchMock.mockResponseOnce(JSON.stringify({ success: true }));
      trackAdEvent('click', 'slot1', 'web1');
      expect(fetchMock).toHaveBeenCalled();
    });
  });
});
