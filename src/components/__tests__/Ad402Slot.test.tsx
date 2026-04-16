import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { Ad402Slot } from '../Ad402Slot';
import { Ad402Provider } from '../Ad402Provider';

const validConfig = {
  websiteId: 'test-website',
  walletAddress: '0x1234567890123456789012345678901234567890'
};

const renderWithProvider = (ui: React.ReactElement) => {
  return render(
    <Ad402Provider config={validConfig}>
      {ui}
    </Ad402Provider>
  );
};

describe('Ad402Slot', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  it('shows loading state initially', () => {
    fetchMock.mockResponseOnce(JSON.stringify({ hasAd: false }));
    fetchMock.mockResponseOnce(JSON.stringify({ isAvailable: true }));
    renderWithProvider(<Ad402Slot slotId="test-slot-1" />);
    // The default loading component text
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders ad after successful fetch', async () => {
    fetchMock.mockResponse(req => {
      if (req.url.includes('/api/ads/')) {
        return Promise.resolve(JSON.stringify({
          hasAd: true,
          contentUrl: 'https://example.com/ad-image.png'
        }));
      }
      return Promise.resolve(JSON.stringify({ isAvailable: true }));
    });

    renderWithProvider(<Ad402Slot slotId="test-slot-1" />);

    await waitFor(() => {
      const img = screen.getByAltText('Advertisement');
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute('src', 'https://example.com/ad-image.png');
    });
  });

  it('renders empty slot when no ad exists', async () => {
    fetchMock.mockResponse(req => {
      if (req.url.includes('/api/ads/')) {
        return Promise.resolve(JSON.stringify({ hasAd: false }));
      }
      return Promise.resolve(JSON.stringify({ isAvailable: true }));
    });

    renderWithProvider(<Ad402Slot slotId="empty-slot" />);

    await waitFor(() => {
      expect(screen.getByText('Ad Slot: empty-slot')).toBeInTheDocument();
    });
  });

  it('shows error component on 500 API failure', async () => {
    fetchMock.mockResponse(() => Promise.reject(new Error('Network request failed')));

    renderWithProvider(<Ad402Slot slotId="error-slot" />);

    await waitFor(() => {
      expect(screen.getByText(/We're having trouble loading this ad/)).toBeInTheDocument();
    }, { timeout: 4000 });
  }, 10000);

  it('triggers onSlotClick when empty slot is clicked', async () => {
    fetchMock.mockResponse(req => {
      if (req.url.includes('/api/ads/')) {
        return Promise.resolve(JSON.stringify({ hasAd: false }));
      }
      return Promise.resolve(JSON.stringify({ isAvailable: true }));
    });

    const handleClick = jest.fn();
    renderWithProvider(<Ad402Slot slotId="empty-slot" onSlotClick={handleClick} />);

    await waitFor(() => {
      expect(screen.getByText('Ad Slot: empty-slot')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Ad Slot: empty-slot'));
    expect(handleClick).toHaveBeenCalledWith('empty-slot');
  });

  it('shows full queue info correctly in empty slot', async () => {
    fetchMock.mockResponse(req => {
      if (req.url.includes('/api/ads/')) {
        return Promise.resolve(JSON.stringify({ hasAd: false }));
      }
      if (req.url.includes('/api/queue-info/')) {
        return Promise.resolve(JSON.stringify({ totalInQueue: 5, isAvailable: false }));
      }
      return Promise.resolve(JSON.stringify({}));
    });

    renderWithProvider(<Ad402Slot slotId="full-queue-slot" />);

    await waitFor(() => {
      expect(screen.getByText('5 in queue')).toBeInTheDocument();
    });
  });
});
