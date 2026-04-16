import { http, HttpResponse } from 'msw';
import { AdData, QueueInfo } from '../types';

export const handlers = [
  http.get('https://ad402.io/api/ads/:slotId', ({ params }) => {
    const { slotId } = params;
    
    if (slotId === 'error-slot') {
      return new HttpResponse(null, { status: 500 });
    }

    if (slotId === 'offline-slot') {
      return HttpResponse.error();
    }

    if (slotId === 'empty-slot') {
      return HttpResponse.json<AdData>({
        hasAd: false
      });
    }

    return HttpResponse.json<AdData>({
      hasAd: true,
      contentUrl: 'https://example.com/ad-image.png',
      expiresAt: Date.now() + 3600000,
      placementId: `placement-${slotId}`,
      amountPaid: '0.10',
      advertiserAddress: '0x1234567890123456789012345678901234567890',
      slotInfo: {
        id: slotId as string,
        slotIdentifier: 'test-slot-1',
        size: 'banner',
        width: 728,
        height: 90
      }
    });
  }),

  http.get('https://ad402.io/api/queue-info/:slotId', ({ params }) => {
    const { slotId } = params;

    if (slotId === 'full-queue-slot') {
      return HttpResponse.json<QueueInfo>({
        slotId: slotId as string,
        position: 0,
        totalInQueue: 5,
        isAvailable: false
      });
    }

    return HttpResponse.json<QueueInfo>({
      slotId: slotId as string,
      position: 0,
      totalInQueue: 0,
      isAvailable: true
    });
  }),

  http.post('https://ad402.io/api/analytics', () => {
    return HttpResponse.json({ success: true });
  })
];
