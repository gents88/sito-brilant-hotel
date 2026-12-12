import 'reflect-metadata';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

function build() {
  const store = new Map<string, any>();
  const loginCodeModel: any = {
    create: async (d: any) => { store.set(d.code, d); return d; },
    findOneAndDelete: ({ code }: any) => ({
      lean: async () => { const e = store.get(code); store.delete(code); return e ?? null; },
    }),
  };
  const svc = new AuthService({} as any, loginCodeModel, {} as any);
  return { svc, store };
}

describe('Codici di login OAuth', () => {
  it('il codice si può usare una sola volta', async () => {
    const { svc } = build();
    const code = await svc.createLoginCode('TOKEN');
    await expect(svc.consumeLoginCode(code)).resolves.toEqual({ token: 'TOKEN' });
    await expect(svc.consumeLoginCode(code)).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('un codice scaduto viene rifiutato', async () => {
    const { svc, store } = build();
    const code = await svc.createLoginCode('TOKEN');
    store.get(code).expiresAt = new Date(Date.now() - 1000);
    await expect(svc.consumeLoginCode(code)).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('un codice inventato viene rifiutato', async () => {
    const { svc } = build();
    await expect(svc.consumeLoginCode('nope')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
