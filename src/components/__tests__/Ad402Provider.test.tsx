import React from 'react';
import { render, screen } from '@testing-library/react';
import { Ad402Provider, useAd402Context, useAd402Config, useAd402Api } from '../Ad402Provider';
import { Ad402Config } from '../../types';

// A simple test consumer component
const TestComponent = () => {
  const context = useAd402Context();
  const config = useAd402Config();
  const api = useAd402Api();

  return (
    <div>
      <span data-testid="websiteId">{config.websiteId}</span>
      <span data-testid="walletAddress">{config.walletAddress}</span>
      <span data-testid="apiBaseUrl">{api}</span>
    </div>
  );
};

describe('Ad402Provider', () => {
  const validConfig: Ad402Config = {
    websiteId: 'test-website',
    walletAddress: '0x1234567890123456789012345678901234567890'
  };

  it('renders children with valid config', () => {
    render(
      <Ad402Provider config={validConfig}>
        <div data-testid="child">content</div>
      </Ad402Provider>
    );

    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('provides context to consumers', () => {
    render(
      <Ad402Provider config={validConfig}>
        <TestComponent />
      </Ad402Provider>
    );

    expect(screen.getByTestId('websiteId')).toHaveTextContent('test-website');
    expect(screen.getByTestId('walletAddress')).toHaveTextContent(validConfig.walletAddress);
    expect(screen.getByTestId('apiBaseUrl')).toHaveTextContent('https://ad402.io');
  });

  it('shows error if websiteId is missing', () => {
    const invalidConfig = { ...validConfig, websiteId: '' };
    
    render(
      <Ad402Provider config={invalidConfig}>
        <div data-testid="child">content</div>
      </Ad402Provider>
    );

    expect(screen.queryByTestId('child')).not.toBeInTheDocument();
    expect(screen.getByText(/websiteId is required/i)).toBeInTheDocument();
  });

  it('shows error if walletAddress is missing', () => {
    const invalidConfig = { ...validConfig, walletAddress: '' };
    
    render(
      <Ad402Provider config={invalidConfig}>
        <div data-testid="child">content</div>
      </Ad402Provider>
    );

    expect(screen.getByText(/walletAddress is required/i)).toBeInTheDocument();
  });

  it('shows error if walletAddress is invalid format', () => {
    const invalidConfig = { ...validConfig, walletAddress: '0xinvalid' };
    
    render(
      <Ad402Provider config={invalidConfig}>
        <div data-testid="child">content</div>
      </Ad402Provider>
    );

    expect(screen.getByText(/valid Ethereum address/i)).toBeInTheDocument();
  });
});
