import { getJwtSecret } from './jwt-secret';

const cfg = (v?: string): any => ({ get: () => v });

describe('getJwtSecret', () => {
  it('rifiuta un secret mancante', () => {
    expect(() => getJwtSecret(cfg(undefined))).toThrow();
  });
  it('rifiuta un secret troppo corto', () => {
    expect(() => getJwtSecret(cfg('corto'))).toThrow();
  });
  it('accetta un secret di almeno 16 caratteri', () => {
    expect(getJwtSecret(cfg('0123456789abcdef'))).toBe('0123456789abcdef');
  });
});
