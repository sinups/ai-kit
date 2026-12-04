import { contrastRatio, literalContrast, parseCssColor } from './color-contrast';

describe('theme/color-contrast', () => {
  it('reads hex, rgb, hsl and the two named extremes', () => {
    expect(parseCssColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseCssColor('#0008')?.a).toBeCloseTo(0.533, 2);
    expect(parseCssColor('rgb(10, 20, 30)')).toEqual({ r: 10, g: 20, b: 30, a: 1 });
    expect(parseCssColor('rgb(0 0 0 / 50%)')).toEqual({ r: 0, g: 0, b: 0, a: 0.5 });
    expect(parseCssColor('rgb(0, 0, 0, 0.61)')).toEqual({ r: 0, g: 0, b: 0, a: 0.61 });
    expect(parseCssColor('hsl(0, 100%, 50%)')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseCssColor('White')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
  });

  it('does not guess a color it cannot resolve without the page', () => {
    expect(parseCssColor('var(--mantine-color-text)')).toBeNull();
    expect(parseCssColor('light-dark(white, black)')).toBeNull();
    expect(parseCssColor('rebeccapurple')).toBeNull();
    expect(parseCssColor('rgb(300, 0, 0)')).toBeNull();
    expect(parseCssColor('12px')).toBeNull();
  });

  it('computes the WCAG ratio', () => {
    expect(contrastRatio('rgb(0, 0, 0)', 'rgb(255, 255, 255)')).toBeCloseTo(21, 5);
    expect(contrastRatio('rgb(255, 255, 255)', 'rgb(0, 0, 0)')).toBeCloseTo(21, 5);
    expect(literalContrast('rgb(118, 118, 118)', 'white')).toBeCloseTo(4.54, 1);
  });

  it('blends translucent text over an opaque fill and skips a translucent fill', () => {
    expect(literalContrast('rgb(0, 0, 0, 0.5)', 'white')).toBeCloseTo(
      contrastRatio('rgb(128, 128, 128)', 'rgb(255, 255, 255)'),
      5,
    );
    expect(literalContrast('black', 'rgb(255, 255, 255, 0.5)')).toBeNull();
    expect(literalContrast('var(--ae-fg)', 'white')).toBeNull();
  });
});
