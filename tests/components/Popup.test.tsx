import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { resetChromeStore } from '../setup/chrome-mock';
import { Popup } from '@popup/Popup';

describe('Popup', () => {
  beforeEach(() => {
    resetChromeStore();
  });

  it('renders the app title', async () => {
    render(<Popup />);
    expect(await screen.findByText('FillMyApp')).toBeInTheDocument();
  });

  it('shows a setup prompt when no profile exists', async () => {
    render(<Popup />);
    expect(await screen.findByText(/set up your profile/i)).toBeInTheDocument();
  });

  it('renders a link to open settings', async () => {
    render(<Popup />);
    expect(await screen.findByRole('button', { name: /settings/i })).toBeInTheDocument();
  });
});
