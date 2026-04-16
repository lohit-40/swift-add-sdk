import { AdData, QueueInfo, Ad402Config } from '../index';

describe('Types', () => {
  it('types are defined', () => {
    // This is purely a compile-time check to ensure types are correctly exported
    // and can be utilized natively without actual runtime logic.
    const dummyData: AdData = {
      hasAd: false
    };

    const dummyQueue: QueueInfo = {
      slotId: '1',
      position: 1,
      totalInQueue: 1,
      isAvailable: true
    };

    expect(dummyData.hasAd).toBe(false);
    expect(dummyQueue.isAvailable).toBe(true);
  });
});
