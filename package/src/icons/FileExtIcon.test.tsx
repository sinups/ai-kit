import React from 'react';
import { render } from '@mantine-tests/core';
import { FileExtIcon } from './FileExtIcon';

describe('icons/FileExtIcon', () => {
  it.each(['a.ts', 'b.js', 'c.json'])(
    'hides the decorative icon of %s from assistive tech',
    (name) => {
      const { container } = render(<FileExtIcon filename={name} />);
      expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
  );

  it('renders nothing for an unknown extension', () => {
    const { container } = render(<FileExtIcon filename="notes.md" />);
    expect(container.querySelector('svg')).toBeNull();
  });
});
