import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DesignPreview } from './DesignPreview';

describe('DesignPreview', () => {
  it('shows both font names', () => {
    render(<DesignPreview />);

    expect(screen.getByText('Be Vietnam Pro')).toBeInTheDocument();
    expect(screen.getByText('JetBrains Mono')).toBeInTheDocument();
  });

  it('shows every color token name', () => {
    render(<DesignPreview />);

    for (const tokenName of [
      'background',
      'foreground',
      'muted',
      'accent-teal',
      'accent-violet',
      'accent-amber',
      'accent-green',
    ]) {
      expect(screen.getByText(tokenName)).toBeInTheDocument();
    }
  });
});
