import { retryAsync } from '../index';

import { retryAsync } from '../index';

describe('retryAsync', () => {
    it('should resolve immediately if the function succeeds', async () => {
        const fn = jest.fn().mockResolvedValue('success');
        const result = await retryAsync(fn);

        expect(result).toBe('success');
        expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry and eventually succeed', async () => {
        const fn = jest.fn()
            .mockRejectedValueOnce(new Error('fail 1'))
            .mockRejectedValueOnce(new Error('fail 2'))
            .mockResolvedValue('success');

        const result = await retryAsync(fn, { retries: 3, delay: 10 });

        expect(result).toBe('success');
        expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should throw if retries are exhausted', async () => {
        const error = new Error('fail');
        const fn = jest.fn().mockRejectedValue(error);

        await expect(retryAsync(fn, { retries: 2, delay: 10 })).rejects.toThrow('fail');
        expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should stop retrying on 4xx errors by default', async () => {
        const error: any = new Error('Not found');
        error.status = 404;

        const fn = jest.fn().mockRejectedValue(error);

        await expect(retryAsync(fn)).rejects.toThrow('Not found');
        expect(fn).toHaveBeenCalledTimes(1); // Only tried once
    });

    it('should retry on 5xx errors by default', async () => {
        const error: any = new Error('Server error');
        error.status = 500;

        const fn = jest.fn()
            .mockRejectedValueOnce(error)
            .mockResolvedValue('success');

        const result = await retryAsync(fn, { delay: 10 });

        expect(result).toBe('success');
        expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should abort if signal is aborted initially', async () => {
        const controller = new AbortController();
        controller.abort();

        const fn = jest.fn();

        await expect(retryAsync(fn, { signal: controller.signal }))
            .rejects.toThrow('Aborted');

        expect(fn).not.toHaveBeenCalled();
    });

    it('should stop retrying if aborted during retry wait', async () => {
        const fn = jest.fn().mockRejectedValue(new Error('fail'));
        const controller = new AbortController();

        const promise = retryAsync(fn, { retries: 5, delay: 50, signal: controller.signal });

        // After first failure, we abort it
        setTimeout(() => controller.abort(), 20);

        await expect(promise).rejects.toThrow('Aborted');
        // Might be called 1 or 2 times depending on event loop
        expect(fn.mock.calls.length).toBeGreaterThanOrEqual(1);
    });
});
