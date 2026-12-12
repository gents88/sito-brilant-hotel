import 'reflect-metadata';
import { Types } from 'mongoose';
import { PaymentsService } from './payments.service';

const id = () => new Types.ObjectId();

function setup(overrides: Record<string, any> = {}) {
  const bid = id().toString();
  const owner = id();
  const other = id();
  const state = {
    booking: {
      _id: bid,
      userId: owner,
      totalPrice: 100,
      paymentStatus: 'pending',
      paymentDetails: { paypalOrderId: 'ORD1' },
      ...overrides,
    } as any,
    updates: [] as any[],
  };
  const model: any = {
    findById: async () => state.booking,
    updateOne: async (_f: any, u: any) => {
      state.updates.push(u);
      return {};
    },
    findByIdAndUpdate: async (_i: any, u: any) => {
      state.updates.push(u);
      return state.booking;
    },
  };
  const config: any = {
    get: (k: string) => ({ STRIPE_SECRET_KEY: 'sk_test_x', PAYPAL_MODE: 'sandbox', BANK_IBAN: undefined } as any)[k],
  };
  const svc = new PaymentsService(model, config);
  const intent: any = { id: 'pi_1', status: 'succeeded', amount: 10000, currency: 'eur', metadata: { bookingId: bid } };
  (svc as any).stripe = { paymentIntents: { retrieve: async () => intent } };
  return { svc, bid, owner, other, state, intent };
}

const user = (_id: any, role = 'user') => ({ _id, role });

describe('PaymentsService.confirmCardPayment', () => {
  it('conferma il pagamento del proprietario con intent corretto', async () => {
    const { svc, bid, owner, state } = setup();
    await svc.confirmCardPayment(bid, 'pi_1', user(owner));
    expect(state.updates).toHaveLength(1);
  });

  it('rifiuta un altro utente e non scrive nulla', async () => {
    const { svc, bid, other, state } = setup();
    await expect(svc.confirmCardPayment(bid, 'pi_1', user(other))).rejects.toThrow();
    expect(state.updates).toHaveLength(0);
  });

  it('un admin può confermare una prenotazione altrui', async () => {
    const { svc, bid, other, state } = setup();
    await svc.confirmCardPayment(bid, 'pi_1', user(other, 'admin'));
    expect(state.updates).toHaveLength(1);
  });

  it('rifiuta un intent con importo diverso dal totale', async () => {
    const { svc, bid, owner, intent, state } = setup();
    intent.amount = 100; // 1 € su 100 €
    await expect(svc.confirmCardPayment(bid, 'pi_1', user(owner))).rejects.toThrow();
    expect(state.updates).toHaveLength(0);
  });

  it('rifiuta un intent di un\'altra prenotazione', async () => {
    const { svc, bid, owner, intent, state } = setup();
    intent.metadata = { bookingId: id().toString() };
    await expect(svc.confirmCardPayment(bid, 'pi_1', user(owner))).rejects.toThrow();
    expect(state.updates).toHaveLength(0);
  });

  it('rifiuta un id prenotazione non valido', async () => {
    const { svc, owner } = setup();
    await expect(svc.confirmCardPayment('abc', 'pi_1', user(owner))).rejects.toThrow();
  });

  it('non riscrive una prenotazione già pagata', async () => {
    const { svc, bid, owner, state } = setup({ paymentStatus: 'paid' });
    await svc.confirmCardPayment(bid, 'pi_1', user(owner));
    expect(state.updates).toHaveLength(0);
  });
});

describe('PaymentsService.capturePayPalOrder', () => {
  it('rifiuta un ordine PayPal che non appartiene alla prenotazione', async () => {
    const { svc, bid, owner, state } = setup();
    await expect(svc.capturePayPalOrder(bid, 'ORD_X', user(owner))).rejects.toThrow();
    expect(state.updates).toHaveLength(0);
  });

  it('rifiuta un altro utente', async () => {
    const { svc, bid, other } = setup();
    await expect(svc.capturePayPalOrder(bid, 'ORD1', user(other))).rejects.toThrow();
  });
});

describe('PaymentsService.getIbanDetails', () => {
  it('non mostra un IBAN di esempio se non è configurato', () => {
    const { svc } = setup();
    expect(() => svc.getIbanDetails()).toThrow();
  });
});
